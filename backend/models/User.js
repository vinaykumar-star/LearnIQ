const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, minlength: 8, select: false },
  rewardPoints: { type: Number, min: 0, default: 0 },
  role: { type: String, enum: ["student", "instructor", "admin"], default: "student" },
  headline: { type: String, trim: true, maxlength: 120, default: "" },
  bio: { type: String, trim: true, maxlength: 800, default: "" },
  expertise: [{ type: String, trim: true, maxlength: 80 }],
  avatarUrl: { type: String, trim: true, maxlength: 1000, default: "" },
  phone: { type: String, trim: true, maxlength: 25, default: "" },
  location: { type: String, trim: true, maxlength: 100, default: "" },
  educationLevel: { type: String, trim: true, maxlength: 80, default: "" },
  institution: { type: String, trim: true, maxlength: 120, default: "" },
  degree: { type: String, trim: true, maxlength: 100, default: "" },
  fieldOfStudy: { type: String, trim: true, maxlength: 100, default: "" },
  graduationYear: { type: Number, min: 1950, max: 2100, default: null },
  experienceLevel: { type: String, enum: ["", "Beginner", "Intermediate", "Advanced"], default: "" },
  learningGoals: [{ type: String, trim: true, maxlength: 100 }],
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
userSchema.methods.comparePassword = function(candidate) { return bcrypt.compare(candidate, this.password); };
module.exports = mongoose.model("User", userSchema);
