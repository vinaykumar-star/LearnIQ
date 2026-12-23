const mongoose = require("mongoose");
const quizAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  answers: [{ question: { type: mongoose.Schema.Types.ObjectId, required: true }, selectedAnswer: { type: Number, min: 0 }, isCorrect: { type: Boolean, required: true } }],
  score: { type: Number, required: true, min: 0, max: 100 },
  correctCount: { type: Number, required: true, min: 0 },
  totalQuestions: { type: Number, required: true, min: 1 },
  passed: { type: Boolean, required: true },
  submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });
quizAttemptSchema.index({ user: 1, quiz: 1, submittedAt: -1 });
module.exports = mongoose.model("QuizAttempt", quizAttemptSchema);
