const router = require("express").Router();
const mongoose = require("mongoose");
const Quiz = require("../models/Quiz");
const QuizAttempt = require("../models/QuizAttempt");
const Enrollment = require("../models/Enrollment");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/course/:courseId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ message: "Invalid course ID." });
    const quizzes = await Quiz.find({ course: req.params.courseId, published: true }).select("title description type passMark questions createdAt").sort({ createdAt: 1 }).lean();
    res.json({ quizzes: quizzes.map(q => ({ _id: q._id, title: q.title, description: q.description, type: q.type, passMark: q.passMark, questionCount: q.questions.length })) });
  } catch (err) { next(err); }
});

router.get("/:quizId", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.quizId)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findOne({ _id: req.params.quizId, published: true }).lean();
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    const enrolled = await Enrollment.exists({ user: req.user._id, course: quiz.course });
    if (!enrolled) return res.status(403).json({ message: "Enrol in this course before taking its quiz." });
    quiz.questions = quiz.questions.map(({ _id, prompt, options }) => ({ _id, prompt, options }));
    res.json({ quiz });
  } catch (err) { next(err); }
});

router.post("/:quizId/submit", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.quizId)) return res.status(400).json({ message: "Invalid quiz ID." });
    const quiz = await Quiz.findOne({ _id: req.params.quizId, published: true });
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    const enrolled = await Enrollment.exists({ user: req.user._id, course: quiz.course });
    if (!enrolled) return res.status(403).json({ message: "Enrol in this course before submitting an attempt." });
    if (!Array.isArray(req.body.answers)) return res.status(400).json({ message: "Submit an answers array." });
    const submitted = new Map();
    for (const item of req.body.answers) {
      if (!item || !mongoose.isValidObjectId(item.questionId) || !Number.isInteger(item.selectedAnswer) || item.selectedAnswer < 0) return res.status(400).json({ message: "Each answer must include a valid questionId and selectedAnswer." });
      if (submitted.has(String(item.questionId))) return res.status(400).json({ message: "Duplicate answers are not allowed." });
      submitted.set(String(item.questionId), item.selectedAnswer);
    }
    const questionIds = new Set(quiz.questions.map(q => String(q._id)));
    for (const id of submitted.keys()) if (!questionIds.has(id)) return res.status(400).json({ message: "An answer references a question outside this quiz." });
    const resultAnswers = quiz.questions.map(question => {
      const selectedAnswer = submitted.get(String(question._id));
      if (selectedAnswer !== undefined && selectedAnswer >= question.options.length) throw Object.assign(new Error("Selected option is out of range."), { status: 400 });
      return { question: question._id, selectedAnswer: selectedAnswer === undefined ? null : selectedAnswer, isCorrect: selectedAnswer === question.correctAnswer };
    });
    const correctCount = resultAnswers.filter(a => a.isCorrect).length;
    const score = Math.round(correctCount / quiz.questions.length * 100);
    const passed = score >= quiz.passMark;
    const attempt = await QuizAttempt.create({ user: req.user._id, quiz: quiz._id, course: quiz.course, answers: resultAnswers, score, correctCount, totalQuestions: quiz.questions.length, passed });
    const explanations = quiz.questions.map(q => ({ questionId: q._id, correctAnswer: q.correctAnswer, explanation: q.explanation }));
    res.status(201).json({ result: { attemptId: attempt._id, score, correctCount, totalQuestions: quiz.questions.length, passed, passMark: quiz.passMark, explanations } });
  } catch (err) { next(err); }
});

router.get("/:quizId/attempts", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.quizId)) return res.status(400).json({ message: "Invalid quiz ID." });
    const attempts = await QuizAttempt.find({ user: req.user._id, quiz: req.params.quizId }).sort({ submittedAt: -1 }).limit(20).select("score correctCount totalQuestions passed submittedAt").lean();
    res.json({ attempts });
  } catch (err) { next(err); }
});
module.exports = router;
