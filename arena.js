(() => {
  const nav=document.querySelector(".side-nav"), content=document.querySelector(".content");
  if(!nav||!content||typeof window.io!=="function")return;
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const item=document.createElement("button");item.className="nav-item";item.dataset.view="arena";item.innerHTML="<span>⚔</span> Code Arena";nav.appendChild(item);
  const page=document.createElement("section");page.id="codeArenaView";page.className="coding-arena-page hidden";
  page.innerHTML=`
    <div class="arena-hero"><div><span class="arena-kicker">LIVE MULTIPLAYER CHALLENGE</span><h1>Code Arena <em>⚡</em></h1><p>Choose a topic, get matched with another learner online, and race to answer coding questions. Learn fast. Compete fairly. Have fun.</p><div class="arena-pills"><span>1 vs 1 battles</span><span>Random live matchmaking</span><span>Speed bonus points</span></div></div><div class="arena-hero-art"><div class="arena-orbit">⚡</div><b>DUEL<br/>MODE</b><small>LEARN · THINK · WIN</small></div></div>
    <div class="arena-content">
      <section class="arena-lobby" id="arenaLobby"><div class="arena-panel-head"><div><span class="arena-kicker">FIND YOUR OPPONENT</span><h2>Choose your challenge</h2><p>You'll be paired with a random online learner choosing the same topic.</p></div><span class="arena-live"><i></i> Live matchmaking</span></div>
        <div class="arena-topic-grid">
          <button class="arena-topic selected" data-topic="Java"><b>☕</b><span>Java</span><small>Core concepts</small></button>
          <button class="arena-topic" data-topic="Python"><b>🐍</b><span>Python</span><small>Syntax & logic</small></button>
          <button class="arena-topic" data-topic="JavaScript"><b>🟨</b><span>JavaScript</span><small>Web programming</small></button>
          <button class="arena-topic" data-topic="Web Development"><b>🌐</b><span>Web Development</span><small>HTML, CSS & JS</small></button>
          <button class="arena-topic" data-topic="SQL"><b>🗄️</b><span>SQL</span><small>Queries & databases</small></button>
          <button class="arena-topic" data-topic="Data Structures"><b>🧩</b><span>Data Structures</span><small>Stacks, queues & more</small></button>
        </div>
        <div class="arena-match-controls"><div><b id="arenaStatusTitle">Ready when you are</b><small id="arenaStatusText">Four questions · 15 seconds each · Earn extra points for quick correct answers.</small></div><button id="arenaFindMatch" class="arena-primary">Find random opponent ↗</button></div>
        <div class="arena-rules"><b>How it works</b><span>1. Pick a topic</span><span>2. Get matched with someone online</span><span>3. Answer the same questions</span><span>4. Highest score wins</span></div>
      </section>

      <section class="runner-promo" id="runnerPromo"><div class="runner-promo-copy"><span class="arena-kicker">NEW · 3D LEARNING ADVENTURE</span><h2>Code Runner <em>🏃‍♂️</em></h2><p>Run through a living 3D city as a coder carrying a laptop. Learn Java, Python, JavaScript or SQL by solving checkpoints, collecting knowledge and avoiding roadblocks.</p><div class="runner-feature-pills"><span>Three.js 3D world</span><span>Learn-by-playing checkpoints</span><span>Keyboard + touch controls</span></div><button class="arena-primary" id="startRunner">Enter the learning run ↗</button></div><div class="runner-promo-art"><div class="runner-city-silhouette">▥ ▦ ▥ ▤ ▥</div><div class="runner-mini-player">🏃🏻‍♂️💻</div><span>LEVEL UP YOUR SKILLS</span></div></section>
      <section class="runner-game hidden" id="runnerGame"><div class="runner-game-head"><div><span class="arena-kicker">3D SKILL RUN</span><h2 id="runnerTopicTitle">Java · Beginner Run</h2><p id="runnerLessonHint">Collect knowledge and answer checkpoints to master the topic.</p></div><div class="runner-hud"><span>⭐ <b id="runnerScore">0</b> XP</span><span>📍 <b id="runnerDistance">0</b> m</span><span>🧠 <b id="runnerLearned">0/5</b></span></div></div><div class="runner-toolbar"><label>Learning topic <select id="runnerTopic"><option>Java</option><option>Python</option><option>JavaScript</option><option>SQL</option></select></label><button id="runnerPause" type="button">Ⅱ Pause</button><button id="runnerExit" type="button">← Back to Arena</button></div><div class="runner-stage"><canvas id="runnerCanvas" aria-label="3D endless runner game scene"></canvas><div class="runner-overlay" id="runnerOverlay"><span>READY, DEVELOPER?</span><h3>Your coding journey starts here.</h3><p>Use ← → to change lanes and ↑ / Space to jump. On mobile, swipe or use the buttons. Answer each learning checkpoint to unlock the next stretch.</p><button id="runnerBegin" type="button">Start running ▶</button></div><div class="runner-question hidden" id="runnerQuestion"><span class="arena-kicker" id="runnerQuestionStep">KNOWLEDGE CHECKPOINT</span><h3 id="runnerQuestionText">Question</h3><div id="runnerAnswers" class="runner-answers"></div><p id="runnerExplanation" aria-live="polite"></p></div><div class="runner-controls"><button type="button" data-runner-move="left" aria-label="Move left">←</button><button type="button" data-runner-move="jump" aria-label="Jump">↑</button><button type="button" data-runner-move="right" aria-label="Move right">→</button></div></div><div class="runner-bottom"><span>Tip: learn the concept in the checkpoint, then choose the correct answer to keep your run going.</span><button id="runnerRestart" type="button">↻ Restart run</button></div></section>
      <section class="arena-match hidden" id="arenaMatch"><div class="arena-match-top"><div><span class="arena-kicker">LIVE DUEL</span><h2 id="arenaMatchTopic">Java Battle</h2></div><span class="arena-round" id="arenaRound">Question 1 / 4</span></div>
        <div class="arena-scoreboard" id="arenaScoreboard"></div>
        <div class="arena-timer"><div><span>TIME LEFT</span><b id="arenaTimer">15</b><small>seconds</small></div><div class="arena-timer-track"><i id="arenaTimerBar"></i></div></div>
        <article class="arena-question-card"><span class="arena-question-label">YOUR CHALLENGE</span><h3 id="arenaQuestion">Waiting for the question…</h3><div class="arena-options" id="arenaOptions"></div><div id="arenaFeedback" class="arena-feedback" aria-live="polite"></div></article>
      </section>
      <section class="arena-result hidden" id="arenaResult"><div class="arena-result-icon">🏆</div><span class="arena-kicker">BATTLE COMPLETE</span><h2 id="arenaResultTitle">Well played!</h2><p id="arenaResultText"></p><div id="arenaFinalScores" class="arena-final-scores"></div><button class="arena-primary" id="arenaPlayAgain">Play another battle ↗</button></section>
    </div>`;
  content.appendChild(page);
  let socket=null,selectedTopic="Java",timerInterval=null,matchActive=false,queued=false,selfId=null;
  const $=id=>document.getElementById(id);
  function showPage(){
    if(!sessionStorage.getItem("learniq-token")){const signIn=$("accountButton")||$("profileButton");signIn?.click();return;}
    document.querySelectorAll(".content .page-view").forEach(v=>v.classList.add("hidden"));
    document.querySelectorAll(".content > section").forEach(v=>{if(v!==page&&!v.classList.contains("page-view"))v.classList.add("hidden");});
    page.classList.remove("hidden");item.classList.add("active");nav.querySelectorAll(".nav-item").forEach(n=>{if(n!==item)n.classList.remove("active");});
    $("crumb").textContent="Code Arena";window.scrollTo({top:0,behavior:"smooth"});
    if(!socket||!socket.connected)connect();
  }
  function resetToLobby(){clearInterval(timerInterval);matchActive=false;queued=false;document.getElementById("runnerGame")?.classList.add("hidden");document.getElementById("runnerPromo")?.classList.remove("hidden");$("arenaMatch").classList.add("hidden");$("arenaResult").classList.add("hidden");$("arenaLobby").classList.remove("hidden");$("arenaFindMatch").disabled=false;$("arenaFindMatch").textContent="Find random opponent ↗";}
  function connect(){
    if(socket){socket.disconnect();socket=null;}
    socket=window.io({auth:{token:sessionStorage.getItem("learniq-token")},transports:["websocket","polling"]});
    socket.on("connect",()=>{$("arenaStatusTitle").textContent="Ready when you are";$("arenaStatusText").textContent="Connected. Choose a topic and find an opponent.";});
    socket.on("connect_error",e=>{$("arenaStatusTitle").textContent="Connection problem";$("arenaStatusText").textContent=e.message||"Could not connect to the arena.";queued=false;$("arenaFindMatch").disabled=false;});
    socket.on("arena:queued",({topic})=>{queued=true;$("arenaStatusTitle").textContent="Searching for an opponent…";$("arenaStatusText").textContent="Waiting for another learner in "+topic+". Keep this page open."; $("arenaFindMatch").disabled=false;$("arenaFindMatch").textContent="Cancel search";});
    socket.on("arena:queue-left",()=>{queued=false;$("arenaStatusTitle").textContent="Search cancelled";$("arenaStatusText").textContent="Choose a topic and try again.";$("arenaFindMatch").textContent="Find random opponent ↗";$("arenaFindMatch").disabled=false;});
    socket.on("arena:match-found",data=>{selfId=data.selfId;queued=false;matchActive=true;$("arenaLobby").classList.add("hidden");$("arenaResult").classList.add("hidden");$("arenaMatch").classList.remove("hidden");$("arenaMatchTopic").textContent=data.topic+" Battle";$("arenaFeedback").textContent="Matched with "+data.opponent+"! Get ready…";});
    socket.on("arena:question",renderQuestion);
    socket.on("arena:answer-locked",({choice})=>{document.querySelectorAll(".arena-option").forEach((b,i)=>{b.disabled=true;if(i===choice)b.classList.add("chosen");});$("arenaFeedback").textContent="Answer locked. Waiting for your opponent…";});
    socket.on("arena:answer-result",showAnswerResult);
    socket.on("arena:finished",showFinished);
    socket.on("arena:opponent-left",()=>{$("arenaFeedback").textContent="Your opponent disconnected. This battle has ended.";});
    socket.on("arena:error",data=>{$("arenaStatusTitle").textContent="Unable to join";$("arenaStatusText").textContent=data.message||"Please try again.";});
  }
  function renderScores(scores){$("arenaScoreboard").innerHTML=(scores||[]).map(p=>'<div class="arena-player"><span class="arena-player-avatar">'+esc(p.name.slice(0,1).toUpperCase())+'</span><div><b>'+esc(p.name)+'</b><small>'+(p.id===selfId?"You":"Rival")+'</small></div><strong>'+p.score+' <small>pts</small></strong></div>').join("");}
  function renderQuestion(data){
    clearInterval(timerInterval);$("arenaRound").textContent="Question "+data.number+" / "+data.total;$("arenaQuestion").textContent=data.prompt;$("arenaFeedback").textContent="Choose the correct answer before time runs out.";renderScores(data.scores);
    $("arenaOptions").innerHTML=data.options.map((option,i)=>'<button class="arena-option" data-choice="'+i+'"><i>'+String.fromCharCode(65+i)+'</i><span>'+esc(option)+'</span></button>').join("");
    $("arenaOptions").querySelectorAll("button").forEach(btn=>btn.addEventListener("click",()=>{if(btn.disabled)return;socket.emit("arena:answer",{choice:Number(btn.dataset.choice)});}));
    let remaining=data.duration;$("arenaTimer").textContent=remaining;$("arenaTimerBar").style.width="100%";
    timerInterval=setInterval(()=>{remaining=Math.max(0,remaining-1);$("arenaTimer").textContent=remaining;$("arenaTimerBar").style.width=(remaining/data.duration*100)+"%";if(!remaining)clearInterval(timerInterval);},1000);
  }
  function showAnswerResult(data){
    clearInterval(timerInterval);document.querySelectorAll(".arena-option").forEach((btn,i)=>{btn.disabled=true;if(i===data.correctAnswer)btn.classList.add("correct");else if(i===data.selected)btn.classList.add("incorrect");});
    $("arenaFeedback").textContent=(data.correct?"Correct! ":"Not quite. ")+(data.explanation||"")+" Next question coming up…";renderScores(data.scores);
  }
  function showFinished(result){
    clearInterval(timerInterval);matchActive=false;$("arenaMatch").classList.add("hidden");$("arenaLobby").classList.add("hidden");$("arenaResult").classList.remove("hidden");
    const me=result.players.find(p=>p.id===selfId)||result.players[0];const rival=result.players.find(p=>p.id!==selfId)||result.players[1];
    const won=result.winner&&result.winner.id===me.id;
    $("arenaResultTitle").textContent=result.isDraw?"It's a draw!":won?"You won the battle!":"Good effort!";
    $("arenaResultText").textContent=result.reason==="opponent-disconnected"?"Your opponent disconnected.":result.isDraw?"You both finished with the same score.":won?"Great work — you topped the scoreboard. Keep practising!":"Your opponent scored higher this time. Review the explanations and challenge again.";
    $("arenaFinalScores").innerHTML=[me,rival].filter(Boolean).map(p=>'<div><b>'+esc(p.name)+'</b><strong>'+p.score+' pts</strong></div>').join("");
  }
  item.addEventListener("click",showPage);
  $("startRunner").addEventListener("click",()=>{ $("runnerPromo").classList.add("hidden");$("arenaLobby").classList.add("hidden");$("arenaMatch").classList.add("hidden");$("arenaResult").classList.add("hidden");$("runnerGame").classList.remove("hidden");window.dispatchEvent(new CustomEvent("learniq:runner-start")); });
  $("runnerExit").addEventListener("click",()=>{ $("runnerGame").classList.add("hidden");$("runnerPromo").classList.remove("hidden");$("arenaLobby").classList.remove("hidden");window.dispatchEvent(new CustomEvent("learniq:runner-stop")); });
  nav.addEventListener("click",e=>{const n=e.target.closest(".nav-item");if(n&&n!==item){page.classList.add("hidden");if(socket&&queued)socket.emit("arena:leave-queue");}});
  document.querySelectorAll(".arena-topic").forEach(btn=>btn.addEventListener("click",()=>{selectedTopic=btn.dataset.topic;document.querySelectorAll(".arena-topic").forEach(x=>x.classList.toggle("selected",x===btn));}));
  $("arenaFindMatch").addEventListener("click",()=>{
    if(!socket||!socket.connected){connect();$("arenaStatusTitle").textContent="Connecting…";return;}
    if(queued){socket.emit("arena:leave-queue");return;}
    if(matchActive)return;
    $("arenaFindMatch").disabled=true;$("arenaStatusTitle").textContent="Joining matchmaking…";$("arenaStatusText").textContent="Looking for another online learner…";socket.emit("arena:queue",{topic:selectedTopic});
  });
  $("arenaPlayAgain").addEventListener("click",resetToLobby);
  window.addEventListener("storage",e=>{if(e.key==="learniq-token"&&socket){socket.disconnect();socket=null;}});
})();