const mongoose = require("mongoose");
const reviewSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true, maxlength: 100, default: "" },
  comment: { type: String, trim: true, maxlength: 1500, default: "" }
}, { timestamps: true });
reviewSchema.index({ course: 1, user: 1 }, { unique: true });
module.exports = mongoose.model("Review", reviewSchema);
