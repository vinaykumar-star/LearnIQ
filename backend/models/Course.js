const mongoose = require("mongoose");
const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, required: true, enum: ["Programming", "Data", "AI", "Business", "Career", "Design", "Marketing", "Finance", "Technology", "Cloud", "Personal Development", "Academics"] },
  level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
  duration: { type: String, default: "Self paced", maxlength: 40 },
  icon: { type: String, default: "✦", maxlength: 8 },
  imageUrl: { type: String, default: "", maxlength: 1000 },
  tags: [{ type: String, trim: true, maxlength: 40 }],
  language: { type: String, default: "English", maxlength: 40 },
  outcomes: [{ type: String, trim: true, maxlength: 240 }],
  prerequisites: [{ type: String, trim: true, maxlength: 240 }],
  lessons: [{ title: { type: String, required: true, maxlength: 120 }, description: { type: String, default: "", maxlength: 500 }, order: { type: Number, default: 0 }, contentType: { type: String, enum: ["article", "video", "resource"], default: "article" }, content: { type: String, default: "", maxlength: 20000 }, videoUrl: { type: String, default: "", maxlength: 1000 }, estimatedMinutes: { type: Number, default: 10, min: 1, max: 600 }, resources: [{ label: { type: String, maxlength: 120 }, url: { type: String, maxlength: 1000 } }] }],
  published: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });
module.exports = mongoose.model("Course", courseSchema);
