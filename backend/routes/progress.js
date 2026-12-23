const router = require("express").Router();
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/me", async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id }).populate("course").sort({ lastAccessedAt: -1 });
    res.json({ enrollments });
  } catch (err) { next(err); }
});
router.post("/enroll/:courseId", async (req, res, next) => {
  try {
    const course = await Course.findOne({ _id: req.params.courseId, published: true });
    if (!course) return res.status(404).json({ message: "Course not found." });
    const enrollment = await Enrollment.findOneAndUpdate({ user: req.user._id, course: course._id }, { $set: { lastAccessedAt: new Date() } }, { new: true, upsert: true, setDefaultsOnInsert: true });
    res.status(200).json({ enrollment });
  } catch (err) { next(err); }
});
router.post("/complete", async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.body;
    if (!courseId || !lessonId) return res.status(400).json({ message: "courseId and lessonId are required." });
    const course = await Course.findOne({ _id: courseId, published: true });
    if (!course) return res.status(404).json({ message: "Course not found." });
    const lessonExists = course.lessons.some(lesson => String(lesson._id) === String(lessonId));
    if (!lessonExists) return res.status(400).json({ message: "That lesson does not belong to this course." });
    const existingEnrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
    if (!existingEnrollment) return res.status(403).json({ message: "Enrol in this course before completing lessons." });
    const enrollment = await Enrollment.findOneAndUpdate({ user: req.user._id, course: courseId }, { $addToSet: { completedLessons: lessonId }, $set: { lastAccessedAt: new Date() } }, { new: true });
    res.json({ enrollment });
  } catch (err) { next(err); }
});
module.exports = router;
