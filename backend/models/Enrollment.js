const mongoose = require("mongoose");
const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  courseRewarded: { type: Boolean, default: false },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  lastLesson: { type: mongoose.Schema.Types.ObjectId, default: null },
  lessonStates: [{ lesson: { type: mongoose.Schema.Types.ObjectId, required: true }, note: { type: String, default: "", maxlength: 5000 }, bookmarked: { type: Boolean, default: false }, positionSeconds: { type: Number, default: 0, min: 0 }, updatedAt: { type: Date, default: Date.now } }],
  lastAccessedAt: { type: Date, default: Date.now }
}, { timestamps: true });
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });
module.exports = mongoose.model("Enrollment", enrollmentSchema);
