// Scam Shield - background: closes scam tabs, keeps the warning count and history, handles Pro.
// Chrome loads this file alone as a service worker; Firefox loads ExtPay.js first (see manifest).
if (typeof ExtPay === "undefined" && typeof importScripts === "function") importScripts("ExtPay.js");

// ---------- Pro: one-time unlock through ExtensionPay ----------
const EXTPAY_ID = "scam-shield";   // must match the extension id on extensionpay.com
const extpay = ExtPay(EXTPAY_ID);
extpay.startBackground();
// Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
// Firefox about:debugging "Load Temporary Add-on"). Store installs always report
// installType "normal", so this never unlocks a published copy.
const isDevInstall = () => new Promise(res => {
  try { chrome.management.getSelf(i => res(!!i && i.installType === "development")); } catch (e) { res(false); }
});
extpay.onPaid.addListener(() => chrome.storage.local.set({ proPaid: true }));
async function refreshPro() {
  if (await isDevInstall()) { await chrome.storage.local.set({ proPaid: true }); return; }
  try {
    const user = await ExtPay(EXTPAY_ID).getUser();
    await chrome.storage.local.set({ proPaid: !!user.paid });
  } catch (e) { /* offline: keep the saved status */ }
}
chrome.runtime.onInstalled.addListener(refreshPro);
chrome.runtime.onStartup.addListener(refreshPro);

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    const tabId = sender.tab && sender.tab.id;
    if (msg && msg.type === "closeTab" && tabId !== undefined) {
      try { await chrome.tabs.remove(tabId); } catch (e) { /* the page sends itself away instead */ }
    } else if (msg && msg.type === "warned") {
      const d = await chrome.storage.local.get({ blocked: 0, history: [] });
      const history = [{ when: new Date().toISOString(), host: String(msg.host || "").slice(0, 100),
        level: msg.level, why: String((msg.reasons || [])[0] || "").slice(0, 200) }].concat(d.history).slice(0, 50);
      await chrome.storage.local.set({ blocked: d.blocked + 1, history });
      if (tabId !== undefined) {
        chrome.action.setBadgeText({ tabId, text: "!" });
        chrome.action.setBadgeBackgroundColor({ tabId, color: msg.level === "high" ? "#c8161d" : "#f0b400" });
      }
    }
    sendResponse({ ok: true });
  })();
  return true;
});
