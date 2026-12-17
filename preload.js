const fs = require("fs");
const path = require("path");

function injectClientStyles() {
  const target = document.head || document.documentElement;
  if (!target || document.getElementById("zerotix-client-css")) return;
  const st = document.createElement("style");
  st.id = "zerotix-client-css";
  st.textContent = `
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      scrollbar-width: none !important;
    }
    * {
      scrollbar-width: none !important;
    }
    *::-webkit-scrollbar {
      width: 0 !important;
      height: 0 !important;
      display: none !important;
    }
  `;
  target.appendChild(st);
}

function installCredentialMemory() {
  const CREDS_KEY = "zerotix_client_creds_v1";
  const credsFile = path.join(__dirname, "account.json");

  const readCreds = () => {
    try {
      if (fs.existsSync(credsFile)) {
        const parsed = JSON.parse(fs.readFileSync(credsFile, "utf8"));
        if (parsed && (parsed.username || parsed.password)) return parsed;
      }
    } catch (_) {}
    try {
      const raw = localStorage.getItem(CREDS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  };

  const writeCreds = (username, password) => {
    if (!username && !password) return;
    const data = { username: String(username || ""), password: String(password || "") };
    try {
      localStorage.setItem(CREDS_KEY, JSON.stringify(data));
    } catch (_) {}
    try {
      fs.writeFileSync(credsFile, JSON.stringify(data, null, 2), "utf8");
    } catch (_) {}
  };

  const setNativeValue = (el, val) => {
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    if (desc && desc.set) desc.set.call(el, val);
    else el.value = val;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const syncLoginFields = () => {
    const userEl = document.getElementById("home-username");
    const passEl = document.getElementById("home-password");
    if (!userEl || !passEl) return;

    if (!userEl.dataset.zerotixCredsBound) {
      userEl.dataset.zerotixCredsBound = "1";
      passEl.dataset.zerotixCredsBound = "1";

      const saved = readCreds();
      if (saved) {
        if (!userEl.value && saved.username) setNativeValue(userEl, saved.username);
        if (!passEl.value && saved.password) setNativeValue(passEl, saved.password);
      }

      const saveCurrent = () => {
        if (userEl.value || passEl.value) {
          writeCreds(userEl.value, passEl.value);
        }
      };
      userEl.addEventListener("input", saveCurrent);
      passEl.addEventListener("input", saveCurrent);
      userEl.addEventListener("change", saveCurrent);
      passEl.addEventListener("change", saveCurrent);
      document.addEventListener(
        "click",
        (e) => {
          const btn = e.target?.closest?.("button");
          if (btn && /login|register/i.test(btn.textContent || "")) {
            saveCurrent();
          }
        },
        true
      );
    }
  };

  syncLoginFields();
  if (document.body) {
    const obs = new MutationObserver(syncLoginFields);
    obs.observe(document.body, { childList: true, subtree: true });
  }
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      injectClientStyles();
      installCredentialMemory();
    },
    { once: true }
  );
} else {
  injectClientStyles();
  installCredentialMemory();
}

function loadModSource() {
  const candidates = [
    path.join(__dirname, "mod", "evades-local-mod.user.js"),
    path.join(__dirname, "..", "evades-local-mod.user.js")
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, "utf8");
      }
    } catch (_) {}
  }
  return null;
}

const modCode = loadModSource();
if (modCode) {
  try {
    const runMod = new Function("unsafeWindow", modCode);
    runMod(window);
  } catch (err) {
    console.error("[ZeroTix Client] Failed to inject mod:", err);
  }
} else {
  console.error("[ZeroTix Client] Mod file evades-local-mod.user.js not found.");
}
