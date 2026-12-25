const router = require("express").Router();
const mongoose = require("mongoose");
const Course = require("../models/Course");
const Review = require("../models/Review");
const Enrollment = require("../models/Enrollment");
const { protect, adminOnly } = require("../middleware/auth");

async function ratingMap(ids) {
  const rows = await Review.aggregate([
    { $match: { course: { $in: ids } } },
    { $group: { _id: "$course", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  return new Map(rows.map(row => [String(row._id), { average: Math.round(row.average * 10) / 10, count: row.count }]));
}
router.get("/", async (req, res, next) => {
  try {
    const filter = { published: true };
    if (req.query.category && req.query.category !== "All") filter.category = String(req.query.category);
    if (req.query.level && req.query.level !== "all") filter.level = String(req.query.level);
    if (req.query.search) {
      const term = String(req.query.search).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ title: { $regex: term, $options: "i" } }, { description: { $regex: term, $options: "i" } }, { tags: { $regex: term, $options: "i" } }];
    }
    const courses = await Course.find(filter).populate("createdBy", "name headline bio expertise avatarUrl").sort({ createdAt: -1 }).limit(500).lean();
    const ids = courses.map(course => course._id);
    const [ratings, enrollmentRows] = await Promise.all([
      ratingMap(ids),
      Enrollment.aggregate([{ $match: { course: { $in: ids } } }, { $group: { _id: "$course", count: { $sum: 1 } } }])
    ]);
    const enrollments = new Map(enrollmentRows.map(row => [String(row._id), row.count]));
    let results = courses.map(course => ({
      ...course,
      instructor: course.createdBy ? { id: course.createdBy._id, name: course.createdBy.name, headline: course.createdBy.headline, bio: course.createdBy.bio, expertise: course.createdBy.expertise, avatarUrl: course.createdBy.avatarUrl } : null,
      rating: ratings.get(String(course._id)) || { average: 0, count: 0 },
      enrollmentCount: enrollments.get(String(course._id)) || 0
    }));
    const minRating = Math.max(0, Math.min(5, Number(req.query.minRating) || 0));
    if (minRating) results = results.filter(course => course.rating.average >= minRating);
    const sort = String(req.query.sort || "newest");
    if (sort === "rating") results.sort((a,b) => b.rating.average-a.rating.average || b.rating.count-a.rating.count);
    else if (sort === "popular") results.sort((a,b) => b.enrollmentCount-a.enrollmentCount);
    else if (sort === "title") results.sort((a,b) => a.title.localeCompare(b.title));
    else if (sort === "oldest") results.reverse();
    const total = results.length;
    const page = Math.max(1, parseInt(req.query.page,10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit,10) || 24));
    res.json({ courses: results.slice((page-1)*limit,page*limit), pagination: { page, limit, total, pages: Math.ceil(total/limit) } });
  } catch (err) { next(err); }
});
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found." });
    const course = await Course.findOne({ _id: req.params.id, published: true }).populate("createdBy", "name").lean();
    if (!course) return res.status(404).json({ message: "Course not found." });
    const [rating] = await Review.aggregate([
      { $match: { course: course._id } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }
    ]);
    const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
    res.json({ course: { ...course, instructor: course.createdBy ? { id: course.createdBy._id, name: course.createdBy.name } : null, rating: rating ? { average: Math.round(rating.average*10)/10, count: rating.count } : { average: 0, count: 0 }, enrollmentCount } });
  } catch (err) { next(err); }
});
router.post("/", protect, adminOnly, async (req, res, next) => {
  try {
    const { title, description, category, level, duration, icon, imageUrl, tags, lessons, published } = req.body;
    if (!title || !description || !category) return res.status(400).json({ message: "Title, description and category are required." });
    const course = await Course.create({ title, description, category, level, duration, icon, imageUrl, tags: Array.isArray(tags) ? tags.slice(0,20) : [], lessons: Array.isArray(lessons) ? lessons : [], published: published !== false, createdBy: req.user._id });
    res.status(201).json({ course });
  } catch (err) { next(err); }
});
router.patch("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ["title", "description", "category", "level", "duration", "icon", "imageUrl", "tags", "language", "outcomes", "prerequisites", "lessons", "published"];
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
