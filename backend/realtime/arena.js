const jwt = require("jsonwebtoken");
const User = require("../models/User");

const BANK = {
  Java: [
    { q:"Which keyword creates a class in Java?",o:["class","define","struct","new"],a:0,e:"The class keyword declares a class. new creates an object from a class." },
    { q:"Which method is the usual entry point of a Java application?",o:["start()","main()","run()","init()"],a:1,e:"public static void main(String[] args) is the standard Java entry point." },
    { q:"Which type stores true or false?",o:["int","String","boolean","char"],a:2,e:"boolean stores one of two values: true or false." },
    { q:"What is the result of 7 % 3 in Java?",o:["1","2","2.33","0"],a:0,e:"% returns the remainder. 7 divided by 3 leaves remainder 1." }
  ],
  Python: [
    { q:"Which symbol starts a comment in Python?",o:["//","#","<!--","**"],a:1,e:"A # starts a single-line comment in Python." },
    { q:"What does len([4, 8, 9]) return?",o:["2","3","4","9"],a:1,e:"len() returns the number of items. There are three items." },
    { q:"Which keyword defines a function?",o:["function","fun","def","lambda"],a:2,e:"def is used to define a named function in Python." },
    { q:"What is the output of 3 ** 2?",o:["6","9","8","5"],a:1,e:"** is the exponent operator: 3 squared is 9." }
  ],
  JavaScript: [
    { q:"Which keyword declares a block-scoped variable that can be reassigned?",o:["let","const","static","varonly"],a:0,e:"let declares a block-scoped variable that can be reassigned." },
    { q:"What does typeof 42 return?",o:['"number"','"int"','"integer"','"float"'],a:0,e:"JavaScript uses the number type for ordinary numeric values." },
    { q:"Which method adds an item to the end of an array?",o:["pop()","push()","shift()","join()"],a:1,e:"push() appends one or more items to the end of an array." },
    { q:"Which value represents an intentional absence of a value?",o:["undefined","null","NaN","false"],a:1,e:"null is commonly used to represent an intentional empty value." }
  ],
  "Web Development": [
    { q:"Which HTML element creates a hyperlink?",o:["<link>","<a>","<href>","<url>"],a:1,e:"The anchor element <a> creates a hyperlink using its href attribute." },
    { q:"Which CSS property changes text colour?",o:["font-style","background","color","text-decoration"],a:2,e:"The color property sets the foreground/text colour." },
    { q:"What does CSS stand for?",o:["Computer Style Sheets","Cascading Style Sheets","Creative Styling Syntax","Colourful Sheet System"],a:1,e:"CSS means Cascading Style Sheets." },
    { q:"Which JavaScript method selects an element by its ID?",o:["getElementById()","queryAll()","selectId()","findByClass()"],a:0,e:"document.getElementById('id') selects the element with that ID." }
  ],
  SQL: [
    { q:"Which SQL command reads data from a table?",o:["GET","OPEN","SELECT","READ"],a:2,e:"SELECT retrieves rows and columns from database tables." },
    { q:"Which clause filters rows?",o:["ORDER BY","WHERE","GROUP BY","FROM"],a:1,e:"WHERE keeps only rows that satisfy a condition." },
    { q:"Which key uniquely identifies each row?",o:["Foreign key","Duplicate key","Primary key","Sort key"],a:2,e:"A primary key uniquely identifies each row in a table." },
    { q:"Which function counts rows?",o:["SUM()","TOTAL()","COUNT()","NUMBER()"],a:2,e:"COUNT(*) returns the number of rows in the selected result." }
  ],
  "Data Structures": [
    { q:"Which data structure follows LIFO?",o:["Queue","Stack","Tree","Graph"],a:1,e:"A stack uses Last In, First Out order." },
    { q:"Which data structure follows FIFO?",o:["Stack","Queue","Heap","Tree"],a:1,e:"A queue uses First In, First Out order." },
    { q:"What is the index of the first element in a Java array?",o:["0","1","-1","Depends on size"],a:0,e:"Java arrays are zero-indexed, so the first element is at index 0." },
    { q:"Which structure stores key-value pairs in Java?",o:["ArrayList","HashMap","Stack","Queue"],a:1,e:"HashMap stores values associated with unique keys." }
  ]
};
const TOPICS = Object.keys(BANK);
const queues = new Map();
const active = new Map();
const userSockets = new Map();
const safeName = value => String(value || "Learner").slice(0, 50);

module.exports = function attachArena(io) {
  io.use(async (socket, next) => {
    try {
      const rawCookie=socket.handshake.headers.cookie||"";
      const sessionCookie=rawCookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("learniq_session="));
      const token=sessionCookie?decodeURIComponent(sessionCookie.slice("learniq_session=".length)):null;
      if (!token || !process.env.JWT_SECRET) return next(new Error("Sign in to enter Code Arena."));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select("name role").lean();
      if (!user) return next(new Error("Your LearnIQ account was not found."));
      socket.data.user = { id: String(user._id), name: safeName(user.name) };
      next();
    } catch (_) { next(new Error("Your session is invalid. Please sign in again.")); }
  });

  function removeFromQueues(socket) {
    for (const [topic, list] of queues) {
      const next = list.filter(entry => entry.socketId !== socket.id);
      if (next.length) queues.set(topic, next); else queues.delete(topic);
    }
  }
  function publicQuestion(question, index, total) {
    return { number: index + 1, total, prompt: question.q, options: question.o };
  }
  function finish(match, reason) {
    if (match.done) return;
    match.done = true;
    clearTimeout(match.timer);
    active.delete(match.players[0].id);
    active.delete(match.players[1].id);
    const [one, two] = match.players;
    const winner = one.score === two.score ? null : one.score > two.score ? one : two;
    Promise.all(match.players.map(async player => { if (player.correctCount > 0) await User.findByIdAndUpdate(player.id, { $inc: { rewardPoints: player.correctCount * 15 } }); })).catch(err => console.error("Arena reward error:", err.message));
    const result = {
      topic: match.topic, reason: reason || "complete",
      players: match.players.map(p => ({ id: p.id, name: p.name, score: p.score, correctCount: p.correctCount || 0, rewardPoints: (p.correctCount || 0) * 15 })),
      winner: winner ? { id: winner.id, name: winner.name } : null,
      isDraw: !winner
    };
    for (const player of match.players) io.to(player.socketId).emit("arena:finished", result);
  }
  function showQuestion(match) {
    if (match.done) return;
    if (match.index >= match.questions.length) return finish(match);
    match.answers.clear();
    const question = match.questions[match.index];
    match.questionStartedAt = Date.now();
    const payload = publicQuestion(question, match.index, match.questions.length);
    for (const player of match.players) io.to(player.socketId).emit("arena:question", { ...payload, duration: 15, scores: match.players.map(p => ({ id:p.id,name:p.name,score:p.score })) });
    match.timer = setTimeout(() => revealQuestion(match), 15000);
  }
  function revealQuestion(match) {
    if (match.done || match.revealing) return;
    match.revealing = true;
    clearTimeout(match.timer);
    const question = match.questions[match.index];
    for (const player of match.players) {
      const selected = match.answers.get(player.id);
      io.to(player.socketId).emit("arena:answer-result", {
        selected: selected ? selected.choice : null,
        correctAnswer: question.a,
        explanation: question.e,
        correct: !!selected && selected.choice === question.a,
        scores: match.players.map(p => ({ id:p.id,name:p.name,score:p.score }))
      });
    }
    match.timer = setTimeout(() => { match.index++; match.revealing = false; showQuestion(match); }, 2800);
  }
  function pair(topic, first, second) {
    const questions = [...BANK[topic]].sort(() => Math.random() - .5);
    const match = { topic, players: [ { ...first, score: 0, correctCount: 0 }, { ...second, score: 0, correctCount: 0 } ], questions, index: 0, answers: new Map(), timer: null, done: false, revealing: false };
    for (const player of match.players) active.set(player.id, match);
    for (const player of match.players) {
      io.to(player.socketId).emit("arena:match-found", {
        topic, selfId: player.id, opponent: match.players.find(p => p.id !== player.id).name,
        totalQuestions: questions.length, secondsPerQuestion: 15
      });
    }
    setTimeout(() => showQuestion(match), 1200);
  }

  io.on("connection", socket => {
    const user = socket.data.user;
    const oldSocket = userSockets.get(user.id);
    if (oldSocket && oldSocket !== socket.id) {
      const old = io.sockets.sockets.get(oldSocket);
      if (old) old.disconnect(true);
    }
    userSockets.set(user.id, socket.id);

    socket.on("arena:queue", ({ topic } = {}) => {
      if (!TOPICS.includes(topic)) return socket.emit("arena:error", { message: "Choose a supported topic." });
      if (active.has(user.id)) return socket.emit("arena:error", { message: "You are already in a match." });
      removeFromQueues(socket);
      const queue = queues.get(topic) || [];
      const opponentIndex = queue.findIndex(entry => entry.userId !== user.id);
      if (opponentIndex >= 0) {
        const [opponent] = queue.splice(opponentIndex, 1);
        if (queue.length) queues.set(topic, queue); else queues.delete(topic);
        pair(topic, opponent, { id:user.id, name:user.name, socketId:socket.id });
      } else {
        queue.push({ userId:user.id, id:user.id, name:user.name, socketId:socket.id });
        queues.set(topic, queue);
        socket.emit("arena:queued", { topic, waiting: queue.length });
      }
    });

    socket.on("arena:leave-queue", () => { removeFromQueues(socket); socket.emit("arena:queue-left"); });
    socket.on("arena:answer", ({ choice } = {}) => {
      const match = active.get(user.id);
      if (!match || match.done || match.revealing || match.answers.has(user.id)) return;
      if (!Number.isInteger(choice) || choice < 0 || choice > 3) return;
      const question = match.questions[match.index];
      if (choice >= question.o.length) return;
      const player = match.players.find(p => p.id === user.id);
      const remaining = Math.max(0, Math.ceil((15000 - (Date.now() - match.questionStartedAt)) / 1000));
      match.answers.set(user.id, { choice });
      if (choice === question.a) { player.score += 100 + remaining * 5; player.correctCount = (player.correctCount || 0) + 1; }
      socket.emit("arena:answer-locked", { choice });
      if (match.answers.size === 2) revealQuestion(match);
    });

    socket.on("disconnect", () => {
      removeFromQueues(socket);
      if (userSockets.get(user.id) === socket.id) userSockets.delete(user.id);
      const match = active.get(user.id);
      if (match && !match.done) {
        const other = match.players.find(p => p.id !== user.id);
        finish(match, "opponent-disconnected");
        if (other) io.to(other.socketId).emit("arena:opponent-left");
      }
    });
  });

  // Question answer keys stay on the server; only prompts and options are sent to clients.
};
