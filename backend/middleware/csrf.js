const crypto=require("crypto");
const {CSRF_COOKIE}=require("../utils/cookies");
function read(h,n){const x=String(h||"").split(";").map(v=>v.trim()).find(v=>v.startsWith(n+"="));return x?decodeURIComponent(x.slice(n.length+1)):""}
function issue(req,res){let t=read(req.headers.cookie,CSRF_COOKIE);if(!/^[a-f0-9]{64}$/.test(t))t=crypto.randomBytes(32).toString("hex");res.cookie(CSRF_COOKIE,t,{httpOnly:false,secure:(process.env.NODE_ENV==="production"||!!process.env.RENDER_EXTERNAL_URL),sameSite:"lax",path:"/"});return t}
function requireCsrf(req,res,next){if(["GET","HEAD","OPTIONS"].includes(req.method))return next();const session=read(req.headers.cookie,"learniq_session");const auth=["/api/auth/login","/api/auth/register","/api/auth/logout"].includes(req.path);if(!session&&!auth)return next();const a=read(req.headers.cookie,CSRF_COOKIE),b=String(req.get("X-CSRF-Token")||"");const ok=/^[a-f0-9]{64}$/.test(a)&&/^[a-f0-9]{64}$/.test(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));if(!ok)return res.status(403).json({message:"Security token missing or invalid. Refresh the page and try again."});next()}
module.exports={issue,requireCsrf};
