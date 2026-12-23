const router = require("express").Router();
const mongoose = require("mongoose");
const User = require("../models/User");
const Course = require("../models/Course");
router.get("/:id",async(req,res,next)=>{
  try{
    if(!mongoose.isValidObjectId(req.params.id))return res.status(404).json({message:"Instructor not found."});
    const user=await User.findOne({_id:req.params.id,role:{$in:["instructor","admin"]}}).select("name headline bio expertise avatarUrl createdAt").lean();
    if(!user)return res.status(404).json({message:"Instructor profile not found."});
    const courses=await Course.find({createdBy:user._id,published:true}).select("title description category level duration icon lessons createdAt").sort({createdAt:-1}).lean();
    res.json({instructor:user,courses:courses.map(course=>({...course,lessonCount:course.lessons.length}))});
  }catch(err){next(err);}
});
module.exports=router;
