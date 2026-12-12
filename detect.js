// Scam Shield - the scam checks. Runs only in this browser: no page is ever sent anywhere.
// SS.check() looks at the current page and returns { level: "high" | "medium" | null, reasons: [] }.
const SS = (() => {
  "use strict";

  // Real sites of brands that scammers copy most. A page that uses one of these
  // names in its address but is NOT on one of these domains is suspicious.
  const BRANDS = {
    paypal: ["paypal.com", "paypal.me"],
    amazon: ["amazon.com", "amazon.ca", "amazon.co.uk", "amazon.de", "amazon.fr", "amazon.it", "amazon.es", "amazon.com.au", "amazon.in", "amazon.co.jp", "amazon.com.mx", "amazon.com.br", "amazon.nl", "amazon.se", "amazon.pl", "amazonaws.com", "amazon.jobs"],
    microsoft: ["microsoft.com", "microsoftonline.com", "live.com", "office.com", "outlook.com", "windows.com", "bing.com", "xbox.com", "skype.com", "msn.com", "azure.com", "microsoft365.com"],
    apple: ["apple.com", "icloud.com", "apple.news"],
    icloud: ["icloud.com", "apple.com"],
    google: ["google.com", "youtube.com", "gmail.com", "googleusercontent.com", "gstatic.com", "googleapis.com", "google.co.uk", "google.ca", "blogspot.com"],
    netflix: ["netflix.com"],
    facebook: ["facebook.com", "fb.com", "meta.com"],
    instagram: ["instagram.com"],
    whatsapp: ["whatsapp.com"],
    chase: ["chase.com", "jpmorganchase.com"],
    wellsfargo: ["wellsfargo.com"],
    bankofamerica: ["bankofamerica.com", "bofa.com"],
    citibank: ["citi.com", "citibank.com"],
    usps: ["usps.com", "usps.gov"],
    fedex: ["fedex.com"],
    ups: ["ups.com"],
    dhl: ["dhl.com", "dhl.de"],
    irs: ["irs.gov"],
    walmart: ["walmart.com", "walmart.ca"],
    ebay: ["ebay.com", "ebay.co.uk", "ebay.de", "ebay.ca", "ebay.com.au"],
    coinbase: ["coinbase.com"],
    binance: ["binance.com", "binance.us"],
    venmo: ["venmo.com"],
    cashapp: ["cash.app", "squareup.com"],
    zelle: ["zellepay.com", "zelle.com"],
    norton: ["norton.com", "nortonlifelock.com", "gen.com"],
    mcafee: ["mcafee.com"],
    geeksquad: ["bestbuy.com", "geeksquad.com"],
    verizon: ["verizon.com", "verizonwireless.com"],
    xfinity: ["xfinity.com", "comcast.com", "comcast.net"],
    steam: ["steampowered.com", "steamcommunity.com", "steamgames.com", "steamstatic.com"],
    roblox: ["roblox.com"],
    yahoo: ["yahoo.com"],
    aol: ["aol.com"],
    docusign: ["docusign.com", "docusign.net"],
    dropbox: ["dropbox.com"]
  };
  const PRETTY = { paypal: "PayPal", amazon: "Amazon", microsoft: "Microsoft", apple: "Apple", icloud: "iCloud", google: "Google",
    netflix: "Netflix", facebook: "Facebook", instagram: "Instagram", whatsapp: "WhatsApp", chase: "Chase", wellsfargo: "Wells Fargo",
    bankofamerica: "Bank of America", citibank: "Citibank", usps: "USPS", fedex: "FedEx", ups: "UPS", dhl: "DHL", irs: "the IRS",
    walmart: "Walmart", ebay: "eBay", coinbase: "Coinbase", binance: "Binance", venmo: "Venmo", cashapp: "Cash App", zelle: "Zelle",
    norton: "Norton", mcafee: "McAfee", geeksquad: "Geek Squad", verizon: "Verizon", xfinity: "Xfinity", steam: "Steam",
    roblox: "Roblox", yahoo: "Yahoo", aol: "AOL", docusign: "DocuSign", dropbox: "Dropbox" };

  // Big, well-known sites: their pages often TALK about scams (news, help pages),
  // so the text checks are skipped there. The address checks still run everywhere.
  const TRUSTED = ["wikipedia.org", "reddit.com", "youtube.com", "google.com", "bing.com", "duckduckgo.com", "github.com",
    "nytimes.com", "cnn.com", "bbc.com", "bbc.co.uk", "foxnews.com", "nbcnews.com", "cbsnews.com", "abcnews.go.com", "npr.org",
    "washingtonpost.com", "theguardian.com", "reuters.com", "apnews.com", "usatoday.com", "forbes.com", "consumer.ftc.gov",
    "ftc.gov", "fbi.gov", "ic3.gov", "aarp.org", "snopes.com", "malwarebytes.com", "kaspersky.com", "x.com", "twitter.com",
    "linkedin.com", "medium.com", "quora.com", "stackoverflow.com", "techradar.com", "pcmag.com", "theverge.com", "wired.com",
    "zdnet.com", "bleepingcomputer.com", "howtogeek.com", "cnet.com", "tomsguide.com"];

  // ---- page text patterns ----
  const TECH_SUPPORT = [
    /your (computer|pc|device|system|windows|mac|iphone)( has been| is| was)? (infected|locked|blocked|compromised|hacked|disabled)/i,
    /call (microsoft|windows|apple|google|technical|tech|customer|the) ?(support|help ?desk|helpline|technician)/i,
    /(windows|microsoft|apple) (defender|security|firewall)? ?(alert|warning|notification)/i,
    /do not (close|restart|shut ?down|turn off|ignore) (this|your) (window|page|tab|computer|pc|browser|device)/i,
    /(trojan|spyware|malware|virus|zeus|ransomware)[\w\s-]{0,20}(detected|found|alert|infection)/i,
    /access to this (pc|computer|device) (has been|is) (blocked|suspended|locked)/i,
    /(error|code)[\s#:]*(0x[0-9a-f]{4,}|#?dw[0-9a-z]{3,})/i,
    /(personal|banking|credit card|facebook) (details|information|data|logins?) (are|is|may be) (being )?(stolen|at risk|compromised)/i,
    /(contact|call) (a |an )?(certified )?(technician|support agent|engineer) (immediately|now|right away)/i,
    /toll[- ]?free/i
  ];
  const PHONE = /(\+?1[\s.-]?)?\(?8(00|33|44|55|66|77|88)\)?[\s.-]?\d{3}[\s.-]?\d{4}|(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/;
  const GIFT_PAY = /(pay|payment|purchase|buy|settle|fee)[\w\s,.'-]{0,50}(gift ?cards?|google play cards?|itunes cards?|apple (gift )?cards?|steam (gift )?cards?|target cards?|ebay cards?|amazon cards?|vanilla (visa|cards?))/i;
  const GIFT_NUMBERS = /(scratch|numbers? on the back|card numbers?|send (us )?(a )?(photo|picture)s? of the cards?|redemption code)/i;
  const CRYPTO_DOUBLE = /(send|deposit|transfer)[\w\s]{0,30}(btc|eth|bitcoin|ethereum|usdt|crypto)[\w\s,.]{0,80}(double|2x|twice|back (instantly|automatically))/i;
  const BITCOIN_ATM = /(bitcoin|crypto) atm/i;
  const ACCOUNT_THREAT = /your (account|card|subscription|apple id|package|delivery)( has been| will be| is)? (suspended|locked|closed|disabled|on hold|restricted|held|returned)/i;
  const URGENT = /(within (24|48|12) hours|immediately|right away|today only|final (notice|warning)|last (chance|warning))/i;

  const host = () => location.hostname.toLowerCase().replace(/^www\./, "");
  const onDomain = (h, d) => h === d || h.endsWith("." + d);
  const isTrusted = h => TRUSTED.some(d => onDomain(h, d));

  // Undo common letter swaps: paypa1 -> paypal, rnicrosoft -> microsoft, amaz0n -> amazon
  function unSwap(s) {
    return s.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s");
  }

  // Words scammers glue onto a brand name: paypal-secure, appleid-verify, amazonsupport ...
  const SCAM_WORDS = ["login", "logon", "signin", "secure", "security", "verify", "verification", "account", "accounts",
    "support", "help", "helpdesk", "update", "service", "services", "billing", "pay", "payment", "refund", "alert",
    "center", "centre", "online", "wallet", "bank", "banking", "id", "auth", "unlock", "recovery", "customer", "care",
    "team", "official", "gift", "giftcard", "prize", "reward", "rewards", "tracking", "delivery", "parcel", "claim"];

  // Does this one part of the address mean the brand? Whole word, a swapped spelling
  // (paypa1, rnicrosoft), or the brand glued to a scam word (paypalsecure).
  function partIsBrand(part, key) {
    const forms = [part, unSwap(part)];
    for (const f of forms) {
      if (f === key) return true;
      if (key.length < 5) continue;  // ups, irs, aol, dhl: whole word only
      if (f.startsWith(key) && SCAM_WORDS.includes(f.slice(key.length))) return true;
      if (f.endsWith(key) && SCAM_WORDS.includes(f.slice(0, f.length - key.length))) return true;
    }
    return false;
  }

  // Returns the brand a fake address pretends to be, or null.
  function fakeBrand(h) {
    const labels = h.split(".");
    labels.pop(); // the ending (.com, .net ...) never names a brand
    const parts = [];
    labels.forEach(l => { parts.push(l, ...l.split(/[-_]/)); });
    for (const key of Object.keys(BRANDS)) {
      if (!parts.some(p => partIsBrand(p, key))) continue;
      if (BRANDS[key].some(d => onDomain(h, d))) return null; // it IS the real site
      return key;
    }
    return null;
  }

  function hasSecretFields() {
    return !!document.querySelector('input[type="password"], input[autocomplete*="cc-number"], input[name*="card" i], input[name*="ssn" i], input[id*="cardnumber" i]');
  }
  function hasForm() {
    return !!document.querySelector('input[type="password"], input[type="email"], input[type="tel"], input[type="text"]');
  }

  function check() {
    const h = host();
    const reasons = [];
    let level = null;
    const raise = (l, why) => { reasons.push(why); if (l === "high" || !level) level = l; };

    // 1. Address checks (every site)
    const brand = fakeBrand(h);
    const secrets = hasSecretFields();
    if (brand) {
      const name = PRETTY[brand] || brand;
      if (secrets) raise("high", `This site uses the name ${name} in its address, but it is not ${name}. It asks for a password or card number.`);
      else raise("medium", `This site uses the name ${name} in its address, but it is not the real ${name} site.`);
    }
    if (/(^|\.)xn--/.test(h)) {
      raise(secrets ? "high" : "medium", "The address uses look-alike letters from another alphabet, a common trick to copy a real site.");
    }

    // 2. Text checks (skipped on big known sites and very long articles)
    if (!isTrusted(h) && document.body) {
      const text = (document.body.innerText || "").slice(0, 30000);
      const fullscreen = !!document.fullscreenElement;
      const short = text.length < 8000;
      if (short || fullscreen) {
        const ts = TECH_SUPPORT.filter(re => re.test(text)).length;
        const phone = PHONE.test(text);
        if ((ts >= 2 && phone) || ts >= 3 || (fullscreen && ts >= 1)) {
          raise("high", "This page pretends your computer has a virus and wants you to call a number. Real companies never do this.");
        }
        if (GIFT_PAY.test(text) && GIFT_NUMBERS.test(text)) {
          raise("high", "This page asks you to pay with gift cards. Only scammers ask for gift cards.");
        }
        if (CRYPTO_DOUBLE.test(text)) {
          raise("high", "This page promises to double crypto you send. That is always a scam.");
        }
        if (BITCOIN_ATM.test(text) && (phone || URGENT.test(text))) {
          raise("high", "This page asks you to pay at a Bitcoin ATM. Real companies and the government never ask for that.");
        }
        if (ACCOUNT_THREAT.test(text) && URGENT.test(text) && hasForm()) {
          raise("medium", "This page scares you about your account and rushes you to type in your details.");
        }
      }
    }
    return { level, reasons, host: h };
  }

  return { check, fakeBrand, unSwap };
})();
