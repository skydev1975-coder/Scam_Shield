# Scam Shield

<a href="https://antiripple.github.io/apps/scam-shield.html"><img src="docs/cover.jpg" alt="Scam Shield" width="100%"></a>

**[🦊 Add to Firefox](https://addons.mozilla.org/addon/scam-shield/)** · **[⬇ Download zip for Chrome, Edge, Brave, Opera](https://github.com/skydev1975-coder/Scam_Shield/releases/latest)**

**Big, clear warnings before a scam website tricks you or someone you love.**

Scam Shield is a browser extension made for parents and grandparents. When a page looks like a scam, it covers the page with a plain warning and a big **Close this page** button.

- Checks every page on this computer. Nothing is sent anywhere
- No account, no sign-up, no tracking
- Plain, readable code you can check yourself

## What it catches

| | |
|---|---|
| **Fake virus alerts** | "Your computer is infected, call Microsoft Support at 1-888…" pages |
| **Look-alike sites** | Addresses like `paypa1-secure-login.com` or `appleid-verify.com` that copy a real bank, shop or service and ask for your password |
| **Gift card demands** | Pages that ask you to pay with Google Play, Apple or Steam gift cards |
| **Crypto tricks** | "Send Bitcoin and get double back", Bitcoin ATM payment demands |
| **Scare pages** | "Your account will be suspended within 24 hours" pages that rush you to type your details |

A red full-page warning means **stop**. A yellow bar at the top means **be careful**.

## ⭐ Scam Shield Pro – for families

The basic protection is free. Pro is **$2.99 once**: no subscription, yours forever.

| | |
|---|---|
| **Family Lock** | Set a PIN. Then nobody can ignore a red warning or turn Scam Shield off without it |
| **Your number on the warning** | Every red warning shows "Not sure? Call Sarah first: 555-123-4567" |
| **Strict mode** | Look-alike sites get the full red warning instead of the yellow bar |
| **Scams stopped** | A list of every warning, so you can see what happened |

Set it up on Mom's or Dad's computer in a minute: click the shield, **Unlock Pro**, then fill in your name, phone and a PIN.

## Install

**Firefox**

Get it from [Firefox Add-ons](https://addons.mozilla.org/addon/scam-shield/). One click, and it updates by itself.

**Chrome, Edge, Opera, Brave, Vivaldi** (Chrome Web Store version coming soon)
1. Download and unzip the latest release.
2. Open `chrome://extensions` (Edge: `edge://extensions`).
3. Turn on **Developer mode**, click **Load unpacked** and pick the unzipped folder.

## A false alarm?

Click **I know this site. It's safe.** on the warning (with Family Lock on, it asks for the PIN). Please [report it](https://github.com/skydev1975-coder/Scam_Shield/issues) so it can be fixed for everyone. Scam Shield can't catch every scam, so always stay careful.

## Files

| File | What it is |
|---|---|
| `manifest.json` | Tells the browser what Scam Shield is and what it may do |
| `detect.js` | The scam checks (the brand list and the warning phrases) |
| `content.js` | Runs on each page and shows the warning |
| `background.js` | Closes scam tabs, keeps the warning count, Pro unlock |
| `popup.html` / `popup.css` / `popup.js` | The window you see when you click the shield |
| `ExtPay.js` | ExtensionPay's open-source library for the Pro unlock |

## Privacy

Every check runs on your own computer. Pages you visit are never sent anywhere. The only network request is the Pro check to extensionpay.com. Full policy: [PRIVACY.md](PRIVACY.md).

## Support Scam Shield

- ☕ [Buy me a coffee](https://buymeacoffee.com/skydev1975n)
- 💳 [Donate by card](https://square.link/u/V0XEInQx) (secure payment through Square)
- ₿ Bitcoin: `3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE`

## License
MIT · Made by skyDev · [Anti Ripple](https://antiripple.github.io)

**[Get more apps on App Hub](https://antiripple.github.io/hub/)**
