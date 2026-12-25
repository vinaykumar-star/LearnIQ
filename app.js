const courses=[
{id:"java",title:"Java Programming Foundations",category:"Programming",level:"Beginner",lessons:8,time:"2.5 hours",icon:"☕",tone:"peach",description:"Learn variables, loops, methods and object-oriented programming.",lesson:"Introduction to Java"},
{id:"web",title:"Web Development Basics",category:"Programming",level:"Beginner",lessons:7,time:"2 hours",icon:"⌘",tone:"violet",description:"Understand HTML, CSS and JavaScript while building for the web.",lesson:"How the web works"},
{id:"sql",title:"SQL & Database Essentials",category:"Data",level:"Beginner",lessons:6,time:"2 hours",icon:"▤",tone:"blue",description:"Query, organise and understand data with practical SQL skills.",lesson:"Your first database query"},
{id:"analytics",title:"Data Analytics Starter",category:"Data",level:"Beginner",lessons:9,time:"3 hours",icon:"▥",tone:"mint",description:"Explore data cleaning, analysis and visual storytelling.",lesson:"Thinking like a data analyst"},
{id:"career",title:"Build Your Career Toolkit",category:"Career",level:"Beginner",lessons:5,time:"90 min",icon:"✦",tone:"yellow",description:"Create a stronger resume, portfolio and interview routine.",lesson:"Your professional introduction"},
{id:"python",title:"Python for Problem Solving",category:"Programming",level:"Intermediate",lessons:8,time:"3 hours",icon:"🐍",tone:"pink",description:"Practise core Python concepts through small coding challenges.",lesson:"Python variables and data types"}
];
const state=JSON.parse(localStorage.getItem("learniq-state")||'{"completed":[],"saved":[]}');
let activeCategory="All",activeCourse="java",marketplacePage=1,marketplacePages=1,marketplaceSearchTimer=null,activeView="overview";
const $=s=>document.querySelector(s);
function persist(){localStorage.setItem("learniq-state",JSON.stringify(state));render()}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function courseArt(course){
 const title=(course.title||"").toLowerCase(),cat=(course.category||"").toLowerCase();
 const choices=[
  [/java|programming|code|python|web development/,"https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=85","#7864e8"],
  [/data|analytics|sql|database|statistics/,"https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85","#159c9a"],
  [/design|ui|ux|graphic|3d/,"https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=85","#e27b9a"],
  [/cloud|devops|network|cyber|security/,"https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=85","#3988d8"],
  [/career|leadership|business|communication|finance/,"https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85","#e3a34d"]
 ]; const found=choices.find(x=>x[0].test(title))||choices.find(x=>x[0].test(cat))||choices[0];const custom=/^https:\/\//i.test(course.imageUrl||"")?course.imageUrl:found[1];return {image:custom,tint:found[2]};
}
function render(){
$("#exploredCount").textContent=String(courses.length).padStart(2,"0");
const cloudData=window.__learniqCloudEnrollments||[];
const completedTotal=cloudData.length?cloudData.reduce((sum,item)=>sum+(item.completedLessons?.length||0),0):state.completed.length;
$("#completedCount").textContent=String(completedTotal).padStart(2,"0");
const java=courses.find(c=>c.title.toLowerCase().includes("java"))||courses[0];
const javaEnrollment=java&&cloudData.find(item=>String(item.course?._id||item.course)===String(java.id));
const javaDone=javaEnrollment?javaEnrollment.completedLessons.length:state.completed.filter(x=>x.startsWith("java-")).length;
const pct=java?Math.min(100,Math.round(javaDone/Math.max(1,java.lessons)*100)):0;
$("#javaProgressText").textContent=pct+"% completed";$("#javaProgressBar").style.width=pct+"%";
$("#continueBtn").innerHTML=(pct===0?"Start learning":"Continue learning")+' <span>→</span>';
const q=$("#searchInput").value.toLowerCase(),level=$("#levelFilter").value,minRating=Number($("#ratingFilter")?.value||0),sort=$("#sortFilter")?.value||"newest";
let filtered=courses.filter(course=>(activeCategory==="All"||course.category===activeCategory)&&(level==="all"||course.level===level)&&(course.title+" "+course.description+" "+course.category+" "+(course.tags||[]).join(" ")+" "+(course.instructor?.name||"")).toLowerCase().includes(q)&&(course.rating?.average||0)>=minRating);
if(sort==="rating")filtered.sort((a,b)=>(b.rating?.average||0)-(a.rating?.average||0)||(b.rating?.count||0)-(a.rating?.count||0));
else if(sort==="popular")filtered.sort((a,b)=>(b.enrollmentCount||0)-(a.enrollmentCount||0));
else if(sort==="title")filtered.sort((a,b)=>a.title.localeCompare(b.title));
else if(sort==="oldest")filtered.reverse();
const savedIds=window.__learniqWishlist||state.saved;
if(activeView==="saved")filtered=filtered.filter(course=>savedIds.some(id=>String(id)===String(course.id)));
$("#courseGrid").innerHTML=filtered.map(course=>{
 const rating=course.rating?.average||0,count=course.rating?.count||0;
 const ratingLabel=count?rating.toFixed(1)+" ★ · "+count+" review"+(count===1?"":"s"):"New · no reviews";
 const saved=savedIds.some(id=>String(id)===String(course.id));
 const art=courseArt(course);
 return '<article class="course-card course-card-animated"><div class="course-cover" style="--course-tint:'+art.tint+';background-image:linear-gradient(180deg,rgba(13,20,39,.04),rgba(13,20,39,.60)),url(\''+escapeHtml(art.image)+'\')"><span class="cover-category">'+escapeHtml(String(course.category||"").toUpperCase())+'</span><button class="bookmark-btn '+(saved?"saved":"")+'" data-save="'+course.id+'" aria-label="'+(saved?"Remove saved course":"Save course")+'">'+(saved?"♥":"♡")+'</button><span class="cover-icon">'+escapeHtml(course.icon||"✦")+'</span></div><div class="course-card-body"><div class="course-category">'+escapeHtml(String(course.category||"").toUpperCase())+'</div><h3>'+escapeHtml(course.title)+'</h3><p>'+escapeHtml(course.description)+'</p><div class="market-rating"><b>'+(count?rating.toFixed(1)+" ★":"☆")+'</b><span>'+escapeHtml(ratingLabel)+'</span></div>'+(course.instructor?.id?'<button class="market-instructor market-instructor-link" data-instructor-profile="'+course.instructor.id+'">By '+escapeHtml(course.instructor.name)+' · View profile</button>':'<div class="market-instructor">By LearnIQ team</div>')+'<div class="course-bottom"><span>'+escapeHtml(course.level)+' · '+course.lessons+' lessons</span><b>'+escapeHtml(course.time||"Self paced")+'</b></div><button class="course-open" data-details="'+course.id+'">View course details ↗</button><button class="course-start-link" data-open="'+course.id+'">Start learning →</button></div></article>';
}).join("");
$("#emptyState").classList.toggle("hidden",filtered.length>0);
}

let activeLessonIndex = 0;
let activeCourseDocument = null;
async function openCourse(id){
  activeCourse=id; selectedCloudCourse=id;
  const card=courses.find(x=>String(x.id)===String(id));
  if(!card)return;
  let courseDoc=null;
  if(getToken()) {
    try { await api("/progress/enroll/"+id,{method:"POST",body:"{}"}); const progress=await api("/progress/me"); cloudEnrollments=progress.enrollments; window.__learniqCloudEnrollments=cloudEnrollments; } catch(error) { toast(error.message); }
  }
  try { const result=await api("/courses/"+id); courseDoc=result.course; } catch(_) {}
  activeCourseDocument=courseDoc;
  const lessons=courseDoc?.lessons?.length?courseDoc.lessons:(card.cloudLessons||[]);
  activeLessonStates=[];activeLastLesson=null;
  if(getToken()){
    try{const saved=await api("/progress/lesson-state/"+id);activeLessonStates=saved.lessonStates||[];activeLastLesson=saved.lastLesson||null;}catch(_){}
  }else{
    try{const saved=JSON.parse(localStorage.getItem("learniq-lesson-state-"+id)||"{}");activeLessonStates=saved.lessonStates||[];activeLastLesson=saved.lastLesson||null;}catch(_){}
  }
  const resumeIndex=lessons.findIndex(item=>String(item._id)===String(activeLastLesson));
  activeLessonIndex=resumeIndex>=0?resumeIndex:0;
  if(lessons[activeLessonIndex]?._id)await saveLessonState(lessons[activeLessonIndex],{});
  renderLearningWorkspace(card,lessons,activeLessonIndex);
  paintRewards(displayedRewardPoints);
  if(getToken())syncRewards();
  $("#lessonModal").classList.remove("hidden");
  enterLearningFullscreen();
}
function lessonStateFor(lesson){
  return activeLessonStates.find(item=>String(item.lesson?._id||item.lesson)===String(lesson?._id))||{};
}
async function saveLessonState(lesson,patch={}){
  if(!lesson?._id)return;
  const id=String(lesson._id);
  let current=activeLessonStates.find(item=>String(item.lesson?._id||item.lesson)===id);
  if(!current){current={lesson:id,note:"",bookmarked:false,positionSeconds:0};activeLessonStates.push(current);}
  Object.assign(current,patch);activeLastLesson=id;
  if(getToken()){
    try{
      const data=await api("/progress/lesson-state",{method:"PUT",body:JSON.stringify({courseId:activeCourse,lessonId:id,...patch})});
      if(data.lessonState){const at=activeLessonStates.findIndex(item=>String(item.lesson?._id||item.lesson)===id);activeLessonStates[at]=data.lessonState;}
      return true;
    }catch(error){toast(error.message);return false;}
  }
  try{localStorage.setItem("learniq-lesson-state-"+activeCourse,JSON.stringify({lastLesson:activeLastLesson,lessonStates:activeLessonStates}));}catch(_){}
  return true;
}

// Immersive lesson player helpers
function enterLearningFullscreen(){
  const modal=$("#lessonModal");
  modal.classList.add("learning-fullscreen");
  document.body.classList.add("learning-mode");
  if(modal.requestFullscreen) modal.requestFullscreen().catch(()=>{});
}
function exitLearningFullscreen(){
  const modal=$("#lessonModal");
  modal.classList.remove("learning-fullscreen");
  document.body.classList.remove("learning-mode");
  if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
}
document.addEventListener("fullscreenchange",()=>{
  if(!document.fullscreenElement && !$("#lessonModal").classList.contains("hidden")){
    $("#lessonModal").classList.add("learning-fullscreen");
  }
});
function lessonIllustration(course, lesson){
  const text=((course.title||"")+" "+(lesson.title||"")+" "+(lesson.description||"")).toLowerCase();
  if(/sql|database|query|table/.test(text)) return {src:"https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=85",alt:"Database tables and data visualisation"};
  if(/data|analytic|statistics|chart/.test(text)) return {src:"https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",alt:"Data analytics dashboard"};
  if(/career|resume|interview|professional/.test(text)) return {src:"https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85",alt:"People collaborating on professional work"};
  if(/python/.test(text)) return {src:"https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=85",alt:"Programming code on a screen"};
  if(/html|css|web|browser|javascript/.test(text)) return {src:"https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85",alt:"Web developer working at a computer"};
  return {src:"https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=85",alt:"Programming workspace"};
}
function renderBeginnerLesson(raw, course, lesson){
  const image=lessonIllustration(course,lesson);
  const source=String(raw).replace(/\r/g,"").replace(/~~~(\w*)\n([\s\S]*?)~~~/g,(_,lang,code)=>"\n@@CODE"+btoa(unescape(encodeURIComponent(JSON.stringify({lang,code}))))+"CODE@@\n");
  const blocks=source.split(/\n{2,}/);
  let html='<figure class="lesson-visual"><img src="'+image.src+'" alt="'+escapeHtml(image.alt)+'" loading="lazy"><figcaption>Visual guide · '+escapeHtml(course.title)+'</figcaption></figure><div class="lesson-friendly-note"><b>🌱 Start with the simple idea</b><span>Read one section at a time. Try the examples yourself, and use AskIQ whenever you get stuck.</span></div>';
  for(const block of blocks){
    const trimmed=block.trim(); if(!trimmed) continue;
    if(trimmed.startsWith("@@CODE")&&trimmed.endsWith("CODE@@")){
      try{
        const encoded=trimmed.slice(6,-6),data=JSON.parse(decodeURIComponent(escape(atob(encoded))));
        const lines=data.code.trim().split("\n");
        html+='<section class="lesson-code-card"><div class="lesson-code-top"><span>'+escapeHtml(data.lang||"CODE")+'</span><button type="button" class="code-play">▶ Explain this code</button></div><pre><code>'+lines.map((line,i)=>'<span class="code-line" data-code-line="'+i+'"><i>'+(i+1)+'</i>'+escapeHtml(line)+'</span>').join("")+'</code></pre><div class="code-explain" aria-live="polite">Press “Explain this code” to walk through the lines one by one.</div></section>';
      }catch(_){}
    }else if(/^#{1,3}\s/.test(trimmed)){
      const level=(trimmed.match(/^#+/)[0].length),title=trimmed.replace(/^#+\s*/,"");
      html+='<h4 class="lesson-section-heading">'+escapeHtml(title)+'</h4>';
    }else if(/^[-*]\s/m.test(trimmed)){
      html+='<ul class="lesson-bullets">'+trimmed.split("\n").map(line=>line.trim()).filter(Boolean).map(line=>'<li>'+escapeHtml(line.replace(/^[-*]\s/,""))+'</li>').join("")+'</ul>';
    }else if(/^\d+\.\s/m.test(trimmed)){
      html+='<ol class="lesson-bullets">'+trimmed.split("\n").map(line=>line.trim()).filter(Boolean).map(line=>'<li>'+escapeHtml(line.replace(/^\d+\.\s/,""))+'</li>').join("")+'</ol>';
    }else{
      html+='<p>'+escapeHtml(trimmed).replace(/\n/g,"<br>")+'</p>';
    }
  }
  return '<div class="lesson-rich-content">'+html+'</div>';
}
function explainCodeLine(line){
  const code=line.trim();
  if(!code)return "A blank line separates parts of the program and makes it easier to read.";
  if(/^#|^\/\//.test(code))return "This is a comment for humans. The computer does not execute it.";
  if(/^print\s*\(/.test(code)||/^console\.log\s*\(/.test(code))return "This displays information so the learner can see the result.";
  if(/^SELECT\b/i.test(code))return "This starts a database query and tells SQL which information to retrieve.";
  if(/^FROM\b/i.test(code))return "This tells the database which table contains the information.";
  if(/^WHERE\b/i.test(code))return "This filters the rows so only records matching the condition are returned.";
  if(/^for\b/.test(code))return "This starts a loop. The indented instructions run once for each item or step.";
  if(/^while\b/.test(code))return "This repeats the indented instructions while the condition remains true.";
  if(/^if\b/.test(code)||/^elif\b/.test(code)||/^else\b/.test(code))return "This is a decision. The program chooses which block to run based on a condition.";
  if(/^def\s|^function\s/.test(code))return "This defines a reusable function. Its body runs when the function is called.";
  if(/^return\b/.test(code))return "This sends a result back from the function to the code that called it.";
  if(/^import\b/.test(code))return "This brings in a library so the program can use its ready-made tools.";
  if(/^class\s/.test(code))return "This defines a class, a blueprint for creating objects with data and behaviour.";
  if(/^<\w+/.test(code))return "This is an HTML element. It adds a piece of structure or content to the web page.";
  if(/^[\w$]+\s*=/.test(code)||/^const\s|^let\s|^var\s/.test(code))return "This stores a value in a variable. The name on the left helps us use that value later.";
  if(/^\}/.test(code)||/^\)/.test(code))return "This closes a code block or expression that was opened earlier.";
  return "Read this instruction from left to right. It is one step in the program; follow the values from the previous lines to understand its effect.";
}
function animateCodeExplanation(button){
  const card=button.closest(".lesson-code-card"),lines=[...card.querySelectorAll(".code-line")],output=card.querySelector(".code-explain");
  if(!lines.length)return;
  if(card._codeTimer){clearInterval(card._codeTimer);card._codeTimer=null;button.textContent="▶ Explain this code";lines.forEach(line=>line.classList.remove("is-active"));output.textContent="Explanation paused. Press play to start again.";return;}
  let current=0;button.textContent="Ⅱ Pause explanation";
  const explain=()=>{lines.forEach(line=>line.classList.remove("is-active"));const line=lines[current];line.classList.add("is-active");output.textContent="Step "+(current+1)+" of "+lines.length+": "+explainCodeLine(line.textContent.replace(/^\d+/,"").trim());current++;if(current>=lines.length){clearInterval(card._codeTimer);card._codeTimer=null;button.textContent="↻ Replay explanation";}};
  explain();card._codeTimer=setInterval(explain,1500);
}

function renderLearningWorkspace(card,lessons,index){
  const lesson=lessons[index]||null;
  const completed=(window.__learniqCloudEnrollments||[]).find(e=>String(e.course?._id||e.course)===String(card.id))?.completedLessons||[];
  const isDone=lesson&&completed.some(id=>String(id)===String(lesson._id));
  const lessonContent=lesson?.content?.trim();
  const savedState=lessonStateFor(lesson);
  const directVideo=lesson?.videoUrl&&/\.(mp4|webm|ogg)(\?|#|$)/i.test(lesson.videoUrl);
  const hasLessonMaterial=Boolean(lessonContent||(lesson?.contentType==="video"&&lesson.videoUrl)||(lesson?.resources||[]).some(item=>item.url));
  const contentHtml=lessonContent
    ? renderBeginnerLesson(lessonContent, card, lesson)
    : hasLessonMaterial ? '<div class="lesson-unavailable"><b>Lesson material is available above.</b><p>Review the video or learning resources, then mark this lesson complete.</p></div>' : '<div class="lesson-unavailable"><b>Lesson material is not published yet.</b><p>This course currently contains a lesson outline for this section, but no teaching content. We will not mark an empty outline as a completed lesson.</p></div>';
  const video=lesson?.contentType==="video"&&lesson.videoUrl?(directVideo?'<div class="lesson-video"><video id="lessonVideo" controls preload="metadata" src="'+escapeHtml(lesson.videoUrl)+'"></video></div>':'<div class="lesson-video"><iframe src="'+escapeHtml(lesson.videoUrl)+'" title="'+escapeHtml(lesson.title)+'" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'):"";
  const resources=(lesson?.resources||[]).filter(x=>x.url).map(x=>'<a class="lesson-resource" href="'+escapeHtml(x.url)+'" target="_blank" rel="noopener noreferrer">↗ '+escapeHtml(x.label||"Open resource")+'</a>').join("");
  $("#courseLearningContent").innerHTML='<div class="reward-strip learning-reward-strip" id="learningRewardStrip"><span class="reward-gem">✦</span><span class="reward-track"><i class="reward-progress-fill"></i></span><b class="reward-points-label">0 XP</b><small class="reward-rank-label">Beginner</small></div><div class="eyebrow">LEARNIQ COURSE PLAYER</div><h2 class="learning-title">'+escapeHtml(card.title)+'</h2><p class="learning-description">'+escapeHtml(card.description)+'</p><div class="learning-layout"><aside class="learning-sidebar"><b>COURSE CONTENT</b><small>'+lessons.length+' lessons · '+escapeHtml(card.level)+'</small>'+lessons.map((item,i)=>'<button class="learning-lesson '+(i===index?"active":"")+'" data-lesson-index="'+i+'"><span class="lesson-number">'+String(i+1).padStart(2,"0")+'</span><span>'+escapeHtml(item.title)+'</span><i>'+(completed.some(id=>String(id)===String(item._id))?"✓":"")+'</i></button>').join("")+'</aside><article class="learning-main">'+(lesson?'<div class="lesson-meta">'+escapeHtml(lesson.contentType||"article").toUpperCase()+' · '+Number(lesson.estimatedMinutes||10)+' MIN</div><h3>'+escapeHtml(lesson.title)+'</h3><p class="lesson-intro">'+escapeHtml(lesson.description||"Work through this lesson, then use the key ideas in the practice tasks.")+'</p>'+video+contentHtml+'<section class="lesson-tools"><div class="lesson-tools-heading"><b>My lesson notes</b><button type="button" class="lesson-bookmark '+(savedState.bookmarked?"is-saved":"")+'" id="toggleLessonBookmark">'+(savedState.bookmarked?"♥ Saved lesson":"♡ Bookmark lesson")+'</button></div><textarea id="lessonNotes" maxlength="5000" placeholder="Write your notes for this lesson…">'+escapeHtml(savedState.note||"")+'</textarea><div class="lesson-tools-footer"><small>Your notes and bookmarks sync to your account when signed in.</small><button type="button" class="primary-btn" id="saveLessonNotes">Save notes</button></div></section>'+resources+'<div class="lesson-footer"><span>'+(isDone?"✓ Completed":"Take your time and learn at your pace")+'</span><button class="primary-btn" id="completeLesson" '+(!hasLessonMaterial||isDone?"disabled":"")+'>'+(isDone?"Completed ✓":"Mark lesson complete →")+'</button></div><div class="lesson-next-nav" id="lessonNextNav"><span>'+(index===lessons.length-1?"You reached the end of this course.":"Ready for the next step?")+'</span><button class="primary-btn" id="nextLesson" '+(index===lessons.length-1?"disabled":"")+'>'+(index===lessons.length-1?"Course completed":"Next lesson →")+'</button></div>':'<p>No lessons have been added to this course yet.</p>')+'</article></div>';
  $("#courseLearningContent").insertAdjacentHTML("beforeend", '<section class="course-quiz-panel"><div><b>Knowledge check</b><p>Test what you have learned and review explanations after submission.</p></div><button class="primary-btn" id="browseCourseQuizzes">View course quizzes →</button><div id="courseQuizArea" aria-live="polite"></div></section>');
  const nextNav=$("#lessonNextNav");
  if(nextNav && "IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>nextNav.classList.toggle("is-visible",entry.isIntersecting));
    },{root:$("#lessonModal .course-learning-modal"),threshold:0.35});
    observer.observe(nextNav);
  }else if(nextNav){nextNav.classList.add("is-visible");}

  const videoEl=$("#lessonVideo");
  if(videoEl){
    const startAt=Number(savedState.positionSeconds||0);
    if(startAt>0)videoEl.addEventListener("loadedmetadata",()=>{videoEl.currentTime=Math.min(startAt,Math.max(0,videoEl.duration-1));},{once:true});
    videoEl.addEventListener("timeupdate",()=>{
      if(videoSaveTimer)return;
      videoSaveTimer=setTimeout(()=>{videoSaveTimer=null;saveLessonState(lesson,{positionSeconds:Math.floor(videoEl.currentTime)});},15000);
    });
  }
}
async function browseCourseQuizzes(){
  const area=$("#courseQuizArea");
  if(!getToken()){showAuth();toast("Sign in to take quizzes and save attempts.");return;}
  area.innerHTML='<p class="quiz-loading">Loading assessments…</p>';
  try{
    const data=await api("/quizzes/course/"+activeCourse);
    if(!data.quizzes.length){area.innerHTML='<p class="quiz-empty">No assessments have been published for this course yet.</p>';return;}
    const cards=await Promise.all(data.quizzes.map(async quiz=>{
      let latest="";
      try{const history=await api("/quizzes/"+quiz._id+"/attempts");if(history.attempts.length){const a=history.attempts[0];latest='<small class="quiz-history">Latest: '+a.score+'% · '+(a.passed?"Passed":"Not passed")+'</small>';}}catch(_){}
      return '<article class="quiz-card"><div><b>'+escapeHtml(quiz.title)+'</b><p>'+escapeHtml(quiz.description||"Course assessment")+'</p><small>'+quiz.questionCount+' questions · Pass mark '+quiz.passMark+'%</small>'+latest+'</div><button class="primary-btn" data-start-quiz="'+quiz._id+'">Start quiz →</button></article>';
    }));
    area.innerHTML=cards.join("");
  }catch(error){area.innerHTML='<p class="quiz-empty">'+escapeHtml(error.message)+'</p>';if(/sign in|session/i.test(error.message))showAuth();}
}
async function startCourseQuiz(quizId){
  const area=$("#courseQuizArea");
  area.innerHTML='<p class="quiz-loading">Preparing your quiz…</p>';
  try{
    const {quiz}=await api("/quizzes/"+quizId);
    area.innerHTML='<form id="courseQuizForm" data-quiz-id="'+quiz._id+'"><div class="quiz-form-heading"><b>'+escapeHtml(quiz.title)+'</b><span>'+quiz.questions.length+' questions · Pass '+quiz.passMark+'%</span></div>'+quiz.questions.map((q,i)=>'<fieldset class="quiz-question"><legend>'+(i+1)+'. '+escapeHtml(q.prompt)+'</legend>'+q.options.map((option,index)=>'<label class="quiz-option"><input type="radio" name="'+q._id+'" value="'+index+'"><span>'+escapeHtml(option)+'</span></label>').join("")+'</fieldset>').join("")+'<button class="primary-btn" type="submit">Submit answers →</button><button class="auth-switch" type="button" id="backToQuizList">Back to assessments</button></form>';
  }catch(error){area.innerHTML='<p class="quiz-empty">'+escapeHtml(error.message)+'</p>';}
}
async function submitCourseQuiz(form){
  const quizId=form.dataset.quizId;
  const answers=[];
  for(const [questionId,value] of new FormData(form).entries())answers.push({questionId,selectedAnswer:Number(value)});
  const submit=form.querySelector('[type="submit"]');submit.disabled=true;submit.textContent="Evaluating…";
  try{
    const {result}=await api("/quizzes/"+quizId+"/submit",{method:"POST",body:JSON.stringify({answers})});
    const {quiz}=await api("/quizzes/"+quizId);
    const explanationMap=new Map(result.explanations.map(x=>[String(x.questionId),x]));
    $("#courseQuizArea").innerHTML='<div class="quiz-result '+(result.passed?"passed":"not-passed")+'"><strong>'+result.score+'%</strong><b>'+(result.passed?"Assessment passed":"Keep practising")+'</b><span>'+result.correctCount+' of '+result.totalQuestions+' correct · Pass mark '+result.passMark+'%</span></div>'+quiz.questions.map((q,i)=>{const ex=explanationMap.get(String(q._id));const chosen=answers.find(a=>a.questionId===String(q._id));const correct=chosen&&chosen.selectedAnswer===ex.correctAnswer;return '<article class="quiz-review"><b>'+(i+1)+'. '+escapeHtml(q.prompt)+'</b><p class="'+(correct?"answer-correct":"answer-incorrect")+'">'+(correct?"Correct":"Review this answer")+' · Correct answer: '+escapeHtml(q.options[ex.correctAnswer])+'</p><small>'+escapeHtml(ex.explanation||"Review the lesson content and try again.")+'</small></article>';}).join("")+'<button class="primary-btn" id="retryCourseQuiz" data-start-quiz="'+quizId+'">Try again →</button><button class="auth-switch" id="backToQuizList">Back to assessments</button>';
  }catch(error){toast(error.message);submit.disabled=false;submit.textContent="Submit answers →";}
}


$("#courseLearningContent").addEventListener("click",event=>{
  if(event.target.closest("#browseCourseQuizzes"))browseCourseQuizzes();
  const codePlay=event.target.closest(".code-play");if(codePlay){animateCodeExplanation(codePlay);return;}
  const start=event.target.closest("[data-start-quiz]");if(start)startCourseQuiz(start.dataset.startQuiz);
  if(event.target.closest("#backToQuizList"))browseCourseQuizzes();
});
$("#courseLearningContent").addEventListener("submit",event=>{
  if(event.target.id==="courseQuizForm"){event.preventDefault();submitCourseQuiz(event.target);}
});


function closeModal(){exitLearningFullscreen();const card=courses.find(x=>String(x.id)===String(activeCourse));const lessons=activeCourseDocument?.lessons?.length?activeCourseDocument.lessons:(card?.cloudLessons||[]);const lesson=lessons[activeLessonIndex];const video=$("#lessonVideo");if(lesson&&video)saveLessonState(lesson,{positionSeconds:Math.floor(video.currentTime)});else if(lesson)saveLessonState(lesson,{});$("#lessonModal").classList.add("hidden");}
$("#courseGrid").addEventListener("click",async e=>{
 const save=e.target.closest("[data-save]"),details=e.target.closest("[data-details]"),open=e.target.closest("[data-open]");
 if(save){
  const id=save.dataset.save;
  if(getToken()){
   try{const saved=(window.__learniqWishlist||[]).some(x=>String(x)===String(id));await api("/wishlist/"+id,{method:saved?"DELETE":"POST",body:"{}"});window.__learniqWishlist=saved?(window.__learniqWishlist||[]).filter(x=>String(x)!==String(id)):[...(window.__learniqWishlist||[]),id];toast(saved?"Removed from wishlist":"Added to wishlist");render();}
   catch(error){toast(error.message);}
  }else{state.saved=state.saved.some(x=>String(x)===String(id))?state.saved.filter(x=>String(x)!==String(id)):[...state.saved,id];persist();toast(state.saved.includes(id)?"Added to My learning":"Removed from My learning");}
 }
 if(e.target.closest("[data-instructor-profile]"))showInstructorProfile(e.target.closest("[data-instructor-profile]").dataset.instructorProfile);
 if(details)showCourseDetails(details.dataset.details);
 if(open)openCourse(open.dataset.open);
});
$("#searchInput").addEventListener("input",()=>{clearTimeout(marketplaceSearchTimer);marketplaceSearchTimer=setTimeout(()=>loadMarketplace(1),250);});$("#levelFilter").addEventListener("change",()=>loadMarketplace(1));$("#ratingFilter").addEventListener("change",()=>loadMarketplace(1));$("#sortFilter").addEventListener("change",()=>loadMarketplace(1));$("#coursePagination").addEventListener("click",event=>{const button=event.target.closest("[data-page]");if(button&&!button.disabled)loadMarketplace(Number(button.dataset.page));});
document.querySelectorAll(".filter-chip").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter-chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");activeCategory=b.dataset.category;loadMarketplace(1)}));
$("#continueBtn").addEventListener("click",()=>{const course=courses.find(c=>c.title.toLowerCase().includes("java"))||courses[0];if(course)openCourse(course.id)});$("#modalClose").addEventListener("click",closeModal);$("#lessonModal").addEventListener("click",e=>{if(e.target.id==="lessonModal")closeModal()});
$("#courseLearningContent").addEventListener("click", async event=>{
 const card=courses.find(x=>String(x.id)===String(activeCourse));
 const lessons=activeCourseDocument?.lessons?.length?activeCourseDocument.lessons:(card?.cloudLessons||[]);
 const lesson=lessons[activeLessonIndex];
 const lessonButton=event.target.closest("[data-lesson-index]");
 const nextButton=event.target.closest("#nextLesson");
 if(nextButton && activeLessonIndex<lessons.length-1){if(lesson)await saveLessonState(lesson,{});activeLessonIndex++;renderLearningWorkspace(card,lessons,activeLessonIndex);requestAnimationFrame(()=>{const scroller=$("#lessonModal .course-learning-modal");const target=$("#courseLearningContent .learning-main");if(scroller&&target){const top=target.getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop-18;scroller.scrollTo({top:Math.max(0,top),behavior:"smooth"});}});return;}
 if(lessonButton){
  if(lesson)await saveLessonState(lesson,{});
  activeLessonIndex=Number(lessonButton.dataset.lessonIndex);
  renderLearningWorkspace(card,lessons,activeLessonIndex);return;
 }
 if(event.target.closest("#saveLessonNotes")){
  if(lesson){const ok=await saveLessonState(lesson,{note:$("#lessonNotes").value});if(ok)toast("Lesson notes saved.");}
  return;
 }
 if(event.target.closest("#toggleLessonBookmark")){
  if(lesson){const next=!lessonStateFor(lesson).bookmarked;const ok=await saveLessonState(lesson,{bookmarked:next});if(ok){renderLearningWorkspace(card,lessons,activeLessonIndex);toast(next?"Lesson bookmarked":"Bookmark removed");}}
  return;
 }
 if(event.target.closest("#completeLesson")){
  if(!(lesson?.content?.trim()||(lesson?.contentType==="video"&&lesson.videoUrl)||(lesson?.resources||[]).some(item=>item.url)))return;
  if(getToken()&&lesson._id){try{const reward=await api("/progress/complete",{method:"POST",body:JSON.stringify({courseId:activeCourse,lessonId:lesson._id})});await refreshCloudData();if(reward.pointsAwarded)toast("+"+reward.pointsAwarded+" XP earned!");await syncRewards(true);}catch(error){toast(error.message);return;}}
  else{const key=activeCourse+"-"+activeLessonIndex;if(!state.completed.includes(key))state.completed.push(key);persist();}
  toast("Lesson completed — great work!");renderLearningWorkspace(card,lessons,activeLessonIndex);
 }
});
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{showPage("courses");$("#searchInput").focus({preventScroll:true});}));
function mountLearningViews(){
 const content=$(".content");
 const overview=document.createElement("div");overview.id="overviewView";overview.className="page-view";
 const dashboard=document.createElement("div");dashboard.id="dashboardView";dashboard.className="page-view hidden";
 const catalogue=document.createElement("div");catalogue.id="catalogueView";catalogue.className="page-view hidden";
 const instructor=document.createElement("div");instructor.id="instructorView";instructor.className="page-view hidden";
 const profile=document.createElement("div");profile.id="profileView";profile.className="page-view hidden";
 [[overview,[".platform-hero",".category-strip",".welcome-row",".stats-grid","#continueSection","footer"]],[dashboard,["#studentDashboard"]],[catalogue,["#coursesSection"]],[instructor,["#instructorDashboard"]]].forEach(([target,selectors])=>selectors.forEach(sel=>{const el=$(sel);if(el)target.appendChild(el);}));
 content.prepend(overview,dashboard,catalogue,instructor,profile);
}
function showPage(view){
 if(view==="profile"&&!account){showAuth();return;}
 if(view==="instructor"&&!["instructor","admin"].includes(account?.role)){showAuth();return;}
 if(view==="admin"){showAdmin();return;}
 if(view==="profile")renderProfileSettings();
 activeView=view;
 const map={overview:"overviewView",dashboard:"dashboardView",courses:"catalogueView",saved:"catalogueView",instructor:"instructorView",profile:"profileView"};
 const activeId=map[view];
 ["overviewView","dashboardView","catalogueView","instructorView","profileView"].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.toggle("hidden",id!==activeId);});
 document.querySelectorAll(".side-nav .nav-item").forEach(item=>item.classList.toggle("active",item.dataset.view===view));
 const labels={overview:"Overview",courses:"Explore courses",saved:"My learning",dashboard:"Student dashboard",instructor:"Instructor studio",profile:"Profile settings"};
 $("#crumb").textContent=labels[view]||"Overview";
 if(view==="courses"||view==="saved"){ $("#courseHeading").textContent=view==="saved"?"Your saved courses":"Explore learning paths"; loadMarketplace(1); }
 if(view==="dashboard")renderStudentDashboard();
 if(view==="instructor")loadInstructorStudio();
 window.scrollTo({top:0,behavior:"smooth"});
}
mountLearningViews();
document.querySelector(".side-nav").addEventListener("click",event=>{const button=event.target.closest(".nav-item");if(button)showPage(button.dataset.view);});

$("#courseGrid").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b)openCourse(b.dataset.open)});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#today").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short"}).format(new Date());
render();

// Full-stack LearnIQ integration. The dashboard remains browseable without an account;
// signing in enables cloud-saved enrolments, lesson progress and admin tools.
const API = "/api";
let account = null;
let cloudEnrollments = [];
let selectedCloudCourse = null;

const getToken = () => window.__learniqAuthenticated ? "cookie-session" : null;
async function ensureCsrf(){let t=document.cookie.split("; ").find(x=>x.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");if(!t){await fetch(API+"/auth/csrf",{credentials:"same-origin"});t=document.cookie.split("; ").find(x=>x.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");}return decodeURIComponent(t||"");}
let displayedRewardPoints=0;
function rewardRank(p){return p>=2000?"Grandmaster":p>=1000?"Master":p>=500?"Expert":p>=200?"Achiever":p>=50?"Rising Star":"Beginner";}
function paintRewards(p,animate=false){
 p=Math.max(0,Number(p)||0);const old=displayedRewardPoints;displayedRewardPoints=p;
 ["#rewardStrip","#learningRewardStrip"].forEach(selector=>{const strip=$(selector);if(!strip)return;
 const bar=strip.querySelector("#rewardProgress,.reward-progress-fill"),label=strip.querySelector("#rewardPoints,.reward-points-label"),rank=strip.querySelector("#rewardRank,.reward-rank-label");
 if(bar)bar.style.width=(p%500/5)+"%";if(label)label.textContent=p.toLocaleString()+" XP";if(rank)rank.textContent=rewardRank(p);
 if(animate&&p>old){const spark=document.createElement("span");spark.className="reward-fly-spark";spark.textContent="✦";strip.appendChild(spark);setTimeout(()=>spark.remove(),1300);strip.classList.add("reward-pulse");setTimeout(()=>strip.classList.remove("reward-pulse"),900);}
 });
}
async function syncRewards(animate=false){if(!getToken())return;try{const {user}=await api("/auth/me");account={...account,...user};paintRewards(user.rewardPoints,animate);const name=$("#sidebarAccountName");if(name)name.textContent=user.name;const role=$("#sidebarAccountRole");if(role)role.textContent=rewardRank(user.rewardPoints)+" · "+(user.rewardPoints||0)+" XP";paintAccountAvatars();}catch(_){}}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const method=String(options.method||"GET").toUpperCase();if(!["GET","HEAD","OPTIONS"].includes(method))headers["X-CSRF-Token"]=await ensureCsrf();
  const response = await fetch(API+path,{...options,headers,credentials:"same-origin"});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
function toCourseCard(course,index){
 const tones=["peach","violet","blue","mint","yellow","pink"];
 return {id:course._id,title:course.title,category:course.category,level:course.level,imageUrl:course.imageUrl||"",tags:course.tags||[],lessons:course.lessons?.length||0,time:course.duration||"Self paced",icon:course.icon||"✦",tone:tones[index%tones.length],description:course.description,lesson:course.lessons?.[0]?.title||"Course introduction",cloudLessons:course.lessons||[],rating:course.rating||{average:0,count:0},instructor:course.instructor||null,enrollmentCount:course.enrollmentCount||0};
}
async function loadWishlist(){
 if(!getToken()){window.__learniqWishlist=[];return;}
 try{const data=await api("/wishlist");window.__learniqWishlist=data.items.map(course=>String(course._id));}
 catch(error){window.__learniqWishlist=[];}
}
async function showCourseDetails(courseId){
 const modal=$("#courseDetailsModal"),area=$("#courseDetailsContent");
 modal.classList.remove("hidden");area.innerHTML='<div class="dashboard-loading">Loading course details and learner reviews…</div>';
 try{
  const [{course},{reviews}]=await Promise.all([api("/courses/"+courseId),api("/reviews/course/"+courseId)]);
  const enrolled=(cloudEnrollments||[]).some(item=>String(item.course?._id||item.course)===String(courseId));
  const rating=course.rating||{average:0,count:0};
  const outcomes=(course.outcomes||[]).length?course.outcomes.map(x=>'<li>'+escapeHtml(x)+'</li>').join(""):'<li>Course outcomes will be provided by the instructor.</li>';
  const prerequisites=(course.prerequisites||[]).length?course.prerequisites.map(x=>'<li>'+escapeHtml(x)+'</li>').join(""):'<li>No prerequisites listed.</li>';
  const reviewHtml=reviews.length?reviews.map(r=>'<article class="market-review"><div class="market-review-top"><b>'+escapeHtml(r.user.name)+'</b><span>'+("★".repeat(r.rating))+("☆".repeat(5-r.rating))+'</span></div>'+(r.title?'<strong>'+escapeHtml(r.title)+'</strong>':"")+'<p>'+escapeHtml(r.comment||"No written comment.")+'</p><small>'+new Date(r.createdAt).toLocaleDateString("en-IN")+'</small></article>').join(""):'<div class="dashboard-empty">No learner reviews yet. Be the first to share feedback after enrolling.</div>';
  area.innerHTML='<div class="eyebrow">COURSE OVERVIEW</div><div class="details-heading"><div><span class="course-category">'+escapeHtml(String(course.category).toUpperCase())+' · '+escapeHtml(course.level)+'</span><h2>'+escapeHtml(course.title)+'</h2><p>'+escapeHtml(course.description)+'</p><div class="details-rating"><b>'+(rating.count?rating.average.toFixed(1)+" ★":"Not rated yet")+'</b><span>'+rating.count+' reviews · '+(course.enrollmentCount||0)+' learners</span></div>'+(course.instructor?.id?'<button class="market-instructor market-instructor-link" data-instructor-profile="'+course.instructor.id+'">Instructor: '+escapeHtml(course.instructor.name)+' · View profile</button>':'<div class="market-instructor">Instructor: LearnIQ team</div>')+'</div><div class="details-icon">'+escapeHtml(course.icon||"✦")+'</div></div><div class="details-facts"><span>◷ '+escapeHtml(course.duration||"Self paced")+'</span><span>▤ '+course.lessons.length+' lessons</span><span>◎ '+escapeHtml(course.language||"English")+'</span></div><div class="details-columns"><section><h3>What you will learn</h3><ul>'+outcomes+'</ul><h3>Prerequisites</h3><ul>'+prerequisites+'</ul></section><section><h3>Course content</h3><ol class="details-lessons">'+course.lessons.map(lesson=>'<li><b>'+escapeHtml(lesson.title)+'</b><small>'+Number(lesson.estimatedMinutes||10)+' min · '+escapeHtml(lesson.contentType||"article")+'</small></li>').join("")+'</ol></section></div><div class="details-actions"><button class="primary-btn" id="detailsStartCourse">Start learning →</button><button class="auth-switch" id="detailsSaveCourse">♡ Save course</button></div><section class="details-reviews"><div class="section-heading"><div><h3>Learner reviews</h3><p>'+rating.count+' verified course review(s)</p></div></div>'+reviewHtml+(enrolled?'<form id="courseReviewForm" data-course-id="'+courseId+'" class="review-form"><h3>Share your experience</h3><label>Your rating<select name="rating" required><option value="">Choose stars</option><option value="5">5 – Excellent</option><option value="4">4 – Very good</option><option value="3">3 – Good</option><option value="2">2 – Fair</option><option value="1">1 – Poor</option></select></label><label>Review title<input name="title" maxlength="100" placeholder="Summarise your experience"></label><label>Your feedback<textarea name="comment" maxlength="1500" placeholder="What did you learn? What could be improved?"></textarea></label><button class="primary-btn" type="submit">Submit review →</button><small>You can update your review later by submitting again.</small></form>':'<div class="review-gate">Enroll in this course before submitting a review.</div>')+'</section>';
  $("#detailsStartCourse").addEventListener("click",()=>{modal.classList.add("hidden");openCourse(courseId);});
  $("#detailsSaveCourse").addEventListener("click",async()=>{if(!getToken()){showAuth();toast("Sign in to save courses to your wishlist.");return;}try{await api("/wishlist/"+courseId,{method:"POST",body:"{}"});await loadWishlist();render();toast("Course saved to your wishlist.");}catch(error){toast(error.message);}});
  const form=$("#courseReviewForm");if(form)form.addEventListener("submit",async event=>{event.preventDefault();const values=Object.fromEntries(new FormData(form).entries());try{await api("/reviews/course/"+courseId,{method:"POST",body:JSON.stringify(values)});toast("Your review has been saved.");await loadMarketplace();await showCourseDetails(courseId);}catch(error){toast(error.message);}});
 }catch(error){area.innerHTML='<div class="dashboard-empty">'+escapeHtml(error.message)+'</div>';}
}
async function showInstructorProfile(instructorId){
 const modal=$("#courseDetailsModal"),area=$("#courseDetailsContent");modal.classList.remove("hidden");area.innerHTML='<div class="dashboard-loading">Loading instructor profile…</div>';
 try{
  const {instructor,courses:created}=await api("/instructors/"+instructorId);
  const avatar= /^https?:\/\//i.test(instructor.avatarUrl||"")?'<img class="instructor-avatar" src="'+escapeHtml(instructor.avatarUrl)+'" alt="">':'<div class="instructor-avatar-placeholder">✦</div>';
  area.innerHTML='<div class="eyebrow">MEET YOUR INSTRUCTOR</div><div class="public-instructor-heading">'+avatar+'<div><h2>'+escapeHtml(instructor.name)+'</h2><p>'+escapeHtml(instructor.headline||"LearnIQ Instructor")+'</p></div></div><p class="public-instructor-bio">'+escapeHtml(instructor.bio||"This instructor has not added a biography yet.")+'</p><div class="instructor-expertise">'+(instructor.expertise||[]).map(item=>'<span>'+escapeHtml(item)+'</span>').join("")+'</div><h3 class="dashboard-subtitle">Published courses</h3><div class="profile-course-list">'+(created.length?created.map(course=>'<article><div><b>'+escapeHtml(course.title)+'</b><small>'+escapeHtml(course.category)+' · '+escapeHtml(course.level)+' · '+course.lessonCount+' lessons</small></div><button data-profile-course="'+course._id+'">View course →</button></article>').join(""):'<div class="dashboard-empty">No published courses yet.</div>')+'</div>';
 }catch(error){area.innerHTML='<div class="dashboard-empty">'+escapeHtml(error.message)+'</div>';}
}
async function loadMarketplace(page=1){
 const params=new URLSearchParams({limit:"24",page:String(page),sort:$("#sortFilter")?.value||"newest"});
 const search=$("#searchInput")?.value.trim();if(search)params.set("search",search);
 if(activeCategory!=="All")params.set("category",activeCategory);
 const level=$("#levelFilter")?.value;if(level&&level!=="all")params.set("level",level);
 const rating=$("#ratingFilter")?.value;if(rating&&rating!=="0")params.set("minRating",rating);
 try{
  const result=await api("/courses?"+params.toString());
  courses.splice(0,courses.length,...result.courses.map(toCourseCard));
  marketplacePage=result.pagination?.page||1;marketplacePages=result.pagination?.pages||1;
  const pager=$("#coursePagination");
  pager.innerHTML=marketplacePages>1?'<button data-page="'+Math.max(1,marketplacePage-1)+'" '+(marketplacePage===1?"disabled":"")+' aria-label="Previous page">← Previous</button><span>Page '+marketplacePage+' of '+marketplacePages+'</span><button data-page="'+Math.min(marketplacePages,marketplacePage+1)+'" '+(marketplacePage===marketplacePages?"disabled":"")+' aria-label="Next page">Next →</button>':"";
  render();
 }catch(_){render();/* Keep the local browse catalogue if the API is unavailable. */}
}

async function renderProfileSettings(){
 const host=$("#profileView");
 if(!account){host.innerHTML='<div class="profile-empty"><h2>Your learning profile</h2><p>Sign in to manage your profile and education details.</p><button class="primary-btn" id="profileSignIn">Sign in →</button></div>';$("#profileSignIn").onclick=showAuth;return;}
 host.innerHTML='<div class="profile-page-head"><span class="eyebrow">YOUR LEARNIQ ACCOUNT</span><h1>Profile & settings</h1><p>Keep your personal and education details up to date. Your email address cannot be changed here.</p></div><form id="learnerProfileForm" class="learner-profile-form"><section class="profile-panel"><div class="profile-panel-heading"><span class="profile-avatar profile-avatar-large">'+escapeHtml((account.name||"L").charAt(0).toUpperCase())+'</span><div><h2>Personal information</h2><p>How your learning account identifies you.</p></div></div><div class="profile-fields"><label>Full name<input name="name" required minlength="2" maxlength="60"></label><label>Email address<input name="email" type="email" readonly></label><label>Phone number<input name="phone" type="tel" maxlength="25" placeholder="Optional"></label><label>Location<input name="location" maxlength="100" placeholder="City, country"></label><label class="profile-wide">Profile photo URL<input name="avatarUrl" type="url" maxlength="1000" placeholder="https://..."></label><label class="profile-wide">About me<textarea name="bio" maxlength="800" placeholder="Tell us a little about yourself"></textarea></label></div></section><section class="profile-panel"><div class="profile-panel-heading"><span class="profile-panel-icon">🎓</span><div><h2>Education details</h2><p>Help us recommend learning paths that match your background.</p></div></div><div class="profile-fields"><label>Education level<select name="educationLevel"><option value="">Select education</option><option>High School</option><option>Diploma</option><option>Bachelor’s degree</option><option>Master’s degree</option><option>Doctorate</option><option>Other</option></select></label><label>Institution / College<input name="institution" maxlength="120" placeholder="College or university"></label><label>Degree / Qualification<input name="degree" maxlength="100" placeholder="e.g. B.Tech"></label><label>Field of study<input name="fieldOfStudy" maxlength="100" placeholder="e.g. Computer Science"></label><label>Graduation year<input name="graduationYear" type="number" min="1950" max="2100" placeholder="e.g. 2028"></label><label>Current skill level<select name="experienceLevel"><option value="">Choose level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label class="profile-wide">Learning goals <small>Separate goals with commas.</small><input name="learningGoals" maxlength="600" placeholder="e.g. Learn Java, Get an internship, Improve communication"></label></div></section><div class="profile-actions"><span id="profileSaveMessage" role="status"></span><button class="primary-btn" type="submit">Save profile changes →</button><button class="profile-signout" type="button" id="profileSignOut">Sign out</button></div></form>';
 const form=$("#learnerProfileForm");
 ["name","email","phone","location","avatarUrl","bio","educationLevel","institution","degree","fieldOfStudy","graduationYear","experienceLevel"].forEach(key=>{if(form.elements[key])form.elements[key].value=account[key]??"";});
 form.elements.learningGoals.value=(account.learningGoals||[]).join(", ");
 form.addEventListener("submit",async event=>{event.preventDefault();const data=Object.fromEntries(new FormData(form).entries());data.learningGoals=data.learningGoals.split(",").map(x=>x.trim()).filter(Boolean);data.graduationYear=data.graduationYear?Number(data.graduationYear):null;delete data.email;const save=form.querySelector('[type="submit"]');save.disabled=true;try{const result=await api("/auth/profile",{method:"PATCH",body:JSON.stringify(data)});account={...account,...result.user};$("#profileSaveMessage").textContent="Profile saved successfully.";paintAccountAvatars();toast("Profile updated.");}catch(error){$("#profileSaveMessage").textContent=error.message;}finally{save.disabled=false;}});
 $("#profileSignOut").addEventListener("click",signOut);
}
function paintAccountAvatars(){
 const initial=(account?.name||"G").trim().charAt(0).toUpperCase()||"G";
 const photo=(account?.avatarUrl||"").startsWith("http")?account.avatarUrl:"";
 ["#profileAvatar","#drawerAvatar","#sidebarAvatar"].forEach(selector=>{const el=$(selector);if(!el)return;el.innerHTML=photo?'<img src="'+escapeHtml(photo)+'" alt="Profile photo">':escapeHtml(initial);});
 const name=$("#drawerName");if(name)name.textContent=account?.name||"Guest learner";
 const email=$("#drawerEmail");if(email)email.textContent=account?.email||"Sign in to sync your learning";
 const heading=$("#profileDrawer .profile-drawer-head h2");if(heading)heading.textContent=account?.name?("Hello, "+account.name.split(" ")[0]):"Welcome";
 const signIn=$("#drawerSignIn");if(signIn)signIn.classList.toggle("hidden",!!account);
}
function setProfileDrawer(open){const drawer=$("#profileDrawer"),backdrop=$("#profileDrawerBackdrop");if(!drawer||!backdrop)return;drawer.classList.toggle("is-open",open);backdrop.classList.toggle("hidden",!open);drawer.setAttribute("aria-hidden",String(!open));$("#profileButton")?.setAttribute("aria-expanded",String(open));if(!open)$("#drawerSettings")?.classList.add("hidden");}
function applyTheme(theme){const dark=theme==="dark";document.body.classList.toggle("dark-mode",dark);localStorage.setItem("learniq-theme",dark?"dark":"light");document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("active",b.dataset.themeChoice===(dark?"dark":"light")));}
function addAccountUI() {
  $("#profileButton").addEventListener("click",()=>setProfileDrawer(true));
  $("#profileDrawerClose").addEventListener("click",()=>setProfileDrawer(false));
  $("#profileDrawerBackdrop").addEventListener("click",()=>setProfileDrawer(false));
  $("#drawerSignIn").addEventListener("click",()=>{setProfileDrawer(false);showAuth();});
  $("#drawerSignOut").addEventListener("click",()=>{setProfileDrawer(false);signOut();});
  $("#drawerManageProfile").addEventListener("click",()=>{setProfileDrawer(false);if(!account){showAuth();return;}showPage("profile");});
  document.querySelectorAll("[data-drawer-action]").forEach(button=>button.addEventListener("click",()=>{const action=button.dataset.drawerAction;if(action==="profile"){setProfileDrawer(false);if(account)showPage("profile");else showAuth();}else if(action==="settings"){$("#drawerSettings").classList.remove("hidden");}else{setProfileDrawer(false);const launcher=$("#askiqLauncher");if(launcher)launcher.click();}}));
  $("#drawerBack").addEventListener("click",()=>$("#drawerSettings").classList.add("hidden"));
  document.querySelectorAll("[data-theme-choice]").forEach(button=>button.addEventListener("click",()=>applyTheme(button.dataset.themeChoice)));
  applyTheme(localStorage.getItem("learniq-theme")||"dark");paintAccountAvatars();
  const auth = document.createElement("div");
  auth.id = "authLayer"; auth.className = "modal-backdrop hidden";
  auth.innerHTML = '<div class="modal auth-modal auth-modal-premium"><button class="modal-close" id="authClose" aria-label="Close">×</button><div class="auth-brand"><span class="auth-brand-mark">L<span>IQ</span></span><span>Learn<span>IQ</span></span></div><div class="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2 id="authHeading">Welcome back</h2><p id="authHint">Sign in to continue learning and track your progress.</p><form id="authForm"><label id="nameField" class="auth-field hidden">Full name<input name="name" minlength="2" maxlength="60" autocomplete="name" placeholder="Your full name"></label><label class="auth-field">Email address<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label><label class="auth-field">Password<span class="auth-password-wrap"><input id="authPassword" name="password" type="password" required minlength="8" autocomplete="current-password" placeholder="At least 8 characters"><button type="button" class="password-toggle" data-toggle-password="authPassword" aria-label="Show password">Show</button></span></label><label id="confirmPasswordField" class="auth-field hidden">Confirm password<span class="auth-password-wrap"><input id="authConfirmPassword" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" placeholder="Re-enter your password"><button type="button" class="password-toggle" data-toggle-password="authConfirmPassword" aria-label="Show password">Show</button></span></label><div id="passwordStrength" class="password-strength hidden"><div><span id="passwordStrengthBar"></span></div><small id="passwordStrengthText">Password strength</small></div><p id="authError" class="auth-error" role="alert"></p><button class="primary-btn modal-start" type="submit" id="authSubmit">Sign in →</button></form><button class="auth-switch" id="authSwitch">New to LearnIQ? Create an account</button><small class="modal-note">Your password is protected using secure one-way hashing. Never share your password.</small></div>';
  document.body.appendChild(auth);
  $("#authClose").addEventListener("click", () => auth.classList.add("hidden"));
  auth.addEventListener("click", e => { if (e.target === auth) auth.classList.add("hidden"); });
  $("#authSwitch").addEventListener("click", () => setAuthMode(authMode === "login" ? "register" : "login"));
  $("#authForm").addEventListener("submit", submitAuth);
  auth.addEventListener("click", event => {
    const toggle = event.target.closest("[data-toggle-password]");
    if (toggle) { const input = document.getElementById(toggle.dataset.togglePassword); const reveal = input.type === "password"; input.type = reveal ? "text" : "password"; toggle.textContent = reveal ? "Hide" : "Show"; toggle.setAttribute("aria-label", reveal ? "Hide password" : "Show password"); }
  });
  $("#authPassword").addEventListener("input", updatePasswordStrength);
}
function updatePasswordStrength(){
 const value=$("#authPassword").value;let score=0;
 if(value.length>=8)score++;if(/[A-Z]/.test(value))score++;if(/[a-z]/.test(value))score++;if(/\d/.test(value))score++;if(/[^A-Za-z0-9]/.test(value))score++;
 const labels=["Very weak","Weak","Fair","Good","Strong"];const strength=$("#passwordStrength");
 $("#passwordStrengthBar").style.width=(score*20)+"%";$("#passwordStrengthBar").dataset.level=String(score);
 $("#passwordStrengthText").textContent=value?labels[Math.max(0,score-1)]:"Use 8+ characters, mixed case and a number";
}
let authMode = "login";
function setAuthMode(mode) {
  authMode = mode;
  $("#authHeading").textContent = mode === "login" ? "Welcome back" : "Create your account";
  $("#authHint").textContent = mode === "login" ? "Sign in to sync your learning across devices." : "Join LearnIQ and keep your progress with you.";
  $("#nameField").classList.toggle("hidden", mode === "login");
  $("#nameField input").required = mode === "register";
  $("#confirmPasswordField").classList.toggle("hidden", mode === "login");
  $("#authPassword").autocomplete = mode === "login" ? "current-password" : "new-password";
  $("#authConfirmPassword").required = mode === "register";
  $("#passwordStrength").classList.toggle("hidden", mode === "login");
  $("#authForm").reset();
  $("#authSubmit").textContent = mode === "login" ? "Sign in →" : "Create my account →";
  $("#authSwitch").textContent = mode === "login" ? "New to LearnIQ? Create an account" : "Already registered? Sign in";
  $("#authError").textContent = "";
}
function showAuth() { setAuthMode("login"); $("#authLayer").classList.remove("hidden"); }
function showAccountMenu() { showPage("profile"); }

async function submitAuth(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const payload = Object.fromEntries(form.entries());
  if (authMode === "register" && payload.password !== payload.confirmPassword) { $("#authError").textContent = "Your passwords do not match."; return; }
  if (authMode === "register" && !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(payload.password)) { $("#authError").textContent = "Use at least 8 characters with uppercase, lowercase and a number."; return; }
  delete payload.confirmPassword;
  $("#authError").textContent = "";
  $("#authSubmit").disabled = true;
  try {
    const result = await api("/auth/" + authMode, { method: "POST", body: JSON.stringify(payload) });
    window.__learniqAuthenticated = true;
    window.dispatchEvent(new CustomEvent("learniq:auth-changed"));
    account = result.user;
    $("#authLayer").classList.add("hidden");
    await refreshCloudData();
    toast("Welcome, " + account.name + "!");
  } catch (error) { $("#authError").textContent = error.message; }
  finally { $("#authSubmit").disabled = false; }
}
async function signOut() {
  try{const csrf=await ensureCsrf();await fetch(API+"/auth/logout",{method:"POST",headers:{"X-CSRF-Token":csrf},credentials:"same-origin"});}catch(_){}
  window.__learniqAuthenticated=false;window.dispatchEvent(new CustomEvent("learniq:auth-changed"));account = null; cloudEnrollments = []; window.__learniqCloudEnrollments = []; window.__learniqWishlist = [];
  paintAccountAvatars();$("#sidebarAccountName").textContent="Guest learner";$("#sidebarAccountRole").textContent="Learning account";paintRewards(0);
  const adminNav = document.querySelector('[data-view="admin"]'); if (adminNav) adminNav.remove();
  const instructorNav=document.querySelector('[data-view="instructor"]');if(instructorNav)instructorNav.remove();
  state.completed = []; persist(); toast("You have signed out.");
}
async function refreshCloudData() {
  if (!getToken()) return;
  try {
    const [me, courseResult, progress] = await Promise.all([api("/auth/me"), api("/courses?limit=50"), api("/progress/me")]);
    account = me.user; cloudEnrollments = progress.enrollments; window.__learniqCloudEnrollments = cloudEnrollments; await loadWishlist();
    paintAccountAvatars();
    $("#profileAvatar").textContent=(account.name||"L").trim().charAt(0).toUpperCase();
    $("#sidebarAvatar").textContent=(account.name||"L").trim().charAt(0).toUpperCase();$("#sidebarAccountName").textContent=account.name||"Learner";$("#sidebarAccountRole").textContent=account.role==="admin"?"Administrator":account.role==="instructor"?"Instructor":"Student";
    if (courseResult.courses.length) courses.splice(0, courses.length, ...courseResult.courses.map(toCourseCard));
    const done = cloudEnrollments.reduce((sum, item) => sum + item.completedLessons.length, 0);
    $("#completedCount").textContent = String(done).padStart(2, "0");
    render();
    if (["instructor","admin"].includes(account.role) && !document.querySelector('[data-view="instructor"]')) {
      const nav = document.querySelector(".side-nav");
      const studio = document.createElement("button"); studio.className = "nav-item"; studio.dataset.view = "instructor";
      studio.innerHTML = "<span>✎</span> Instructor studio"; nav.appendChild(studio);
    }
    if (account.role === "admin" && !document.querySelector('[data-view="admin"]')) {
      const nav = document.querySelector(".side-nav");
      const admin = document.createElement("button"); admin.className = "nav-item"; admin.dataset.view = "admin";
      admin.innerHTML = "<span>⚙</span> Admin dashboard"; nav.appendChild(admin);
    }
  } catch (error) {
    window.__learniqAuthenticated=false; account = null;
    paintAccountAvatars();$("#sidebarAccountName").textContent="Guest learner";$("#sidebarAccountRole").textContent="Learning account";
    const studioNav=document.querySelector('[data-view="instructor"]');if(studioNav)studioNav.remove();const adminNav=document.querySelector('[data-view="admin"]');if(adminNav)adminNav.remove();
    toast("Session expired. Please sign in again.");
  }
}
async function syncEnrollment(courseId) {
  if (!getToken()) return;
  try { await api("/progress/enroll/" + courseId, { method: "POST", body: "{}" }); }
  catch (error) { toast(error.message); }
}
async function showAdmin() {
  if (!account || account.role !== "admin") return;
  let stats = { students: 0, courses: 0, enrollments: 0 };
  let list = [], users = [];
  try {
    const [s, c, u] = await Promise.all([api("/admin/stats"), api("/courses"), api("/admin/users")]);
    stats = s.stats; list = c.courses; users = u.users;
  } catch (error) { toast(error.message); return; }
  let panel = document.getElementById("adminLayer");
  if (!panel) { panel = document.createElement("div"); panel.id = "adminLayer"; panel.className = "modal-backdrop"; document.body.appendChild(panel); }
  panel.innerHTML = '<div class="modal admin-modal"><button class="modal-close" id="adminClose">×</button><div class="eyebrow">LEARNIQ CONTROL CENTRE</div><h2>Admin dashboard</h2><p>Manage the learning catalogue and monitor platform activity.</p><div class="admin-stats"><div><b>'+stats.students+'</b><small>Students</small></div><div><b>'+stats.courses+'</b><small>Courses</small></div><div><b>'+stats.enrollments+'</b><small>Enrolments</small></div></div><form id="courseForm" class="admin-form"><h3 id="courseFormTitle">Create a course</h3><input name="title" placeholder="Course title" required maxlength="100"><textarea name="description" placeholder="Short course description" required maxlength="1000"></textarea><div class="admin-fields"><select name="category"><option>Programming</option><option>Data</option><option>Career</option><option>Design</option><option>Cloud</option></select><select name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><input name="duration" placeholder="Duration e.g. 3 hours"><input name="lessons" placeholder="Lesson titles, separated by commas"><button class="primary-btn" type="submit">Save course →</button><button type="button" class="auth-switch hidden" id="cancelEdit">Cancel editing</button></form><h3 class="admin-list-title">Course catalogue</h3><div class="admin-course-list">'+list.map(c=>'<div class="admin-course-row"><span>'+escapeHtml(c.title)+'</span><button data-edit="'+c._id+'">Edit</button><button data-delete="'+c._id+'">Delete</button></div>').join("")+'</div><h3 class="admin-list-title">User access</h3><div class="admin-course-list">'+users.map(u=>'<div class="admin-course-row"><span>'+escapeHtml(u.name)+' · '+escapeHtml(u.email)+'<small> '+escapeHtml(u.role)+'</small></span>'+(u.role==="admin"?'<small>Administrator</small>':'<button data-user-role="'+u._id+'" data-role="'+u.role+'">'+(u.role==="instructor"?"Make student":"Make instructor")+'</button>')+'</div>').join("")+'</div></div>';
  panel.classList.remove("hidden");
  $("#adminClose").onclick = () => panel.classList.add("hidden");
  let editingId = null;
  $("#courseForm").onsubmit = async e => {
    e.preventDefault(); const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());
    data.lessons = String(data.lessons || "").split(",").map((title, order) => ({ title: title.trim(), order })).filter(x => x.title);
    try {
      await api("/courses" + (editingId ? "/" + editingId : ""), { method: editingId ? "PATCH" : "POST", body: JSON.stringify(data) });
      toast(editingId ? "Course updated." : "Course created."); await refreshCloudData(); showAdmin();
    } catch (error) { toast(error.message); }
  };
  $("#cancelEdit").onclick = () => { editingId = null; $("#courseForm").reset(); $("#courseFormTitle").textContent = "Create a course"; $("#cancelEdit").classList.add("hidden"); };
  panel.querySelectorAll("[data-user-role]").forEach(btn => btn.onclick = async () => {
    const role = btn.dataset.role === "instructor" ? "student" : "instructor";
    try { await api("/admin/users/" + btn.dataset.userRole + "/role", { method: "PATCH", body: JSON.stringify({ role }) }); toast("User role updated to " + role + "."); showAdmin(); }
    catch (error) { toast(error.message); }
  });
  panel.querySelectorAll("[data-delete]").forEach(btn => btn.onclick = async () => {
    if (!confirm("Delete this course? Existing enrolment records will remain.")) return;
    try { await api("/courses/" + btn.dataset.delete, { method: "DELETE" }); toast("Course deleted."); await refreshCloudData(); showAdmin(); }
    catch (error) { toast(error.message); }
  });
  panel.querySelectorAll("[data-edit]").forEach(btn => btn.onclick = () => {
    const c = list.find(x => x._id === btn.dataset.edit); if (!c) return;
    editingId = c._id; const f = $("#courseForm");
    f.elements.title.value = c.title; f.elements.description.value = c.description;
    f.elements.category.value = c.category; f.elements.level.value = c.level;
    f.elements.duration.value = c.duration || ""; f.elements.lessons.value = c.lessons.map(x => x.title).join(", ");
    $("#courseFormTitle").textContent = "Edit course"; $("#cancelEdit").classList.remove("hidden");
    f.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}
async function renderStudentDashboard(){
  const summary=$("#dashboardSummary"), courseList=$("#dashboardCourses"), attemptsList=$("#dashboardAttempts");
  if(!getToken()){
    summary.innerHTML='<div class="dashboard-empty">Sign in to see your personal learning dashboard.</div>';
    courseList.innerHTML='<div class="dashboard-empty">Your enrolled courses will appear here.</div>';
    attemptsList.innerHTML='<div class="dashboard-empty">Your quiz results will appear here.</div>';
    return;
  }
  summary.innerHTML='<div class="dashboard-loading">Loading your learning activity…</div>';
  try{
    const {dashboard}=await api("/progress/dashboard");paintRewards(dashboard.rewardPoints||0);
    const enrolled=dashboard.enrollments||[], attempts=dashboard.recentAttempts||[];
    const completed=enrolled.reduce((n,e)=>n+(e.completedLessons?.length||0),0);
    const finished=enrolled.filter(e=>e.course&&e.course.lessons?.length>0&&e.completedLessons.length>=e.course.lessons.length).length;
    const average=attempts.length?Math.round(attempts.reduce((n,a)=>n+a.score,0)/attempts.length):null;
    summary.innerHTML='<article class="dashboard-metric"><span>Enrolled courses</span><b>'+enrolled.length+'</b><small>Courses in your library</small></article><article class="dashboard-metric"><span>Lessons completed</span><b>'+completed+'</b><small>Saved to your account</small></article><article class="dashboard-metric"><span>Courses completed</span><b>'+finished+'</b><small>Based on published lessons</small></article><article class="dashboard-metric"><span>Quiz average</span><b>'+(average===null?"—":average+"%")+'</b><small>'+attempts.length+' recent attempts shown</small></article>';
    courseList.innerHTML=enrolled.length?enrolled.map(e=>{
      const c=e.course;if(!c)return "";
      const total=c.lessons?.length||0,done=e.completedLessons?.length||0,pct=total?Math.min(100,Math.round(done/total*100)):0;
      return '<article class="dashboard-course"><div class="dashboard-course-icon">'+escapeHtml(c.icon||"✦")+'</div><div class="dashboard-course-main"><b>'+escapeHtml(c.title)+'</b><small>'+done+' of '+total+' lessons completed</small><div class="dashboard-progress"><i style="width:'+pct+'%"></i></div></div><button class="dashboard-continue" data-dashboard-course="'+c._id+'">'+(pct===100?"Review":"Continue")+' →</button></article>';
    }).join(""):'<div class="dashboard-empty">You have not enrolled in a course yet. Explore the catalogue and open a course to add it to your learning list.</div>';
    attemptsList.innerHTML=attempts.length?attempts.map(a=>'<article class="dashboard-attempt"><div><b>'+escapeHtml(a.quiz?.title||"Course assessment")+'</b><small>'+escapeHtml(a.course?.title||"Course")+' · '+new Date(a.submittedAt).toLocaleDateString("en-IN")+'</small></div><strong class="'+(a.passed?"attempt-passed":"attempt-review")+'">'+a.score+'%</strong></article>').join(""):'<div class="dashboard-empty">No quiz attempts yet. Complete a lesson and take a course assessment to see your results here.</div>';
  }catch(error){
    summary.innerHTML='<div class="dashboard-empty">'+escapeHtml(error.message)+'</div>';
    courseList.innerHTML="";attemptsList.innerHTML="";
  }
}
$("#refreshDashboard").addEventListener("click",renderStudentDashboard);
document.querySelector('[data-view="dashboard"]').addEventListener("click",renderStudentDashboard);
$("#dashboardCourses").addEventListener("click",event=>{
  const button=event.target.closest("[data-dashboard-course]");
  if(button)openCourse(button.dataset.dashboardCourse);
});

async function loadInstructorStudio(){
  if(!account||!["instructor","admin"].includes(account.role)){toast("Instructor access is required.");return;}
  $("#studentDashboard").classList.add("hidden");
  $("#instructorDashboard").classList.remove("hidden");
  $("#crumb").textContent="Instructor studio";
  $("#instructorDashboard").scrollIntoView({behavior:"smooth",block:"start"});
  $("#instructorSummary").innerHTML='<div class="dashboard-loading">Loading your teaching workspace…</div>';
  try{
    const [{courses:owned,stats},{profile}]=await Promise.all([api("/instructor/dashboard"),api("/instructor/profile")]);
    const profileForm=$("#instructorProfileForm");profileForm.elements.headline.value=profile.headline||"";profileForm.elements.bio.value=profile.bio||"";profileForm.elements.expertise.value=(profile.expertise||[]).join(", ");profileForm.elements.avatarUrl.value=profile.avatarUrl||"";
    $("#instructorSummary").innerHTML='<div class="dashboard-metric"><span>Your courses</span><b>'+stats.courses+'</b></div><div class="dashboard-metric"><span>Published</span><b>'+stats.published+'</b></div><div class="dashboard-metric"><span>Student enrolments</span><b>'+stats.enrollments+'</b></div>';
    $("#instructorCourses").innerHTML=owned.length?owned.map(c=>'<article class="instructor-course"><div><b>'+escapeHtml(c.title)+'</b><small>'+c.lessons.length+' lessons · '+(c.published?"Published":"Draft")+'</small></div><div class="instructor-course-actions"><button data-instructor-edit="'+c._id+'">Edit</button><button data-instructor-publish="'+c._id+'" data-published="'+c.published+'">'+(c.published?"Unpublish":"Publish")+'</button><button data-instructor-delete="'+c._id+'">Delete</button></div></article>').join(""):'<div class="dashboard-empty">You have not created any courses yet. Use the form to create your first course draft.</div>';
    window.__instructorCourses=owned;
  }catch(error){$("#instructorSummary").innerHTML='<div class="dashboard-empty">'+escapeHtml(error.message)+'</div>';}
}
$("#refreshInstructor").addEventListener("click",loadInstructorStudio);
$("#instructorProfileForm").addEventListener("submit",async event=>{
 event.preventDefault();const fd=new FormData(event.currentTarget);
 const payload={headline:fd.get("headline"),bio:fd.get("bio"),expertise:String(fd.get("expertise")||"").split(",").map(x=>x.trim()).filter(Boolean),avatarUrl:fd.get("avatarUrl")};
 try{await api("/instructor/profile",{method:"PATCH",body:JSON.stringify(payload)});$("#instructorProfileMessage").textContent="Your public profile has been updated.";}
 catch(error){$("#instructorProfileMessage").textContent=error.message;}
});

$("#instructorCourseForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget,fd=new FormData(form),id=fd.get("courseId");
  let lessons;
  try{lessons=JSON.parse(fd.get("lessons"));if(!Array.isArray(lessons)||!lessons.length)throw new Error();}
  catch(_){$("#instructorFormError").textContent="Lessons must be a valid, non-empty JSON array.";return;}
  const payload={title:fd.get("title"),description:fd.get("description"),category:fd.get("category"),level:fd.get("level"),duration:fd.get("duration"),language:fd.get("language"),imageUrl:fd.get("imageUrl"),tags:String(fd.get("tags")||"").split(",").map(x=>x.trim()).filter(Boolean),outcomes:String(fd.get("outcomes")||"").split("\n").map(x=>x.trim()).filter(Boolean),prerequisites:String(fd.get("prerequisites")||"").split("\n").map(x=>x.trim()).filter(Boolean),lessons};
  try{
    await api("/instructor/courses"+(id?"/"+id:""),{method:id?"PATCH":"POST",body:JSON.stringify(payload)});
    form.reset();form.elements.courseId.value="";$("#instructorFormHeading").textContent="Create a course";$("#cancelInstructorEdit").classList.add("hidden");$("#instructorFormError").textContent="";
    toast("Course saved as draft.");await loadInstructorStudio();
  }catch(error){$("#instructorFormError").textContent=error.message;}
});
$("#cancelInstructorEdit").addEventListener("click",()=>{
  $("#instructorCourseForm").reset();$("#instructorCourseForm").elements.courseId.value="";
  $("#instructorFormHeading").textContent="Create a course";$("#cancelInstructorEdit").classList.add("hidden");
});
$("#instructorCourses").addEventListener("click",async event=>{
  const edit=event.target.closest("[data-instructor-edit]"),pub=event.target.closest("[data-instructor-publish]"),del=event.target.closest("[data-instructor-delete]");
  if(edit){
    const course=(window.__instructorCourses||[]).find(x=>x._id===edit.dataset.instructorEdit);if(!course)return;
    const form=$("#instructorCourseForm");form.elements.courseId.value=course._id;form.elements.title.value=course.title;form.elements.description.value=course.description;
    form.elements.category.value=course.category;form.elements.level.value=course.level;form.elements.duration.value=course.duration||"";form.elements.language.value=course.language||"English";form.elements.imageUrl.value=course.imageUrl||"";form.elements.tags.value=(course.tags||[]).join(", ");form.elements.outcomes.value=(course.outcomes||[]).join("\n");form.elements.prerequisites.value=(course.prerequisites||[]).join("\n");
    form.elements.lessons.value=JSON.stringify(course.lessons,null,2);$("#instructorFormHeading").textContent="Edit course";
    $("#cancelInstructorEdit").classList.remove("hidden");form.scrollIntoView({behavior:"smooth",block:"center"});
  }
  if(pub){
    try{await api("/instructor/courses/"+pub.dataset.instructorPublish,{method:"PATCH",body:JSON.stringify({published:pub.dataset.published!=="true"})});toast("Course publication status updated.");await loadInstructorStudio();}
    catch(error){toast(error.message);}
  }
  if(del&&confirm("Delete this course from the catalogue?")){
    try{await api("/instructor/courses/"+del.dataset.instructorDelete,{method:"DELETE"});toast("Course deleted.");await loadInstructorStudio();}
    catch(error){toast(error.message);}
  }
});
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }
addAccountUI();
$("#detailsClose").addEventListener("click",()=>$("#courseDetailsModal").classList.add("hidden"));
$("#courseDetailsModal").addEventListener("click",event=>{if(event.target.id==="courseDetailsModal")$("#courseDetailsModal").classList.add("hidden");});
$("#courseDetailsContent").addEventListener("click",event=>{const button=event.target.closest("[data-instructor-profile]");if(button)showInstructorProfile(button.dataset.instructorProfile);const course=event.target.closest("[data-profile-course]");if(course)showCourseDetails(course.dataset.profileCourse);});
$("#courseGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-open]");
  if (button) syncEnrollment(button.dataset.open);
});

const originalOpenCourse = openCourse;
openCourse = function(id) { selectedCloudCourse = id; originalOpenCourse(id); };
const originalSignOutButton = $("#accountButton");
addEventListener("storage", event => { if (event.key === "learniq-auth-changed") location.reload(); });
(async () => {
  await loadMarketplace();
  try{await api("/auth/me");window.__learniqAuthenticated=true;await refreshCloudData();await loadWishlist();render();}catch(_){window.__learniqAuthenticated=false;}
})();

// Homepage discovery controls: route visitors into the real catalogue and account flow.
const heroExplore = document.getElementById("heroExplore");
if (heroExplore) heroExplore.addEventListener("click", () => { showPage("courses"); document.getElementById("searchInput").focus({ preventScroll: true }); });
const heroCreateAccount = document.getElementById("heroCreateAccount");
if (heroCreateAccount) heroCreateAccount.addEventListener("click", () => {
  if (!account) { setAuthMode("register"); document.getElementById("authLayer").classList.remove("hidden"); }
  else toast("You are already signed in.");
});
document.querySelectorAll("[data-hero-category]").forEach(button => button.addEventListener("click", () => {
  const category = button.dataset.heroCategory;
  const supported = ["Programming", "Data", "Career", "Design", "Cloud"].includes(category);
  activeCategory = supported ? category : "All";
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("selected", chip.dataset.category === activeCategory));
  document.getElementById("searchInput").value = "";
  showPage("courses");
  document.getElementById("courseHeading").textContent = "Explore " + category + " learning";
  loadMarketplace(1);
}));


// Keep the mobile navigation usable after selecting a destination or tapping outside it.
(function setupMobileNavigation(){
  const sidebar=document.getElementById("sidebar");
  const menu=document.getElementById("menuBtn");
  if(!sidebar||!menu)return;
  document.addEventListener("click",event=>{
    if(window.matchMedia("(max-width: 760px)").matches &&
       sidebar.classList.contains("open") &&
       !sidebar.contains(event.target) &&
       !menu.contains(event.target)){
      sidebar.classList.remove("open");
    }
  });
  sidebar.addEventListener("click",event=>{
    if(event.target.closest(".nav-item") && window.matchMedia("(max-width: 760px)").matches){
      sidebar.classList.remove("open");
    }
  });
  menu.setAttribute("aria-expanded","false");
  menu.addEventListener("click",()=>{
    menu.setAttribute("aria-expanded",String(sidebar.classList.contains("open")));
  });
  sidebar.addEventListener("transitionend",()=>{
    menu.setAttribute("aria-expanded",String(sidebar.classList.contains("open")));
  });
})();


// Glass navigation: the highlight glides between destinations and the dock can be dragged horizontally.
(function setupGlassNavigation(){
  const nav=document.querySelector(".side-nav");
  if(!nav)return;
  let activePointer=null,startX=0,lastX=0,moved=false;
  const items=()=>Array.from(nav.querySelectorAll(".nav-item"));
  function moveGlass(item){
    if(!item)return;
    const navRect=nav.getBoundingClientRect(),itemRect=item.getBoundingClientRect();
    nav.style.setProperty("--glass-x",(itemRect.left-navRect.left+nav.scrollLeft)+"px");
    nav.style.setProperty("--glass-width",itemRect.width+"px");
  }
  function syncGlass(){moveGlass(nav.querySelector(".nav-item.active")||items()[0]);}
  nav.addEventListener("pointerdown",event=>{
    if(event.pointerType==="mouse"&&event.button!==0)return;
    activePointer=event.pointerId;startX=lastX=event.clientX;moved=false;
    nav.classList.add("is-dragging");
    const item=event.target.closest(".nav-item");if(item)moveGlass(item);
  });
  nav.addEventListener("pointermove",event=>{
    if(activePointer!==event.pointerId)return;
    const delta=event.clientX-lastX;
    if(Math.abs(event.clientX-startX)>5)moved=true;
    if(moved){nav.scrollLeft-=delta;const under=document.elementFromPoint(event.clientX,event.clientY)?.closest(".nav-item");if(under&&nav.contains(under))moveGlass(under);}
    lastX=event.clientX;
  });
  function endDrag(event){
    if(activePointer!==event.pointerId)return;
    activePointer=null;nav.classList.remove("is-dragging");
    if(moved){nav.dataset.dragged="true";setTimeout(()=>delete nav.dataset.dragged,80);}
    syncGlass();
  }
  nav.addEventListener("pointerup",endDrag);
  nav.addEventListener("pointercancel",endDrag);
  nav.addEventListener("click",event=>{
    if(nav.dataset.dragged==="true"){event.preventDefault();event.stopImmediatePropagation();return;}
    const item=event.target.closest(".nav-item");if(item)requestAnimationFrame(()=>moveGlass(item));
  },true);
  nav.addEventListener("pointerover",event=>{const item=event.target.closest(".nav-item");if(item&&!activePointer)moveGlass(item);});
  nav.addEventListener("pointerleave",()=>{if(!activePointer)syncGlass();});
  nav.addEventListener("focusin",event=>{const item=event.target.closest(".nav-item");if(item)moveGlass(item);});
  window.addEventListener("resize",syncGlass);
  if("ResizeObserver"in window)new ResizeObserver(syncGlass).observe(nav);
  requestAnimationFrame(syncGlass);
})();
