const router = require("express").Router();
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const { protect } = require("../middleware/auth");
router.get("/course/:courseId", async (req,res,next) => {
  try {
    if(!mongoose.isValidObjectId(req.params.courseId)) return res.status(404).json({message:"Course not found."});
    const reviews=await Review.find({course:req.params.courseId}).populate("user","name").sort({createdAt:-1}).limit(30).lean();
    res.json({reviews:reviews.map(r=>({id:r._id,rating:r.rating,title:r.title,comment:r.comment,createdAt:r.createdAt,user:{name:r.user?.name||"Learner"}}))});
  } catch(err){next(err);}
});
router.post("/course/:courseId",protect,async(req,res,next)=>{
  try{
    if(!mongoose.isValidObjectId(req.params.courseId))return res.status(404).json({message:"Course not found."});
    const course=await Course.findOne({_id:req.params.courseId,published:true});
    if(!course)return res.status(404).json({message:"Course not found."});
    if(!await Enrollment.exists({user:req.user._id,course:course._id}))return res.status(403).json({message:"Enroll in this course before reviewing it."});
    const rating=Number(req.body.rating),title=String(req.body.title||"").trim(),comment=String(req.body.comment||"").trim();
    if(!Number.isInteger(rating)||rating<1||rating>5)return res.status(400).json({message:"Choose a rating from 1 to 5."});
    if(comment.length>1500||title.length>100)return res.status(400).json({message:"Review text is too long."});
    const review=await Review.findOneAndUpdate({course:course._id,user:req.user._id},{rating,title,comment},{new:true,upsert:true,runValidators:true,setDefaultsOnInsert:true});
    res.status(201).json({review:{rating:review.rating,title:review.title,comment:review.comment,createdAt:review.createdAt}});
  }catch(err){next(err);}
});
module.exports=router;
