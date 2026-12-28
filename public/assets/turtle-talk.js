/* Talk with Turtle on /try/ (rebuild, 12-27-2026). The Talk box sits in the page, in the site's own shell.
   Same contract as before: POST /api/turtle/converse with utterance, anonymous_session_id, consent_version,
   and worldspec_version, sent only after the consent box is ticked. */
(function () {
  "use strict";
  var root = document.getElementById("talk");
  if (!root) return;
  var $ = function (q) { return root.querySelector(q); };
  var form = $(".tk-form"), input = $(".tk-in"), send = $(".tk-send"), consent = $(".tk-consent input");
  var convo = $(".tk-convo"), meta = $(".tk-meta"), spec = $(".tk-spec"), specPre = $(".tk-spec pre");
  var talking = false;

  function sessionId() {
    var id = null;
    try { id = localStorage.getItem("turtleblock_session"); } catch (e) {}
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
      try { localStorage.setItem("turtleblock_session", id); } catch (e) {}
    }
    return id;
  }
  function addTurn(who, text) {
    var d = document.createElement("div");
    d.className = "tk-turn " + who;
    d.innerHTML = "<b>" + (who === "learner" ? "You" : "Turtle") + "</b>";
    d.appendChild(document.createTextNode(text));
    convo.appendChild(d);
    d.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function sync() {
    send.disabled = !consent.checked || input.value.trim().length < 3 || talking;
    root.classList.toggle("tk-ready", consent.checked);
  }
  function grow() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 220) + "px"; }

  async function submit() {
    var text = input.value.trim();
    if (!text || !consent.checked || talking) return;
    talking = true; addTurn("learner", text); input.value = ""; grow(); send.textContent = "Sending"; sync();
    try {
      var r = await fetch("/api/turtle/converse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ utterance: text, anonymous_session_id: sessionId(), consent_version: "0.1", worldspec_version: "0.1" })
      });
      var data = await r.json();
      if (!r.ok) throw new Error(data.error || "Request failed");
      addTurn("turtle", data.turtle);
      meta.textContent = "Session " + data.session_id + " · WorldSpec " + data.worldspec_id + " · revision " + String(data.revision).padStart(4, "0");
      specPre.textContent = JSON.stringify(data.worldspec, null, 2); spec.hidden = false;
    } catch (e) {
      addTurn("turtle", "I hit a system error instead of losing the thread: " + e.message);
    } finally {
      talking = false; send.textContent = "Send"; sync();
    }
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
  });
  input.addEventListener("input", function () { grow(); sync(); });
  consent.addEventListener("change", sync);
  sync();
})();
