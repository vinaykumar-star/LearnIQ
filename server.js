require("dotenv").config();
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const connectDB = require("./backend/config/db");

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : false, credentials: true }, transports: ["websocket", "polling"] });
require("./backend/realtime/arena")(io);
// Render sits behind one trusted reverse proxy; this lets rate-limit middleware use the client IP safely.
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : false, credentials: true }));
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(require("./backend/middleware/csrf").requireCsrf);
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/auth", require("./backend/routes/auth"));
app.use("/api/courses", require("./backend/routes/courses"));
app.use("/api/reviews", require("./backend/routes/reviews"));
app.use("/api/wishlist", require("./backend/routes/wishlist"));
app.use("/api/progress", require("./backend/routes/progress"));
app.use("/api/quizzes", require("./backend/routes/quizzes"));
app.use("/api/practice", require("./backend/routes/practice"));
app.use("/api/admin", require("./backend/routes/admin"));
app.use("/api/instructor", require("./backend/routes/instructor"));
app.use("/api/instructors", require("./backend/routes/instructors"));
app.use("/api/askiq", require("./backend/routes/askiq"));
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "LearnIQ API", timestamp: new Date().toISOString() }));

const publicDir = path.join(__dirname);
// Never expose server-side source files through the public static directory.
app.use(["/backend", "/node_modules", "/.git", "/.github"], (req, res) => res.sendStatus(404));
app.get(["/server.js", "/package.json", "/package-lock.json", "/render.yaml", "/README.md"], (req, res) => res.sendStatus(404));
app.use(express.static(publicDir, { index: "index.html", dotfiles: "ignore" }));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(publicDir, "index.html"));
});
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Something went wrong." });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  connectDB().then(() => httpServer.listen(PORT, () => console.log("LearnIQ running on port " + PORT)))
    .catch(err => { console.error("Database connection failed:", err.message); process.exit(1); });
}
app.locals.io = io;
module.exports = app;
