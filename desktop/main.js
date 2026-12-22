const { app, BrowserWindow } = require("electron");
const path = require("path");

let gameWindow;

function createWindow() {
  gameWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    title: "The Sallow",
    backgroundColor: "#11100e",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  gameWindow.loadFile(path.join(__dirname, "..", "Fifty_Winters.html"));
  gameWindow.on("closed", () => {
    gameWindow = null;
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
