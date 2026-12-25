const mongoose = require("mongoose");

const codeAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  problemSlug: { type: String, required: true, index: true, maxlength: 80 },
  problemTitle: { type: String, required: true, maxlength: 120 },
  language: { type: String, enum: ["java", "python", "javascript"], required: true },
  sourceCode: { type: String, required: true, maxlength: 12000 },
  passedTests: { type: Number, required: true, min: 0 },
  totalTests: { type: Number, required: true, min: 1 },
  accepted: { type: Boolean, required: true },
  executionTimeMs: { type: Number, default: 0, min: 0 }
}, { timestamps: true });

codeAttemptSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model("CodeAttempt", codeAttemptSchema);
