const router = require("express").Router();
const Course = require("../models/Course");
const { protect, adminOnly } = require("../middleware/auth");
router.get("/", async (req, res, next) => {
  try {
    const filter = { published: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) { const term = String(req.query.search).slice(0, 80).replace(/[^\w\s-]/g, ""); filter.$or = [{ title: { $regex: term, $options: "i" } }, { description: { $regex: term, $options: "i" } }]; }
    if (req.query.search) { const term = String(req.query.search).slice(0, 80).replace(/[^\\w\\s-]/g, ""); filter.$or = [{ title: { $regex: term, $options: "i" } }, { description: { $regex: term, $options: "i" } }]; }
    const courses = await Course.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ courses });
  } catch (err) { next(err); }
});
router.get("/:id", async (req, res, next) => {
  try { const course = await Course.findOne({ _id: req.params.id, published: true }); if (!course) return res.status(404).json({ message: "Course not found." }); res.json({ course }); }
  catch (err) { next(err); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, description, category, level, duration, icon, lessons, published } = req.body;
    if (!title || !description || !category) return res.status(400).json({ message: "Title, description and category are required." });
    const course = await Course.create({ title, description, category, level, duration, icon, lessons: Array.isArray(lessons) ? lessons : [], published: published !== false, createdBy: req.user._id });
    res.status(201).json({ course });
  } catch (err) { next(err); }
});
router.patch("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ["title", "description", "category", "level", "duration", "icon", "lessons", "published"];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: "Course not found." });
    res.json({ course });
  } catch (err) { next(err); }
});
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try { const course = await Course.findByIdAndDelete(req.params.id); if (!course) return res.status(404).json({ message: "Course not found." }); res.json({ message: "Course deleted." }); }
  catch (err) { next(err); }
});
module.exports = router;
