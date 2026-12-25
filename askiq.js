(() => {
  const launcher = document.getElementById("askiqLauncher");
  const panel = document.getElementById("askiqPanel");
  const close = document.getElementById("askiqClose");
  const clear = document.getElementById("askiqClear");
  const form = document.getElementById("askiqForm");
  const input = document.getElementById("askiqInput");
  const messages = document.getElementById("askiqMessages");
  const welcome = document.getElementById("askiqWelcome");
  const send = document.getElementById("askiqSend");
  if (!launcher || !panel || !form) return;
  let history = [];
  let busy = false;
  const addMessage = (role, text) => {
    const node = document.createElement("div");
    node.className = "askiq-message " + role;
    node.textContent = text;
    messages.appendChild(node);
    messages.scrollTop = messages.scrollHeight;
    welcome.classList.add("hidden");
    return node;
  };
  const pageContext = () => {
    const practice = window.__askiqCodingContext?.();
    const lesson = document.querySelector("#courseLearningContent .learning-title");
    const course = document.querySelector("#courseDetailsContent h2");
    const crumb = document.getElementById("crumb")?.textContent || "Overview";
    return {
      currentPage: practice && !document.getElementById("codingPracticeView")?.classList.contains("hidden") ? "Coding practice" : crumb,
      coding: practice && !document.getElementById("codingPracticeView")?.classList.contains("hidden") ? practice : null,
      currentLesson: lesson?.textContent || null,
      currentCourse: course?.textContent || null
    };
  };
  const open = () => { panel.classList.remove("hidden"); input.focus(); };
  launcher.addEventListener("click", () => panel.classList.contains("hidden") ? open() : panel.classList.add("hidden"));
  close.addEventListener("click", () => panel.classList.add("hidden"));
  clear.addEventListener("click", () => { history = []; messages.replaceChildren(); welcome.classList.remove("hidden"); });
  document.querySelectorAll("[data-askiq-prompt]").forEach(button => button.addEventListener("click", () => { input.value = button.dataset.askiqPrompt; sendMessage(); }));
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 95) + "px"; });
  input.addEventListener("keydown", event => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } });
  form.addEventListener("submit", event => { event.preventDefault(); sendMessage(); });
  async function getCsrfToken() {
    let token = document.cookie.split("; ").find(item => item.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");
    if (!token) {
      await fetch("/api/auth/csrf", { credentials: "same-origin" });
      token = document.cookie.split("; ").find(item => item.startsWith("learniq_csrf="))?.split("=").slice(1).join("=");
    }
    return decodeURIComponent(token || "");
  }
  async function sendMessage() {
    const message = input.value.trim();
    if (!message || busy) return;
    busy = true; send.disabled = true;
    addMessage("user", message);
    input.value = ""; input.style.height = "auto";
    const typing = document.createElement("div");
    typing.className = "askiq-typing"; typing.textContent = "AskIQ is thinking…";
    messages.appendChild(typing); messages.scrollTop = messages.scrollHeight;
    try {
      const csrfToken = await getCsrfToken();
      if (!csrfToken) throw new Error("Unable to initialize security token. Refresh the page and try again.");
      const response = await fetch("/api/askiq/chat", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
        body: JSON.stringify({ message, history: history.slice(-8), context: pageContext() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "AskIQ could not respond.");
      typing.remove();
      addMessage("assistant", data.answer);
      history.push({ role: "user", text: message }, { role: "assistant", text: data.answer });
      history = history.slice(-10);
    } catch (error) {
      typing.remove();
      addMessage("assistant", error.message || "Something went wrong. Please try again.");
    } finally { busy = false; send.disabled = false; input.focus(); }
  }
})();
