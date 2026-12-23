require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const Course = require("./models/Course");
const Quiz = require("./models/Quiz");
const samples = [
  { title:"Java Programming Foundations", category:"Programming", level:"Beginner", duration:"2.5 hours", icon:"☕", description:"Learn variables, loops, methods and object-oriented programming.", lessons:[
    { title:"What is Java and how a program runs", order:0, description:"Understand Java, the JDK, compiler and JVM.", estimatedMinutes:12, content:"Java is a general-purpose, object-oriented programming language. It is commonly used for backend systems, Android applications, enterprise software and learning programming fundamentals.\\n\\nA Java source file contains human-readable code and usually ends with .java. The Java compiler (javac) translates that source into bytecode stored in a .class file. The Java Virtual Machine (JVM) executes the bytecode. This separation helps Java programs run on different operating systems when a compatible JVM is available.\\n\\nThe JDK (Java Development Kit) includes tools needed to develop Java programs, including the compiler. The JRE provides the runtime components, while the JVM is the engine that executes bytecode.\\n\\nExample workflow: write Hello.java → compile with javac Hello.java → run with java Hello. The main method is the standard entry point for a simple Java application." },
    { title:"Variables, data types and output", order:1, description:"Store values, choose suitable types and print results.", estimatedMinutes:15, content:"A variable is a named storage location whose value can be used by a program. In Java, declare a variable by writing its data type, its name and optionally an initial value.\\n\\nExample:\\nint age = 20;\\ndouble price = 49.5;\\nchar grade = 'A';\\nboolean isReady = true;\\nString name = \"Asha\";\\n\\nJava has primitive types such as int, double, char and boolean. String is a reference type used for text. Choose a type that matches the kind of value you need.\\n\\nUse System.out.println(value) to print a value followed by a new line. For example, System.out.println(\"Hello \" + name); joins the text and the variable value.\\n\\nTry it: declare variables for a student's name, roll number and average marks, then print a sentence containing all three." },
    { title:"Decisions with if and else", order:2, description:"Make a program choose different actions using conditions.", estimatedMinutes:14, content:"Programs often need to make decisions. An if statement runs a block only when its condition is true. An else block runs when the condition is false.\\n\\nExample:\\nint marks = 72;\\nif (marks >= 40) {\\n    System.out.println(\"Pass\");\\n} else {\\n    System.out.println(\"Try again\");\\n}\\n\\nComparison operators include ==, !=, >, <, >= and <=. Use == to compare primitive values; a single = assigns a value. Logical operators && (AND), || (OR) and ! (NOT) combine or reverse boolean conditions.\\n\\nPractice: write conditions that print \"Distinction\" for marks of 75 or more, \"Pass\" for marks from 40 to 74, and \"Fail\" otherwise." },
    { title:"Repeat work with loops", order:3, description:"Use for and while loops to repeat instructions.", estimatedMinutes:16, content:"A loop repeats a block of code. Use a for loop when the number of repetitions is known or controlled by a counter.\\n\\nExample:\\nfor (int i = 1; i <= 5; i++) {\\n    System.out.println(i);\\n}\\n\\nThe loop starts with i = 1, checks whether i <= 5, executes the body, then increments i. It stops when the condition becomes false.\\n\\nA while loop checks its condition before each repetition:\\nint count = 1;\\nwhile (count <= 3) {\\n    System.out.println(count);\\n    count++;\\n}\\n\\nMake sure a loop eventually changes its condition; otherwise it may run forever. Practice by printing the multiplication table of a number." }
  ] },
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
  for(const item of samples) { if(item.title==="Java Programming Foundations") await Course.updateOne({title:item.title},{$set:item},{upsert:true}); else await Course.updateOne({title:item.title},{$setOnInsert:item},{upsert:true}); }
  const java = await Course.findOne({ title: "Java Programming Foundations" });
  if (java) {
    await Quiz.updateOne(
      { course: java._id, title: "Java Foundations Checkpoint" },
      { $set: {
        course: java._id, title: "Java Foundations Checkpoint",
        description: "Check your understanding of Java execution, variables, decisions and loops.",
        type: "module", passMark: 60, published: true,
        questions: [
          { prompt: "Which component executes Java bytecode?", options: ["JDK", "JVM", "Text editor", "HTML"], correctAnswer: 1, explanation: "The Java Virtual Machine executes compiled Java bytecode." },
          { prompt: "Which command compiles Hello.java?", options: ["java Hello.java", "javac Hello.java", "compile Hello", "run javac"], correctAnswer: 1, explanation: "javac is the Java compiler and creates bytecode class files." },
          { prompt: "Which type is suitable for a whole number such as 42?", options: ["boolean", "char", "int", "double"], correctAnswer: 2, explanation: "int stores whole-number values within its range." },
          { prompt: "Which operator checks whether two primitive values are equal?", options: ["=", "==", "!=", "&&"], correctAnswer: 1, explanation: "A double equals sign compares values; a single equals sign assigns." },
          { prompt: "How many times does for (int i = 1; i <= 3; i++) run its body?", options: ["2", "3", "4", "Forever"], correctAnswer: 1, explanation: "The body runs for i values 1, 2 and 3, then the condition becomes false." }
        ]
      } },
      { upsert: true, runValidators: true }
    );
  }
  console.log("Sample courses and Java checkpoint quiz ensured."); process.exit(0);
}catch(err){console.error(err);process.exit(1);}})();
