require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Course = require("./models/Course");
const samples = [
  { title:"Java Programming Foundations", category:"Programming", level:"Beginner", duration:"2.5 hours", icon:"☕", description:"Learn variables, loops, methods and object-oriented programming.", lessons:["Introduction to Java","Variables and data types","Conditions and loops","Methods","Object-oriented programming"].map((title,order)=>({title,order})) },
  { title:"Web Development Basics", category:"Programming", level:"Beginner", duration:"2 hours", icon:"⌘", description:"Understand HTML, CSS and JavaScript while building for the web.", lessons:["How the web works","HTML foundations","CSS layouts","JavaScript essentials"].map((title,order)=>({title,order})) },
  { title:"SQL & Database Essentials", category:"Data", level:"Beginner", duration:"2 hours", icon:"▤", description:"Query, organise and understand data with practical SQL skills.", lessons:["Database concepts","SELECT queries","Filtering and sorting","Joins"].map((title,order)=>({title,order})) },
  { title:"Data Analytics Starter", category:"Data", level:"Beginner", duration:"3 hours", icon:"▥", description:"Explore data cleaning, analysis and visual storytelling.", lessons:["Analytics workflow","Data cleaning","Exploratory analysis","Visualisation"].map((title,order)=>({title,order})) },
  { title:"Build Your Career Toolkit", category:"Career", level:"Beginner", duration:"90 min", icon:"✦", description:"Create a stronger resume, portfolio and interview routine.", lessons:["Professional introduction","Resume essentials","Portfolio projects","Interview preparation"].map((title,order)=>({title,order})) },
  { title:"Python for Problem Solving", category:"Programming", level:"Intermediate", duration:"3 hours", icon:"🐍", description:"Practise core Python concepts through small coding challenges.", lessons:["Python data types","Conditions and loops","Functions","Problem-solving patterns"].map((title,order)=>({title,order})) }
];
(async()=>{try{
  await connectDB();
  if(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD){
    const email=process.env.ADMIN_EMAIL.toLowerCase();
    const existing=await User.findOne({email});
    if(!existing) await User.create({name:process.env.ADMIN_NAME||"LearnIQ Admin",email,password:process.env.ADMIN_PASSWORD,role:"admin"});
    else if(existing.role!=="admin"){existing.role="admin";await existing.save();}
    console.log("Admin account ensured:",email);
  } else console.log("Admin seed skipped: ADMIN_EMAIL / ADMIN_PASSWORD not configured.");
  for(const item of samples) await Course.updateOne({title:item.title},{$setOnInsert:item},{upsert:true});
  console.log("Sample courses ensured."); process.exit(0);
}catch(err){console.error(err);process.exit(1);}})();
