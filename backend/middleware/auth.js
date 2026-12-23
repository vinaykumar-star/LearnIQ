const jwt = require("jsonwebtoken");
const User = require("../models/User");
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Please sign in to continue." });
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: "Account no longer exists." });
    req.user = user;
    next();
  } catch (err) { return res.status(401).json({ message: "Your session is invalid or expired. Please sign in again." }); }
};
exports.adminOnly = (req, res, next) => req.user?.role === "admin" ? next() : res.status(403).json({ message: "Administrator access required." });
