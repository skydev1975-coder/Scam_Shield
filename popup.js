// Scam Shield - toolbar popup.
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const EXTPAY_ID = "scam-shield";   // must match background.js
  const DEFAULTS = { enabled: true, trusted: [], proPaid: false, strict: false, pin: "", contactName: "", contactPhone: "", blocked: 0, history: [] };
  let s = Object.assign({}, DEFAULTS);
  let unlocked = false;

  const locked = () => s.proPaid && s.pin && !unlocked;
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function openUrl(url) { chrome.tabs.create({ url }); window.close(); }

  function render() {
    const lock = locked();
    $("lockBox").hidden = !lock;
    $("enabled").checked = s.enabled;
    $("enabled").disabled = lock;
    $("status").className = "status " + (s.enabled ? "on" : "off");
    $("statusText").textContent = s.enabled ? "🛡 You're protected" : "⚠ Protection is OFF";
    $("countText").textContent = s.blocked ? `Warnings shown so far: ${s.blocked}` : "No scams found yet.";

    const tl = $("trustedList"); tl.textContent = "";
    s.trusted.forEach(h => {
      const row = el("div", "row-item"); row.appendChild(el("span", "", h));
      if (!lock) {
        const rm = el("button", "", "Remove");
        rm.addEventListener("click", () => { s.trusted = s.trusted.filter(x => x !== h); chrome.storage.local.set({ trusted: s.trusted }); render(); });
        row.appendChild(rm);
      }
      tl.appendChild(row);
    });
    $("trustedSec").hidden = s.trusted.length === 0;

    $("proBadge").hidden = !s.proPaid;
    $("proLocked").hidden = s.proPaid;
    $("proOn").hidden = !s.proPaid || lock;
    if (s.proPaid) {
      if (document.activeElement !== $("contactName")) $("contactName").value = s.contactName;
      if (document.activeElement !== $("contactPhone")) $("contactPhone").value = s.contactPhone;
      $("strict").checked = s.strict;
      $("pinMsg").textContent = s.pin ? "Family Lock is ON. To turn it off, leave the box empty and press Set PIN." : "Family Lock is off.";
      const hl = $("history"); hl.textContent = "";
      if (!s.history.length) hl.appendChild(el("div", "hint", "Nothing yet."));
      s.history.slice(0, 15).forEach(h => {
        const row = el("div", "row-item");
        row.appendChild(el("span", "", (h.level === "high" ? "🛑 " : "⚠ ") + h.host));
        row.appendChild(el("small", "", new Date(h.when).toLocaleDateString()));
        row.title = h.why || "";
        hl.appendChild(row);
      });
    }
  }

  async function load() {
    s = await chrome.storage.local.get(DEFAULTS);
    render();
  }
  chrome.storage.onChanged.addListener((ch, area) => { if (area === "local") load(); });

  $("enabled").addEventListener("change", e => { if (locked()) return; chrome.storage.local.set({ enabled: e.target.checked }); });

  const tryUnlock = () => {
    if ($("lockPin").value === s.pin) { unlocked = true; $("lockErr").textContent = ""; render(); }
    else { $("lockErr").textContent = "Wrong PIN."; $("lockPin").value = ""; }
  };
  $("lockOk").addEventListener("click", tryUnlock);
  $("lockPin").addEventListener("keydown", e => { if (e.key === "Enter") tryUnlock(); });

  $("savePin").addEventListener("click", () => {
    const pin = $("newPin").value.trim();
    if (pin && !/^\d{4,12}$/.test(pin)) { $("pinMsg").textContent = "Use 4 to 12 numbers."; return; }
    chrome.storage.local.set({ pin });
    unlocked = true; // the helper who just set it stays unlocked until the popup closes
    $("newPin").value = "";
  });
  $("saveFamily").addEventListener("click", async () => {
    await chrome.storage.local.set({
      contactName: $("contactName").value.trim(),
      contactPhone: $("contactPhone").value.trim(),
      strict: $("strict").checked
    });
    $("saveMsg").textContent = "Saved ✓";
    setTimeout(() => { $("saveMsg").textContent = ""; }, 1500);
  });

  // ---------- Pro (one-time unlock through ExtensionPay) ----------
  // Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
  // Firefox about:debugging "Load Temporary Add-on"). Store installs always report
  // installType "normal", so this never unlocks a published copy.
  const isDevInstall = () => new Promise(res => {
    try { chrome.management.getSelf(i => res(!!i && i.installType === "development")); } catch (e) { res(false); }
  });
  let extpay = null;
  try { extpay = ExtPay(EXTPAY_ID); } catch (e) { /* payments unavailable */ }
  if (extpay) {
    extpay.getUser().then(async user => chrome.storage.local.set({ proPaid: !!user.paid || await isDevInstall() })).catch(() => {});
  }

// Open ExtensionPay. If it can't be reached, say so on the button instead of doing nothing.
async function payAction(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "Opening…";
  try {
    if (!extpay) throw new Error("payments unavailable");
    await fn();
    btn.textContent = label;
  } catch (e) {
    console.error("Pro unlock:", e);
    btn.textContent = "Couldn't open it. Try again later";
    setTimeout(() => { btn.textContent = label; }, 4000);
  } finally { btn.disabled = false; }
}
  $("buyPro").addEventListener("click", e => payAction(e.currentTarget, () => extpay.openPaymentPage()));
  $("restorePro").addEventListener("click", e => payAction(e.currentTarget, () => extpay.openLoginPage()));

  // ---------- support ----------
  document.querySelectorAll("[data-url]").forEach(b => b.addEventListener("click", () => openUrl(b.dataset.url)));
  $("copyBtc").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("btcAddress").textContent.trim()); $("copyBtc").textContent = "Copied ✓"; }
    catch (e) { $("copyBtc").textContent = "Select it"; }
    setTimeout(() => { $("copyBtc").textContent = "Copy"; }, 1500);
  });
  $("ver").textContent = "v" + chrome.runtime.getManifest().version;

  load();
})();
