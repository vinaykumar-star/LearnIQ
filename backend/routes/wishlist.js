const router = require("express").Router();
const mongoose = require("mongoose");
const Wishlist = require("../models/Wishlist");
const Course = require("../models/Course");
const { protect } = require("../middleware/auth");
router.use(protect);
router.get("/",async(req,res,next)=>{
  try{const items=await Wishlist.find({user:req.user._id}).populate({path:"course",match:{published:true},populate:{path:"createdBy",select:"name"}}).sort({createdAt:-1}).lean();res.json({items:items.filter(x=>x.course).map(x=>x.course)});}
  catch(err){next(err);}
});
router.post("/:courseId",async(req,res,next)=>{
  try{
    if(!mongoose.isValidObjectId(req.params.courseId))return res.status(404).json({message:"Course not found."});
    const course=await Course.findOne({_id:req.params.courseId,published:true});
    if(!course)return res.status(404).json({message:"Course not found."});
    await Wishlist.updateOne({user:req.user._id,course:course._id},{$setOnInsert:{user:req.user._id,course:course._id}},{upsert:true});
    res.status(201).json({saved:true});
  }catch(err){next(err);}
});
router.delete("/:courseId",async(req,res,next)=>{
  try{await Wishlist.deleteOne({user:req.user._id,course:req.params.courseId});res.json({saved:false});}
  catch(err){next(err);}
});
module.exports=router;
