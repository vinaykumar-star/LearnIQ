const router = require("express").Router();
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const signToken = require("../utils/token");
const {setSessionCookie,clearSessionCookie}=require("../utils/cookies");
const {issue}=require("../middleware/csrf");
router.get("/csrf",(req,res)=>res.json({csrfToken:issue(req,res)}));
router.post("/logout",(req,res)=>{clearSessionCookie(res);res.json({message:"Signed out."})});
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || name.length > 60) return res.status(400).json({ message: "Name must be 2–60 characters." });
    if (!emailPattern.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8 || password.length > 72) return res.status(400).json({ message: "Password must be 8–72 characters." });
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name, email, password });
    setSessionCookie(res,signToken(user));
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
});
router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: "Email or password is incorrect." });
    setSessionCookie(res,signToken(user));
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
});
router.get("/me", protect, (req, res) => {
  const fields = "name email role headline bio expertise avatarUrl phone location educationLevel institution degree fieldOfStudy graduationYear experienceLevel learningGoals rewardPoints";
  res.json({ user: { id: req.user._id, ...Object.fromEntries(fields.split(" ").map(key => [key, req.user[key]])) } });
});
router.patch("/profile", protect, async (req, res, next) => {
  try {
    const allowed = ["name","phone","location","educationLevel","institution","degree","fieldOfStudy","graduationYear","experienceLevel","bio","avatarUrl"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = typeof req.body[key] === "string" ? req.body[key].trim() : req.body[key];
    if (updates.name !== undefined && (updates.name.length < 2 || updates.name.length > 60)) return res.status(400).json({message:"Name must be 2–60 characters."});
    if (updates.phone && updates.phone.length > 25) return res.status(400).json({message:"Phone number is too long."});
    if (updates.graduationYear !== undefined) {
      const year = Number(updates.graduationYear);
      if (updates.graduationYear === "" || updates.graduationYear === null) updates.graduationYear = null;
      else if (!Number.isInteger(year) || year < 1950 || year > 2100) return res.status(400).json({message:"Enter a valid graduation year."});
      else updates.graduationYear = year;
    }
    if (req.body.learningGoals !== undefined) updates.learningGoals = Array.isArray(req.body.learningGoals) ? req.body.learningGoals.map(x => String(x).trim()).filter(Boolean).slice(0,8) : String(req.body.learningGoals).split(",").map(x=>x.trim()).filter(Boolean).slice(0,8);
    for (const [key,max] of Object.entries({location:100,educationLevel:80,institution:120,degree:100,fieldOfStudy:100,bio:800,avatarUrl:1000})) if (updates[key] && updates[key].length > max) return res.status(400).json({message:key+" is too long."});
    const user = await User.findByIdAndUpdate(req.user._id, updates, {new:true,runValidators:true}).select("-password");
    const profile = Object.fromEntries(["id","_id","name","email","role","phone","location","educationLevel","institution","degree","fieldOfStudy","graduationYear","experienceLevel","learningGoals","bio","avatarUrl"].map(key=>[key,user[key]]));
    res.json({user:profile});
  } catch(err) { next(err); }
});
module.exports = router;
