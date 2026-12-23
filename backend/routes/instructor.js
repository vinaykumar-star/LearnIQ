const router = require("express").Router();
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect } = require("../middleware/auth");
router.use(protect, (req,res,next) => ["instructor","admin"].includes(req.user.role) ? next() : res.status(403).json({message:"Instructor access is required."}));
const ownerFilter = user => user.role === "admin" ? {} : { createdBy: user._id };
router.get("/dashboard", async (req,res,next) => {
  try {
    const filter = ownerFilter(req.user);
    const courses = await Course.find(filter).sort({updatedAt:-1}).lean();
    const ids = courses.map(course => course._id);
    const [published,enrollments] = await Promise.all([
      Course.countDocuments({...filter,published:true}),
      Enrollment.countDocuments({course:{$in:ids}})
    ]);
    res.json({courses,stats:{courses:courses.length,published,enrollments}});
  } catch(err){next(err);}
});
router.post("/courses", async (req,res,next) => {
  try {
    const {title,description,category,level,duration,language,outcomes,prerequisites,lessons}=req.body;
    if(!title||!description||!category||!Array.isArray(lessons)||!lessons.length) return res.status(400).json({message:"Title, description, category and at least one lesson are required."});
    const course=await Course.create({title,description,category,level,duration,language,outcomes,prerequisites,lessons,published:false,createdBy:req.user._id});
    res.status(201).json({course});
  } catch(err){next(err);}
});
router.patch("/courses/:id", async (req,res,next) => {
  try {
    const allowed=["title","description","category","level","duration","language","outcomes","prerequisites","lessons","published"];
    const updates=Object.fromEntries(Object.entries(req.body).filter(([key])=>allowed.includes(key)));
    if(!Object.keys(updates).length) return res.status(400).json({message:"No supported course fields were supplied."});
    const existing=await Course.findOne({_id:req.params.id,...(req.user.role==="admin"?{}:{createdBy:req.user._id})});
    if(!existing)return res.status(404).json({message:"Course not found or you do not own it."});
    if(updates.published===true){
      const lessons=updates.lessons||existing.lessons;
      const ready=lessons.length>0&&lessons.every(lesson=>{
        if(lesson.contentType==="video")return Boolean(String(lesson.videoUrl||"").trim()||String(lesson.content||"").trim());
        if(lesson.contentType==="resource")return Boolean(String(lesson.content||"").trim()||(lesson.resources||[]).some(item=>String(item.url||"").trim()));
        return Boolean(String(lesson.content||"").trim());
      });
      if(!ready)return res.status(400).json({message:"Add real lesson content, a video URL, or learning resources to every lesson before publishing."});
    }
    Object.assign(existing,updates);
    const course=await existing.save();
    res.json({course});
  } catch(err){next(err);}
});
router.delete("/courses/:id", async (req,res,next) => {
  try {
    const course=await Course.findOneAndDelete({_id:req.params.id,...(req.user.role==="admin"?{}:{createdBy:req.user._id})});
    if(!course)return res.status(404).json({message:"Course not found or you do not own it."});
    res.json({message:"Course deleted."});
  } catch(err){next(err);}
});
module.exports=router;
