const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { protect } = require("../middleware/auth");
const CodeAttempt = require("../models/CodeAttempt");
const { publicProblems, findProblem } = require("../data/codingProblems");

const LANGUAGE_IDS = { java: 62, python: 71, javascript: 63 };
const judgeLimit = rateLimit({ windowMs: 60 * 1000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false, message: { message: "Too many code runs. Please wait a minute and try again." } });
const normalise = value => String(value ?? "").replace(/\r\n/g, "\n").trim();
const decode = value => value ? Buffer.from(value, "base64").toString("utf8") : "";

function judgeHeaders() {
  const headers = { "Content-Type": "application/json", "Accept": "application/json" };
  if (process.env.JUDGE0_RAPIDAPI_KEY) {
    headers["X-RapidAPI-Key"] = process.env.JUDGE0_RAPIDAPI_KEY;
    if (process.env.JUDGE0_RAPIDAPI_HOST) headers["X-RapidAPI-Host"] = process.env.JUDGE0_RAPIDAPI_HOST;
  }
  return headers;
}

async function executeCase(sourceCode, language, testCase) {
  const baseUrl = (process.env.JUDGE0_API_URL || "https://ce.judge0.com").replace(/\/+$/, "");
  const headers = judgeHeaders();
  const payload = {
    source_code: Buffer.from(sourceCode, "utf8").toString("base64"),
    language_id: LANGUAGE_IDS[language],
    stdin: Buffer.from(testCase.input, "utf8").toString("base64"),
    expected_output: Buffer.from(testCase.output, "utf8").toString("base64"),
    cpu_time_limit: 3,
    wall_time_limit: 5,
    memory_limit: 128000
  };
  let response;
  try {
    response = await fetch(baseUrl + "/submissions/?base64_encoded=true&wait=false", {
      method: "POST", headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(10000)
    });
  } catch (_) {
    throw Object.assign(new Error("The code runner could not be reached. Please try again shortly."), { status: 502 });
  }
  if (!response.ok) {
    const status = response.status;
    throw Object.assign(new Error(status === 401 || status === 403
      ? "The code runner rejected its credentials. Check the Judge0 configuration."
      : status === 429 ? "The code runner is busy. Please try again in a minute."
      : "The code runner is temporarily unavailable."), { status: 502 });
  }
  const submitted = await response.json();
  if (!submitted.token) throw Object.assign(new Error("The code runner did not return a submission token."), { status: 502 });

  let result = null;
  for (let attempt = 0; attempt < 24; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 500));
    let poll;
    try {
      poll = await fetch(baseUrl + "/submissions/" + encodeURIComponent(submitted.token) + "?base64_encoded=true", {
        headers, signal: AbortSignal.timeout(8000)
      });
    } catch (_) {
      throw Object.assign(new Error("Lost connection while checking the code result. Please try again."), { status: 502 });
    }
    if (!poll.ok) throw Object.assign(new Error("Could not retrieve the code execution result."), { status: 502 });
    result = await poll.json();
    if (result.status && result.status.id > 2) break;
  }
  if (!result || !result.status || result.status.id <= 2) {
    return { passed: false, status: "Time limit", message: "Execution is taking too long. Try again with a simpler solution.", time: null };
  }

  const statusId = result.status.id;
  if (statusId === 3) return { passed: true, status: "Passed", message: "", output: decode(result.stdout).slice(0, 1600), time: result.time ? Number(result.time) : null };
  const details = decode(result.compile_output) || decode(result.stderr) || decode(result.message);
  const safeDetails = details.slice(0, 1600);
  const labels = { 4: "Wrong answer", 5: "Time limit", 6: "Compilation error", 7: "Runtime error", 8: "Runtime error", 9: "Runtime error", 10: "Runtime error", 11: "Runtime error", 12: "Runtime error" };
  return {
    passed: false,
    status: labels[statusId] || result.status.description || "Failed",
    message: safeDetails || result.status.description || "Your output did not match the expected result.",
    output: decode(result.stdout).slice(0, 1600),
    time: result.time ? Number(result.time) : null
  };
}

router.use(protect);

router.get("/problems", (req, res) => res.json({ problems: publicProblems() }));

router.get("/attempts", async (req, res, next) => {
  try {
    const attempts = await CodeAttempt.find({ user: req.user._id })
      .sort({ createdAt: -1 }).limit(30)
      .select("problemSlug problemTitle language passedTests totalTests accepted executionTimeMs createdAt").lean();
    res.json({ attempts });
  } catch (err) { next(err); }
});

router.post("/:slug/run", judgeLimit, async (req, res, next) => {
  try {
    const problem = findProblem(req.params.slug);
    if (!problem) return res.status(404).json({ message: "Coding problem not found." });
    const { code, language, mode } = req.body || {};
    if (!LANGUAGE_IDS[language]) return res.status(400).json({ message: "Choose Java, Python or JavaScript." });
    if (typeof code !== "string" || !code.trim() || code.length > 12000) return res.status(400).json({ message: "Enter code (maximum 12,000 characters)." });
    if (!["sample", "submit"].includes(mode)) return res.status(400).json({ message: "Choose Run sample or Submit solution." });

    const testCases = mode === "sample" ? problem.sampleTests : problem.hiddenTests;
    const results = [];
    const started = Date.now();
    for (let index = 0; index < testCases.length; index++) {
      const result = await executeCase(code, language, testCases[index]);
      results.push({ caseNumber: index + 1, passed: result.passed, status: result.status, message: result.message, output: mode === "sample" ? result.output : "", time: result.time });
      if (mode === "sample" && !result.passed) break;
    }
    const passedTests = results.filter(result => result.passed).length;
    const accepted = mode === "submit" && passedTests === testCases.length;
    if (mode === "submit") {
      await CodeAttempt.create({
        user: req.user._id, problemSlug: problem.slug, problemTitle: problem.title,
        language, sourceCode: code, passedTests, totalTests: testCases.length,
        accepted, executionTimeMs: Date.now() - started
      });
    }
    res.json({
      mode, passedTests, totalTests: testCases.length, accepted,
      results, executionTimeMs: Date.now() - started,
      message: mode === "sample" ? (passedTests === testCases.length ? "Sample test passed. Submit your solution to run hidden tests." : "Sample test failed. Review the result and try again.")
        : accepted ? "All hidden tests passed. Great work!" : "Some hidden tests did not pass. Review your solution and try again."
    });
  } catch (err) { next(err); }
});

module.exports = router;
