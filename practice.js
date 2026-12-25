(() => {
  const nav = document.querySelector(".side-nav");
  const content = document.querySelector(".content");
  if (!nav || !content) return;

  const navButton = document.createElement("button");
  navButton.className = "nav-item";
  navButton.dataset.view = "practice";
  navButton.innerHTML = "<span>⌨</span> Coding practice";
  nav.appendChild(navButton);

  const page = document.createElement("section");
  page.id = "codingPracticeView";
  page.className = "coding-practice-page hidden";
  page.innerHTML = `
    <div class="practice-hero">
      <div><span class="practice-kicker">LEARN BY DOING</span><h1>Code. <em>Run.</em> Improve.</h1><p>Build problem-solving skills with bite-sized coding challenges and real test cases.</p></div>
      <div class="practice-hero-stat"><b>03</b><span>Languages</span><small>Java · Python · JavaScript</small></div>
    </div>
    <div class="practice-layout">
      <aside class="practice-list-panel">
        <div class="practice-list-heading"><div><span class="practice-kicker">PROBLEM SET</span><h2>Challenges</h2></div><span id="practiceCount" class="practice-count">—</span></div>
        <div class="practice-filters"><button class="practice-filter active" data-practice-filter="All">All</button><button class="practice-filter" data-practice-filter="Beginner">Beginner</button></div>
        <div id="practiceProblemList" class="practice-problem-list"><div class="practice-loading">Loading coding challenges…</div></div>
        <div class="practice-history"><div class="practice-list-heading"><h3>Your recent submissions</h3><button id="refreshPracticeHistory" type="button">↻</button></div><div id="practiceHistoryList"><p class="practice-muted">Sign in to see your submissions.</p></div></div>
      </aside>
      <main class="practice-workspace">
        <div id="practiceProblemDetail" class="practice-empty"><div class="practice-empty-icon">⌘</div><h2>Choose a challenge</h2><p>Select a problem from the list to open its instructions and editor.</p></div>
      </main>
    </div>
    <div id="practiceAuthNotice" class="practice-auth-notice hidden"><b>Sign in to start coding</b><span>Your code submissions and practice history are saved to your LearnIQ account.</span><button id="practiceSignIn" type="button">Sign in / Create account →</button></div>
  `;
  content.appendChild(page);

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
  const token=()=>window.__learniqAuthenticated?"cookie-session":null;
  async function csrfToken(){let t=document.cookie.split("; ").find(x=>x.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");if(!t){await fetch("/api/auth/csrf",{credentials:"same-origin"});t=document.cookie.split("; ").find(x=>x.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");}return decodeURIComponent(t||"");}
  const api = async (path, options = {}) => {
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    const method=String(options.method||"GET").toUpperCase();if(!["GET","HEAD","OPTIONS"].includes(method))headers["X-CSRF-Token"]=await csrfToken();
    const response=await fetch("/api/practice"+path,{...options,headers,credentials:"same-origin"});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  };
  let problems = [], selected = null, selectedLanguage = "java", filter = "All", busy = false;

  function showPractice() {
    document.querySelectorAll(".content .page-view").forEach(view => view.classList.add("hidden"));
    page.classList.remove("hidden");
    nav.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === navButton));
    document.getElementById("crumb").textContent = "Coding practice";
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadProblems();
    loadHistory();
  }
  nav.addEventListener("click", event => {
    const item = event.target.closest(".nav-item");
    if (item === navButton) showPractice();
    else if (item) page.classList.add("hidden");
  });
  document.getElementById("practiceSignIn").addEventListener("click", () => {
    page.classList.add("hidden");
    const signIn = document.getElementById("accountButton");
    if (signIn) signIn.click();
    else document.getElementById("profileButton")?.click();
  });

  function renderProblemList() {
    const visible = problems.filter(problem => filter === "All" || problem.difficulty === filter);
    document.getElementById("practiceCount").textContent = visible.length + " problems";
    document.getElementById("practiceProblemList").innerHTML = visible.map((problem, index) => `
      <button class="practice-problem-item ${selected?.slug === problem.slug ? "selected" : ""}" data-practice-problem="${esc(problem.slug)}">
        <span class="practice-problem-number">${String(index + 1).padStart(2,"0")}</span>
        <span class="practice-problem-copy"><b>${esc(problem.title)}</b><small>${esc(problem.topic)} · ${problem.sampleTestCount} sample tests</small></span>
        <span class="practice-difficulty">${esc(problem.difficulty)}</span>
      </button>`).join("") || '<p class="practice-muted">No challenges in this filter yet.</p>';
  }

  async function loadProblems() {
    if (!token()) {
      document.getElementById("practiceAuthNotice").classList.remove("hidden");
      document.getElementById("practiceProblemList").innerHTML = '<p class="practice-muted">Sign in to load your coding workspace.</p>';
      return;
    }
    document.getElementById("practiceAuthNotice").classList.add("hidden");
    try {
      const data = await api("/problems");
      problems = data.problems || [];
      if (!selected && problems.length) selected = problems[0];
      if (selected) selected = problems.find(problem => problem.slug === selected.slug) || problems[0];
      renderProblemList();
      renderDetail();
    } catch (error) {
      document.getElementById("practiceProblemList").innerHTML = '<p class="practice-error">' + esc(error.message) + '</p>';
    }
  }

  window.__askiqCodingContext = () => ({ page: "Coding practice", problem: selected ? { title: selected.title, topic: selected.topic, difficulty: selected.difficulty, statement: selected.statement, constraints: selected.constraints, examples: selected.examples } : null, language: selectedLanguage, code: document.getElementById("practiceCode")?.value || "" });

  function renderDetail() {
    const area = document.getElementById("practiceProblemDetail");
    if (!selected) return;
    const example = selected.examples?.[0] || { input: "", output: "" };
    const code = selected.starterCode?.[selectedLanguage] || "";
    area.innerHTML = `
      <div class="practice-detail-top"><div><span class="practice-kicker">${esc(selected.topic)} · ${esc(selected.difficulty)}</span><h2>${esc(selected.title)}</h2><p>${esc(selected.statement)}</p></div><span class="practice-points">${selected.points} XP</span></div>
      <div class="practice-section"><h3>Constraints</h3><ul>${(selected.constraints || []).map(item => '<li>' + esc(item) + '</li>').join("")}</ul></div>
      <div class="practice-example"><div><h3>Example input</h3><pre>${esc(example.input)}</pre></div><div><h3>Expected output</h3><pre>${esc(example.output)}</pre></div></div>
      <div class="practice-editor-head"><div><h3>Your solution</h3><span>Standard input / standard output</span></div><label class="practice-language">Language<select id="practiceLanguage"><option value="java">Java</option><option value="python">Python</option><option value="javascript">JavaScript</option></select></label></div>
      <textarea id="practiceCode" class="practice-code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Code editor"></textarea>
      <div class="practice-editor-actions"><span id="practiceRunStatus" class="practice-muted">Sample tests are visible; hidden tests are checked on submit.</span><div><button id="practiceRun" class="practice-run-btn" type="button">▶ Run sample</button><button id="practiceSubmit" class="practice-submit-btn" type="button">Submit solution ↗</button></div></div>
      <div id="practiceResults" class="practice-results hidden" aria-live="polite"></div>
    `;
    const language = document.getElementById("practiceLanguage");
    language.value = selectedLanguage;
    document.getElementById("practiceCode").value = code;
    language.addEventListener("change", () => {
      selectedLanguage = language.value;
      document.getElementById("practiceCode").value = selected.starterCode?.[selectedLanguage] || "";
    });
    document.getElementById("practiceRun").addEventListener("click", () => execute("sample"));
    document.getElementById("practiceSubmit").addEventListener("click", () => execute("submit"));
  }

  async function execute(mode) {
    if (busy || !selected) return;
    if (!token()) { document.getElementById("practiceAuthNotice").classList.remove("hidden"); return; }
    const code = document.getElementById("practiceCode").value;
    const resultArea = document.getElementById("practiceResults");
    const run = document.getElementById("practiceRun"), submit = document.getElementById("practiceSubmit");
    busy = true; run.disabled = submit.disabled = true;
    document.getElementById("practiceRunStatus").textContent = mode === "sample" ? "Running sample test…" : "Checking hidden test cases…";
    resultArea.classList.remove("hidden");
    resultArea.innerHTML = '<div class="practice-running"><span class="practice-spinner"></span> Sending your code to the isolated Judge0 runner…</div>';
    try {
      const data = await api("/" + encodeURIComponent(selected.slug) + "/run", {
        method: "POST", body: JSON.stringify({ code, language: selectedLanguage, mode })
      });
      const allPassed = data.passedTests === data.totalTests;
      resultArea.innerHTML = `
        <div class="practice-result-summary ${allPassed ? "success" : "failure"}"><b>${allPassed ? "✓ " : "!"}${esc(data.message)}</b><span>${data.passedTests} / ${data.totalTests} tests passed · ${data.executionTimeMs} ms</span></div>
        <div class="practice-case-list">${data.results.map(item => `<div class="practice-case ${item.passed ? "passed" : "failed"}"><b>Test ${item.caseNumber}</b><span>${esc(item.status)}</span>${item.message ? '<small>' + esc(item.message) + '</small>' : ""}${item.output ? '<small>Output: ' + esc(item.output) + '</small>' : ""}</div>`).join("")}</div>`;
      document.getElementById("practiceRunStatus").textContent = mode === "submit" ? "Submission saved to your practice history." : "Sample run completed.";
      if (mode === "submit") loadHistory();
    } catch (error) {
      resultArea.innerHTML = '<div class="practice-result-summary failure"><b>Unable to run code</b><span>' + esc(error.message) + '</span></div>';
      document.getElementById("practiceRunStatus").textContent = "Please review the runner status and try again.";
    } finally {
      busy = false; run.disabled = submit.disabled = false;
    }
  }

  async function loadHistory() {
    const area = document.getElementById("practiceHistoryList");
    if (!token()) { area.innerHTML = '<p class="practice-muted">Sign in to see your submissions.</p>'; return; }
    try {
      const data = await api("/attempts");
      area.innerHTML = data.attempts.length ? data.attempts.slice(0, 8).map(attempt => `
        <div class="practice-history-item"><span class="practice-history-mark ${attempt.accepted ? "accepted" : "not-accepted"}">${attempt.accepted ? "✓" : "↻"}</span><div><b>${esc(attempt.problemTitle)}</b><small>${esc(attempt.language)} · ${attempt.passedTests}/${attempt.totalTests} tests · ${new Date(attempt.createdAt).toLocaleDateString("en-IN")}</small></div></div>`).join("") : '<p class="practice-muted">No submissions yet. Solve a challenge to start your history.</p>';
    } catch (error) { area.innerHTML = '<p class="practice-error">' + esc(error.message) + '</p>'; }
  }

  document.getElementById("practiceProblemList").addEventListener("click", event => {
    const button = event.target.closest("[data-practice-problem]");
    if (!button) return;
    selected = problems.find(problem => problem.slug === button.dataset.practiceProblem);
    renderProblemList(); renderDetail();
  });
  document.querySelectorAll("[data-practice-filter]").forEach(button => button.addEventListener("click", () => {
    filter = button.dataset.practiceFilter;
    document.querySelectorAll("[data-practice-filter]").forEach(item => item.classList.toggle("active", item === button));
    renderProblemList();
  }));
  document.getElementById("refreshPracticeHistory").addEventListener("click", loadHistory);
  document.getElementById("profileButton")?.addEventListener("click", () => page.classList.add("hidden"));
  document.getElementById("accountButton")?.addEventListener("click", () => setTimeout(() => {
    if (!token() && !page.classList.contains("hidden")) {
      document.getElementById("practiceAuthNotice").classList.remove("hidden");
      document.getElementById("practiceProblemList").innerHTML = '<p class="practice-muted">Sign in to load your coding workspace.</p>';
      document.getElementById("practiceHistoryList").innerHTML = '<p class="practice-muted">Sign in to see your submissions.</p>';
    }
  }, 100));
  document.getElementById("authForm")?.addEventListener("submit", () => setTimeout(() => {
    if (token() && !page.classList.contains("hidden")) { loadProblems(); loadHistory(); }
  }, 1200));
  window.addEventListener("learniq:auth-changed",()=>{problems=[];selected=null;if(!page.classList.contains("hidden")){loadProblems();loadHistory();}});
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !page.classList.contains("hidden") && token() && !problems.length) loadProblems(); });
})();