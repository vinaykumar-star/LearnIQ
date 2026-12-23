const router = require("express").Router();
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect, adminOnly } = require("../middleware/auth");
router.use(protect, adminOnly);
router.get("/stats", async (req, res, next) => {
  try {
    const [users, courses, enrollments, admins] = await Promise.all([User.countDocuments({ role: "student" }), Course.countDocuments(), Enrollment.countDocuments(), User.countDocuments({ role: "admin" })]);
    res.json({ stats: { students: users, courses, enrollments, admins } });
  } catch (err) { next(err); }
});
router.patch("/users/:userId/role", async (req, res, next) => {
  try {
    const role = req.body.role;
    if (!["student", "instructor"].includes(role)) return res.status(400).json({ message: "Role must be student or instructor." });
    const user = await User.findByIdAndUpdate(req.params.userId, { role }, { new: true, runValidators: true }).select("name email role");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user });
  } catch (err) { next(err); }
});
router.get("/users", async (req, res, next) => {
  try { const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(200); res.json({ users }); }
  catch (err) { next(err); }
});
module.exports = router;
