const courses=[
{id:"java",title:"Java Programming Foundations",category:"Programming",level:"Beginner",lessons:8,time:"2.5 hours",icon:"☕",tone:"peach",description:"Learn variables, loops, methods and object-oriented programming.",lesson:"Introduction to Java"},
{id:"web",title:"Web Development Basics",category:"Programming",level:"Beginner",lessons:7,time:"2 hours",icon:"⌘",tone:"violet",description:"Understand HTML, CSS and JavaScript while building for the web.",lesson:"How the web works"},
{id:"sql",title:"SQL & Database Essentials",category:"Data",level:"Beginner",lessons:6,time:"2 hours",icon:"▤",tone:"blue",description:"Query, organise and understand data with practical SQL skills.",lesson:"Your first database query"},
{id:"analytics",title:"Data Analytics Starter",category:"Data",level:"Beginner",lessons:9,time:"3 hours",icon:"▥",tone:"mint",description:"Explore data cleaning, analysis and visual storytelling.",lesson:"Thinking like a data analyst"},
{id:"career",title:"Build Your Career Toolkit",category:"Career",level:"Beginner",lessons:5,time:"90 min",icon:"✦",tone:"yellow",description:"Create a stronger resume, portfolio and interview routine.",lesson:"Your professional introduction"},
{id:"python",title:"Python for Problem Solving",category:"Programming",level:"Intermediate",lessons:8,time:"3 hours",icon:"🐍",tone:"pink",description:"Practise core Python concepts through small coding challenges.",lesson:"Python variables and data types"}
];
const state=JSON.parse(localStorage.getItem("learniq-state")||'{"completed":[],"saved":[]}');
let activeCategory="All",activeCourse="java";
const $=s=>document.querySelector(s);
function persist(){localStorage.setItem("learniq-state",JSON.stringify(state));render()}
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function render(){
$("#exploredCount").textContent=String(courses.length).padStart(2,"0");
$("#completedCount").textContent=String(state.completed.length).padStart(2,"0");
const java=courses.find(c=>c.id==="java"),pct=Math.min(100,Math.round(state.completed.filter(x=>x.startsWith("java-")).length/java.lessons*100));
$("#javaProgressText").textContent=pct+"% completed";$("#javaProgressBar").style.width=pct+"%";
$("#continueBtn").innerHTML=(pct===0?"Start learning":"Continue learning")+' <span>→</span>';
const q=$("#searchInput").value.toLowerCase(),level=$("#levelFilter").value;
const filtered=courses.filter(c=>(activeCategory==="All"||c.category===activeCategory)&&(level==="all"||c.level===level)&&(c.title+" "+c.description+" "+c.category).toLowerCase().includes(q));
$("#courseGrid").innerHTML=filtered.map(c=>'<article class="course-card"><div class="course-top"><div class="course-icon '+c.tone+'">'+c.icon+'</div><button class="bookmark-btn '+(state.saved.includes(c.id)?"saved":"")+'" data-save="'+c.id+'" aria-label="Save '+c.title+'">'+(state.saved.includes(c.id)?"♥":"♡")+'</button></div><div class="course-category">'+c.category.toUpperCase()+'</div><h3>'+c.title+'</h3><p>'+c.description+'</p><div class="course-bottom"><span>'+c.level+' · '+c.lessons+' lessons</span><b>'+c.time+' →</b></div><button class="course-open" data-open="'+c.id+'" style="margin-top:12px;width:100%;border:0;background:#f4f2ff;color:#6e57df;padding:9px;border-radius:7px;font-size:10px;font-weight:700">View learning path ↗</button></article>').join("");
$("#emptyState").classList.toggle("hidden",filtered.length>0);
}
function openCourse(id){activeCourse=id;const c=courses.find(x=>x.id===id);$("#modalTitle").textContent=c.title;$("#modalDescription").textContent=c.description;$("#lessonName").textContent=c.lesson;$("#lessonModal").classList.remove("hidden")}
function closeModal(){$("#lessonModal").classList.add("hidden")}
$("#courseGrid").addEventListener("click",e=>{const save=e.target.closest("[data-save]"),open=e.target.closest("[data-open]");if(save){const id=save.dataset.save;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];persist();toast(state.saved.includes(id)?"Added to My learning":"Removed from My learning")}if(open)openCourse(open.dataset.open)});
$("#searchInput").addEventListener("input",render);$("#levelFilter").addEventListener("change",render);
document.querySelectorAll(".filter-chip").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".filter-chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");activeCategory=b.dataset.category;render()}));
$("#continueBtn").addEventListener("click",()=>openCourse("java"));$("#modalClose").addEventListener("click",closeModal);$("#lessonModal").addEventListener("click",e=>{if(e.target.id==="lessonModal")closeModal()});
$("#completeLesson").addEventListener("click",()=>{const key=activeCourse+"-1";if(!state.completed.includes(key))state.completed.push(key);persist();closeModal();toast("Lesson completed — great work! ✨")});
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{$("#coursesSection").scrollIntoView({behavior:"smooth"});$("#searchInput").focus()}));
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("active"));b.classList.add("active");const view=b.dataset.view;if(view==="saved"){activeCategory="All";$("#searchInput").value="";$("#levelFilter").value="all";$("#courseHeading").textContent="Your saved learning";document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("selected",x.dataset.category==="All"));const old=window.__savedOnly;window.__savedOnly=true;render();$("#courseGrid").querySelectorAll(".course-card").forEach((card,i)=>{if(!state.saved.includes(courses.filter(c=>(courses.indexOf(c)>=0))[i]?.id)){} });$("#courseGrid").innerHTML=courses.filter(c=>state.saved.includes(c.id)).map(c=>'<article class="course-card"><div class="course-icon '+c.tone+'">'+c.icon+'</div><div class="course-category">'+c.category.toUpperCase()+'</div><h3>'+c.title+'</h3><p>'+c.description+'</p><button class="primary-btn" data-open="'+c.id+'">Continue <span>→</span></button></article>').join("");$("#emptyState").classList.toggle("hidden",state.saved.length>0);$("#courseGrid").scrollIntoView({behavior:"smooth"})}else{$("#courseHeading").textContent="Explore learning paths";render();if(view==="courses")$("#coursesSection").scrollIntoView({behavior:"smooth"});else window.scrollTo({top:0,behavior:"smooth"})}$("#crumb").textContent=b.textContent.trim();$("#pageTitle").innerHTML=view==="courses"?'Find your next <em>skill.</em>':'Learn something <em>great</em> today.'}));
$("#courseGrid").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b)openCourse(b.dataset.open)});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#today").textContent=new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short"}).format(new Date());
render();