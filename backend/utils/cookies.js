const SESSION_COOKIE="learniq_session";
const CSRF_COOKIE="learniq_csrf";
function base(){return {httpOnly:true,secure:(process.env.NODE_ENV==="production"||!!process.env.RENDER_EXTERNAL_URL),sameSite:"lax",path:"/"}}
function setSessionCookie(res,token){res.cookie(SESSION_COOKIE,token,{...base(),maxAge:7*24*60*60*1000})}
function clearSessionCookie(res){res.clearCookie(SESSION_COOKIE,base())}
module.exports={SESSION_COOKIE,CSRF_COOKIE,setSessionCookie,clearSessionCookie};
