const mongoose = require("mongoose");
const questionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true, maxlength: 1000 },
  options: [{ type: String, required: true, maxlength: 300 }],
  correctAnswer: { type: Number, required: true, min: 0 },
  explanation: { type: String, default: "", maxlength: 2000 }
}, { _id: true });
const quizSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: "", maxlength: 500 },
  type: { type: String, enum: ["lesson", "module", "final"], default: "module" },
  questions: { type: [questionSchema], validate: v => v.length > 0 && v.length <= 50 },
  passMark: { type: Number, default: 60, min: 0, max: 100 },
  published: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model("Quiz", quizSchema);
