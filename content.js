// Scam Shield - checks each page and shows a big, clear warning when it looks like a scam.
(() => {
  "use strict";
  if (window.__scamShield) return;
  window.__scamShield = true;

  const DEFAULTS = { enabled: true, trusted: [], proPaid: false, strict: false, pin: "", contactName: "", contactPhone: "" };
  let shown = null; // "high" | "medium" once a warning is on screen

  const get = () => new Promise(r => chrome.storage.local.get(DEFAULTS, r));
  const send = msg => { try { chrome.runtime.sendMessage(msg).catch(() => {}); } catch (e) { /* reloaded */ } };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const CSS = `
    :host { all: initial; }
    .wrap { position: fixed; inset: 0; z-index: 2147483647; background: rgba(120, 8, 12, .96);
      display: flex; align-items: center; justify-content: center; font: 18px/1.45 "Segoe UI", system-ui, Arial, sans-serif; color: #fff; }
    .box { width: min(640px, 92vw); max-height: 92vh; overflow: auto; background: #fff; color: #1b1b1f; border-radius: 18px;
      padding: 28px 30px; box-shadow: 0 20px 60px rgba(0,0,0,.5); }
    .title { font-size: 34px; font-weight: 800; color: #c8161d; margin: 0 0 6px; }
    .sub { font-size: 19px; margin: 0 0 14px; }
    ul { margin: 0 0 14px; padding-left: 22px; }
    li { margin: 6px 0; }
    .todo { background: #fff4f4; border: 2px solid #f3c2c4; border-radius: 12px; padding: 12px 16px; margin-bottom: 14px; }
    .todo b { display: block; margin-bottom: 4px; }
    .call { background: #eaf6ee; border: 2px solid #9fd6b0; border-radius: 12px; padding: 12px 16px; margin-bottom: 14px; font-size: 20px; }
    .call b { font-size: 24px; }
    button { font: inherit; cursor: pointer; border: 0; border-radius: 12px; }
    .leave { display: block; width: 100%; background: #c8161d; color: #fff; font-size: 22px; font-weight: 800; padding: 16px; }
    .leave:hover { background: #a91016; }
    .stay { display: block; margin: 14px auto 0; background: none; color: #6b6b76; font-size: 14px; text-decoration: underline; }
    .pin { display: flex; gap: 8px; margin-top: 10px; justify-content: center; }
    .pin input { font: inherit; font-size: 18px; width: 140px; padding: 8px 10px; border: 2px solid #ccc; border-radius: 10px; text-align: center; }
    .pin button { background: #1b1b1f; color: #fff; padding: 8px 14px; font-size: 16px; }
    .err { color: #c8161d; text-align: center; font-size: 14px; margin-top: 6px; min-height: 18px; }
    .brand { text-align: center; color: #9a9aa8; font-size: 12px; margin-top: 12px; }
    .bar { position: fixed; top: 0; left: 0; right: 0; z-index: 2147483647; background: #fff3cd; color: #3d2c00;
      border-bottom: 3px solid #f0b400; display: flex; align-items: center; gap: 12px; padding: 10px 16px;
      font: 16px/1.4 "Segoe UI", system-ui, Arial, sans-serif; box-shadow: 0 4px 14px rgba(0,0,0,.2); }
    .bar .msg { flex: 1; }
    .bar button { padding: 8px 14px; font-size: 15px; font-weight: 700; }
    .bar .go { background: #c8161d; color: #fff; }
    .bar .ok { background: #e9e2c8; color: #3d2c00; }
  `;

  function mount() {
    const host = document.createElement("scam-shield-warning");
    const root = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = CSS;
    root.appendChild(style);
    document.documentElement.appendChild(host);
    return { host, root };
  }

  function leavePage() {
    send({ type: "closeTab" });
    setTimeout(() => { location.replace("about:blank"); }, 400); // if the tab could not be closed
  }

  // Trusting a site needs the family PIN when Family Lock is on (Pro).
  function trustButton(root, s, onTrusted) {
    const box = el("div");
    const stay = el("button", "stay", "I know this site. It's safe.");
    box.appendChild(stay);
    stay.addEventListener("click", () => {
      if (!(s.proPaid && s.pin)) { onTrusted(); return; }
      stay.hidden = true;
      const row = el("div", "pin");
      const inp = el("input"); inp.type = "password"; inp.inputMode = "numeric"; inp.placeholder = "Family PIN";
      const ok = el("button", "", "OK");
      const err = el("div", "err");
      const tryPin = () => { if (inp.value === s.pin) onTrusted(); else { err.textContent = "Wrong PIN. Ask your family helper."; inp.value = ""; } };
      ok.addEventListener("click", tryPin);
      inp.addEventListener("keydown", e => { if (e.key === "Enter") tryPin(); });
      row.append(inp, ok);
      box.append(row, err);
      inp.focus();
    });
    return box;
  }

  function showBig(result, s) {
    const { host, root } = mount();
    const wrap = el("div", "wrap");
    const box = el("div", "box");
    box.setAttribute("role", "alertdialog");
    box.appendChild(el("div", "title", "⚠ STOP – this looks like a scam"));
    box.appendChild(el("p", "sub", "Scam Shield found warning signs on this page:"));
    const ul = el("ul");
    result.reasons.forEach(r => ul.appendChild(el("li", "", r)));
    box.appendChild(ul);
    const todo = el("div", "todo");
    todo.appendChild(el("b", "", "What to do:"));
    todo.appendChild(el("div", "", "Don't call any number on this page. Don't type passwords, card numbers or codes. Don't pay anything. Just close this page."));
    box.appendChild(todo);
    if (s.proPaid && s.contactName && s.contactPhone) {
      const call = el("div", "call");
      call.appendChild(el("div", "", "Not sure? Call " + s.contactName + " first:"));
      call.appendChild(el("b", "", s.contactPhone));
      box.appendChild(call);
    }
    const leave = el("button", "leave", "Close this page");
    leave.addEventListener("click", leavePage);
    box.appendChild(leave);
    box.appendChild(trustButton(root, s, () => { addTrusted(result.host); host.remove(); shown = null; }));
    box.appendChild(el("div", "brand", "Scam Shield · checked on this computer, nothing was sent anywhere"));
    wrap.appendChild(box);
    root.appendChild(wrap);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    leave.focus();
  }

  function showBar(result, s) {
    const { host, root } = mount();
    const bar = el("div", "bar");
    bar.appendChild(el("div", "msg", "⚠ Careful: " + result.reasons[0]));
    const go = el("button", "go", "Leave");
    go.addEventListener("click", leavePage);
    const ok = el("button", "ok", "Dismiss");
    ok.addEventListener("click", () => { host.remove(); });
    bar.append(go, ok);
    root.appendChild(bar);
  }

  async function addTrusted(h) {
    const s = await get();
    if (!s.trusted.includes(h)) s.trusted.push(h);
    chrome.storage.local.set({ trusted: s.trusted });
  }

  async function run() {
    if (shown === "high") return;
    const s = await get();
    if (!s.enabled) return;
    const h = location.hostname.toLowerCase().replace(/^www\./, "");
    if (s.trusted.some(t => h === t || h.endsWith("." + t))) return;
    const result = SS.check();
    if (!result.level) return;
    let level = result.level;
    if (level === "medium" && s.proPaid && s.strict) level = "high";
    if (level === shown) return;
    if (shown === "medium" && level === "high") {
      document.querySelectorAll("scam-shield-warning").forEach(n => n.remove());
    }
    shown = level;
    if (level === "high") showBig(result, s); else showBar(result, s);
    send({ type: "warned", level, host: result.host, reasons: result.reasons });
  }

  if (location.protocol !== "http:" && location.protocol !== "https:") return;
  run();
  setTimeout(run, 2500);   // pages that build themselves after loading
  setTimeout(run, 8000);
  document.addEventListener("fullscreenchange", () => { if (document.fullscreenElement) run(); });
})();
