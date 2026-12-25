const router = require("express").Router();
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const QuizAttempt = require("../models/QuizAttempt");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
router.use(protect);
function rankFor(points){return points>=2000?"Grandmaster":points>=1000?"Master":points>=500?"Expert":points>=200?"Achiever":points>=50?"Rising Star":"Beginner";}
router.get("/dashboard", async (req, res, next) => {
  try {
    const [enrollments, recentAttempts] = await Promise.all([
      Enrollment.find({ user: req.user._id }).populate({ path: "course", select: "title description category level icon lessons" }).sort({ lastAccessedAt: -1 }).lean(),
      QuizAttempt.find({ user: req.user._id }).populate({ path: "quiz", select: "title" }).populate({ path: "course", select: "title" }).sort({ submittedAt: -1 }).limit(10).select("score correctCount totalQuestions passed submittedAt quiz course").lean()
    ]);
    res.json({ dashboard: { enrollments, recentAttempts, rewardPoints: req.user.rewardPoints || 0, rank: rankFor(req.user.rewardPoints || 0) } });
  } catch (err) { next(err); }
});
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

router.get("/lesson-state/:courseId", async (req, res, next) => {
  try {
    const mongoose = require("mongoose");
    if (!mongoose.isValidObjectId(req.params.courseId)) return res.status(400).json({ message: "Invalid course ID." });
    const enrollment = await Enrollment.findOne({ user: req.user._id, course: req.params.courseId }).select("lastLesson lessonStates lastAccessedAt").lean();
    if (!enrollment) return res.status(404).json({ message: "Course enrolment not found." });
    res.json({ lastLesson: enrollment.lastLesson || null, lessonStates: enrollment.lessonStates || [] });
  } catch (err) { next(err); }
});
router.put("/lesson-state", async (req, res, next) => {
  try {
    const mongoose = require("mongoose");
    const { courseId, lessonId, note, bookmarked, positionSeconds } = req.body;
    if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(lessonId)) return res.status(400).json({ message: "Valid courseId and lessonId are required." });
    if (note !== undefined && (typeof note !== "string" || note.length > 5000)) return res.status(400).json({ message: "Lesson notes must be 5,000 characters or fewer." });
    if (bookmarked !== undefined && typeof bookmarked !== "boolean") return res.status(400).json({ message: "bookmarked must be true or false." });
    if (positionSeconds !== undefined && (!Number.isFinite(positionSeconds) || positionSeconds < 0 || positionSeconds > 86400)) return res.status(400).json({ message: "Invalid playback position." });
    const course = await Course.findOne({ _id: courseId, published: true }).select("lessons");
    if (!course) return res.status(404).json({ message: "Course not found." });
    if (!course.lessons.some(item => String(item._id) === String(lessonId))) return res.status(400).json({ message: "That lesson does not belong to this course." });
    const enrollment = await Enrollment.findOne({ user: req.user._id, course: courseId });
    if (!enrollment) return res.status(403).json({ message: "Enrol in this course to save learning progress." });
    let state = enrollment.lessonStates.find(item => String(item.lesson) === String(lessonId));
    if (!state) { enrollment.lessonStates.push({ lesson: lessonId }); state = enrollment.lessonStates[enrollment.lessonStates.length - 1]; }
    if (note !== undefined) state.note = note;
    if (bookmarked !== undefined) state.bookmarked = bookmarked;
    if (positionSeconds !== undefined) state.positionSeconds = positionSeconds;
    state.updatedAt = new Date();
    enrollment.lastLesson = lessonId;
    enrollment.lastAccessedAt = new Date();
    await enrollment.save();
    res.json({ lastLesson: enrollment.lastLesson, lessonState: state });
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
    const before = await Enrollment.findOne({ user: req.user._id, course: courseId }).select("completedLessons courseRewarded");
    if (!before) return res.status(403).json({ message: "Enrol in this course before completing lessons." });
    const alreadyCompleted = before.completedLessons.some(id => String(id) === String(lessonId));
    const enrollment = await Enrollment.findOneAndUpdate({ user: req.user._id, course: courseId }, { $addToSet: { completedLessons: lessonId }, $set: { lastAccessedAt: new Date() } }, { new: true });
    let pointsAwarded = 0;
    if (!alreadyCompleted) { await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: 30 } }); pointsAwarded += 30; }
    const allDone = course.lessons.length > 0 && course.lessons.every(lesson => enrollment.completedLessons.some(id => String(id) === String(lesson._id)));
    if (allDone && !enrollment.courseRewarded) {
      const claimed = await Enrollment.findOneAndUpdate({ _id: enrollment._id, courseRewarded: { $ne: true } }, { $set: { courseRewarded: true } }, { new: true });
      if (claimed) { await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: 100 } }); pointsAwarded += 100; }
    }
    const updatedUser = await User.findById(req.user._id).select("rewardPoints").lean();
    res.json({ enrollment, pointsAwarded, rewardPoints: updatedUser.rewardPoints, rank: rankFor(updatedUser.rewardPoints) });
  } catch (err) { next(err); }
});
module.exports = router;
