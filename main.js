const { app, BrowserWindow } = require("electron");
const path = require("path");

let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 800,
    minHeight: 600,
    title: "ZeroTix — Evades.io",
    icon: path.join(__dirname, "zt.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      sandbox: false,
      contextIsolation: false,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  });

  // Чистый Chrome User-Agent без маркеров Electron
  const cleanUA = mainWin.webContents
    .getUserAgent()
    .replace(/\sElectron\/[^\s]+/gi, "")
    .replace(/\szerotix-client\/[^\s]+/gi, "");
  app.userAgentFallback = cleanUA;
  mainWin.webContents.setUserAgent(cleanUA);

  mainWin.loadURL("https://evades.io/");

  mainWin.on("closed", () => {
    mainWin = null;
  });

  mainWin.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F5" || ((input.control || input.meta) && input.key.toLowerCase() === "r")) {
      event.preventDefault();
      if (mainWin && !mainWin.isDestroyed()) {
        if (input.shift || input.control) mainWin.webContents.reloadIgnoringCache();
        else mainWin.webContents.reload();
      }
    } else if (input.key === "F11") {
      event.preventDefault();
      if (mainWin && !mainWin.isDestroyed()) {
        mainWin.setFullScreen(!mainWin.isFullScreen());
      }
    } else if (input.key === "F12") {
      event.preventDefault();
      if (mainWin && !mainWin.isDestroyed()) {
        mainWin.webContents.toggleDevTools();
      }
    }
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
