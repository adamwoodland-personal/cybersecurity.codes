/* cybersecurity.codes — Global Cybersecurity Code Authority
   All codes are derived from the UTC date via a seeded PRNG, so every
   visitor on Earth sees the same codes for the same operational day.
   This is the entire security model. */

"use strict";

(() => {
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- seeded RNG (xmur3 hash -> mulberry32) ----------

  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  function mulberry32(a) {
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rngForDay = (dayStr) => mulberry32(xmur3("GCCA//" + dayStr)());
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

  // ---------- word banks ----------

  const COLOURS = ["CRIMSON", "OBSIDIAN", "COBALT", "VERMILION", "IVORY",
    "SCARLET", "MIDNIGHT", "EMERALD", "AMBER", "VIOLET", "TITANIUM", "NEON"];

  const ANIMALS = ["MONGOOSE", "HERON", "PANGOLIN", "WOLVERINE", "CUTTLEFISH",
    "FALCON", "BADGER", "OCELOT", "MANTIS", "WOMBAT", "VIPER", "ALBATROSS"];

  // Every great hacker film, one word bank.
  const OVERRIDE_WORDS = ["SWORDFISH", "GIBSON", "WOPR", "ZEROCOOL", "ACIDBURN",
    "CRASHOVERRIDE", "JOSHUA", "FALKEN", "PLAGUE", "CEREAL", "MAINFRAME", "TRINITY"];

  const NATO = ["ALPHA", "BRAVO", "CHARLIE", "DELTA", "ECHO", "FOXTROT", "GOLF",
    "HOTEL", "INDIA", "JULIETT", "KILO", "LIMA", "MIKE", "NOVEMBER", "OSCAR",
    "PAPA", "QUEBEC", "ROMEO", "SIERRA", "TANGO", "UNIFORM", "VICTOR",
    "WHISKEY", "XRAY", "YANKEE", "ZULU"];

  const CITIES = ["ZURICH", "GENEVA", "REYKJAVIK", "SINGAPORE", "OSLO",
    "MONTEVIDEO", "WELLINGTON", "HELSINKI", "CASABLANCA", "VLADIVOSTOK"];

  const BAD_PASSWORDS = ["password123", "qwerty", "letmein", "admin", "123456",
    "dragon", "iloveyou", "monkey", "trustno1", "passw0rd"];

  const PHRASES = [
    (r) => `The ${lc(pick(r, COLOURS))} ${lc(pick(r, ANIMALS))} ${pick(r, ["flies", "sleeps", "waits", "sings", "hunts"])} at ${pick(r, ["midnight", "dawn", "dusk", "teatime", "the third bell"])}.`,
    (r) => `Ask the ${pick(r, ["lighthouse keeper", "chess master", "night porter", "florist", "submarine"])} about the ${lc(pick(r, COLOURS))} ${pick(r, ["umbrella", "briefcase", "orchid", "typewriter", "manifest"])}.`,
    (r) => `${pick(r, ["Rain", "Fog", "Snow", "Static", "Silence"])} over ${title(pick(r, CITIES))}; the ${lc(pick(r, ANIMALS))} is ${pick(r, ["safe", "awake", "compromised", "magnificent"])}.`,
    (r) => `Uncle ${pick(r, ["Viktor", "Aldous", "Percival", "Ingrid", "Marlene"])} no longer ${pick(r, ["collects stamps", "trusts the moon", "eats herring", "plays the oboe"])}.`,
  ];

  const lc = (s) => s.toLowerCase();
  const title = (s) => s.charAt(0) + s.slice(1).toLowerCase();

  // ---------- code generation ----------

  const utcDayString = () => new Date().toISOString().slice(0, 10);

  function generateCodes(dayStr) {
    const rng = rngForDay(dayStr);

    const threat = `${pick(rng, COLOURS)} ${pick(rng, ANIMALS)}`;
    const override = `${pick(rng, OVERRIDE_WORDS)}-${pick(rng, NATO)}-${int(rng, 0, 9)}`;
    const hexKey = Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => "0123456789ABCDEF"[int(rng, 0, 15)]).join("")
    ).join("-");
    const phrase = pick(rng, PHRASES)(rng);
    const freq = (100 + rng() * 400).toFixed(1);
    const port = int(rng, 1024, 65535);
    const exitCity = title(pick(rng, CITIES));
    const forbidden = pick(rng, BAD_PASSWORDS);

    return [
      { label: "THREAT CONDITION", value: threat,
        note: "All personnel: remain suspicious." },
      { label: "MASTER OVERRIDE CODE", value: override,
        note: "Overrides everything. Use responsibly." },
      { label: "GLOBAL ENCRYPTION KEY", value: hexKey,
        note: "AES-∞. Military grade. Artisanal. Small batch." },
      { label: "SPOKEN AUTHORIZATION PHRASE", value: `“${phrase}”`,
        note: "Deliver calmly to your nearest firewall." },
      { label: "FIREWALL BROADCAST FREQUENCY", value: `${freq} MHz`,
        note: "All firewalls worldwide retune at midnight UTC." },
      { label: "PORT OF THE DAY", value: `PORT ${port}`,
        note: "All other ports are closed. Yes, all of them." },
      { label: "GLOBAL VPN EXIT NODE", value: exitCity,
        note: "Today, the entire internet exits here." },
      { label: "FORBIDDEN PASSWORD OF THE DAY", value: forbidden,
        note: "Anyone still using this today will be found." },
    ];
  }

  function tickerLine(dayStr) {
    const rng = rngForDay("TICKER//" + dayStr);
    const firewalls = int(rng, 11000, 15000).toLocaleString("en");
    const compliance = int(rng, 3, 19);
    return `FIREWALLS SYNCHRONIZED: ${firewalls} ▪ INTRUSIONS (REPORTED): 0 ▪ GLOBAL PATCH COMPLIANCE: ${compliance}% ▪ MORALE: CLASSIFIED`;
  }

  // ---------- rendering + typing effect ----------

  const codesEl = document.getElementById("codes");

  // The eight panels are already in the HTML, so crawlers and no-JS visitors can read what is issued and
  // the layout is settled before any code arrives. They are reused here and wired once; they are only built
  // from scratch if the page and generateCodes() ever disagree on how many there are.
  function makePanel() {
    const panel = document.createElement("button");
    panel.type = "button";
    panel.className = "panel";
    for (const cls of ["panel-label", "panel-value", "panel-note"]) {
      const span = document.createElement("span");
      span.className = cls;
      panel.append(span);
    }
    codesEl.append(panel);
    return panel;
  }

  // An invisible copy of a value, holding the panel at its final size until the value is typed over it.
  function ghostOf(text) {
    const ghost = document.createElement("span");
    ghost.className = "ghost";
    ghost.textContent = text;
    return ghost;
  }

  function buildPanels(codes) {
    let panels = Array.from(codesEl.querySelectorAll(".panel"));
    if (panels.length !== codes.length) {
      codesEl.textContent = "";
      panels = codes.map(() => makePanel());
    }
    return codes.map((code, i) => {
      const panel = panels[i];
      const value = panel.querySelector(".panel-value");
      const note = panel.querySelector(".panel-note");
      panel.querySelector(".panel-label").textContent = code.label;
      note.textContent = code.note;
      value.textContent = "";
      value.append(ghostOf(code.value));
      panel.title = "Copy to clipboard";

      // Click anywhere on the panel to copy the code (strip decorative quotes). Wired once: the handler
      // reads the panel's current code, so the midnight rotation needs no new listener.
      panel._code = { text: code.value.replace(/[“”]/g, ""), note: code.note };
      if (!panel._wired) {
        panel._wired = true;
        panel.addEventListener("click", () => copyCode(panel, value, note, panel._code.note, panel._code.text));
      }

      return { el: value, text: code.value };
    });
  }

  // The async Clipboard API first. Where it is missing (older browsers, pages not served over
  // https) or refuses, the legacy copy command; failing that, the code is selected on screen so
  // it can be copied by hand.
  function copyCode(panel, valueEl, noteEl, originalNote, text) {
    const copied = () => {
      panel.classList.add("copied");
      noteEl.textContent = "✓ SECURELY COPIED TO CLIPBOARD. GUARD IT WELL.";
      clearTimeout(panel._copyTimer);
      panel._copyTimer = setTimeout(() => {
        panel.classList.remove("copied");
        noteEl.textContent = originalNote;
      }, 1600);
    };
    const byHand = () => {
      selectCode(valueEl);
      noteEl.textContent = "✗ CLIPBOARD ACCESS DENIED. CODE SELECTED: COPY IT BY HAND.";
      clearTimeout(panel._copyTimer);
      panel._copyTimer = setTimeout(() => { noteEl.textContent = originalNote; }, 4000);
    };
    const fallback = () => (legacyCopy(text) ? copied() : byHand());
    let pending = null;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        pending = navigator.clipboard.writeText(text);
      }
    } catch (e) { pending = null; }
    if (pending && typeof pending.then === "function") pending.then(copied, fallback);
    else fallback();
  }

  function legacyCopy(text) {
    const back = document.activeElement;
    const buf = document.createElement("textarea");
    buf.value = text;
    buf.readOnly = true;
    buf.className = "copy-buffer";
    document.body.append(buf);
    buf.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    buf.remove();
    if (back && typeof back.focus === "function") back.focus({ preventScroll: true });
    return ok;
  }

  // Select the code's text on screen, leaving out the decorative quotes as the copy does.
  function selectCode(el) {
    const sel = window.getSelection ? window.getSelection() : null;
    if (!sel) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const t = el.firstChild;
    if (t && t.nodeType === Node.TEXT_NODE) {
      const s = t.textContent;
      range.setStart(t, s.startsWith("“") ? 1 : 0);
      range.setEnd(t, s.endsWith("”") ? s.length - 1 : s.length);
    }
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // Types the value over its invisible copy (see ghostOf), so nothing moves while it is typed: the typed
  // part grows as the copy shrinks, and the cursor (positioned absolutely) sits over the untyped part.
  function typeInto(el, text, speed) {
    return new Promise((resolve) => {
      const typed = document.createTextNode("");
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      cursor.textContent = "▌";
      const ghost = ghostOf(text);
      el.textContent = "";
      el.append(typed, cursor, ghost);
      let i = 0;
      const timer = setInterval(() => {
        i++;
        typed.textContent = text.slice(0, i);
        ghost.textContent = text.slice(i);
        if (i >= text.length) {
          clearInterval(timer);
          el.textContent = text;
          resolve();
        }
      }, speed);
    });
  }

  async function renderDay(dayStr) {
    document.getElementById("opday").textContent =
      `${dayStr} — DAY ${Math.floor(Date.now() / 86400000).toLocaleString("en")} OF THE CYBER ERA`;
    document.getElementById("ticker").textContent = tickerLine(dayStr);

    const targets = buildPanels(generateCodes(dayStr));
    if (REDUCED_MOTION || document.visibilityState === "hidden") {
      targets.forEach((t) => { t.el.textContent = t.text; });
      return;
    }
    for (const t of targets) {
      await typeInto(t.el, t.text, 22);
    }
  }

  // ---------- countdown + midnight rollover ----------

  let currentDay = utcDayString();
  const countdownEl = document.getElementById("countdown");
  const rotatingEl = document.getElementById("rotating-notice");

  function msUntilUtcMidnight() {
    const now = new Date();
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime();
  }

  const pad = (n) => String(n).padStart(2, "0");

  function tick() {
    const ms = msUntilUtcMidnight();
    const s = Math.floor(ms / 1000);
    countdownEl.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    countdownEl.classList.toggle("critical", s < 3600);

    const day = utcDayString();
    if (day !== currentDay) {
      currentDay = day;
      rotatingEl.hidden = false;
      renderDay(day).then(() => { rotatingEl.hidden = true; });
    }
  }

  // ---------- PWA: service worker, install prompt, offline notice ----------

  const BOOT_ONLINE = "GCCA TERMINAL v7.3 — LINK: ENCRYPTED (TRUST US) — NODE: GENEVA-9";
  const BOOT_OFFLINE = "GCCA TERMINAL v7.3 — LINK: SEVERED — RUNNING FROM LOCAL CACHE — CODES STILL VALID";

  function setupConnectivityNotice() {
    const bootEl = document.getElementById("boot-line");
    const paint = () => {
      const off = !navigator.onLine;
      bootEl.textContent = off ? BOOT_OFFLINE : BOOT_ONLINE;
      bootEl.classList.toggle("offline", off);
    };
    window.addEventListener("online", paint);
    window.addEventListener("offline", paint);
    paint();
  }

  function setupInstallPrompt() {
    const btn = document.getElementById("install-btn");
    let deferred = null;

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();          // suppress the browser's own mini-infobar
      deferred = e;
      btn.hidden = false;
    });

    btn.addEventListener("click", async () => {
      if (!deferred) return;
      btn.hidden = true;
      const prompt = deferred;
      deferred = null;
      prompt.prompt();
      await prompt.userChoice;     // outcome is the browser's business, not ours
    });

    window.addEventListener("appinstalled", () => { btn.hidden = true; });
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    // file:// and other non-secure origins reject registration — ignore quietly.
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  // ---------- boot ----------

  document.addEventListener("DOMContentLoaded", () => {
    renderDay(currentDay);
    tick();
    setInterval(tick, 1000);
    setupConnectivityNotice();
    setupInstallPrompt();
    registerServiceWorker();
  });
})();
