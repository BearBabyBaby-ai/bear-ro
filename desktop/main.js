// 熊寶倖存者 Windows 單機版：與網頁版相同，直接開熊寶RO網頁版（同一個網址、同一套帳號與存檔），網頁版更新後單機版開啟就是最新。
const {app, BrowserWindow, Menu, shell} = require('electron');
const fs = require('node:fs');
const SITE_URL = 'https://bearbabybaby-ai.github.io/bear-ro/';

// 背景（縮小、切到別的程式）也照常跑
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
function create() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({width: 1366, height: 820, title: '熊寶倖存者', icon: __dirname + '/icon.png', backgroundColor: '#fff7ec',
    webPreferences: {backgroundThrottling: false, contextIsolation: true, sandbox: true}});
  win.webContents.setWindowOpenHandler(({url}) => { if (!url.startsWith(SITE_URL)) { shell.openExternal(url); return {action: 'deny'}; } return {action: 'allow'}; });
  win.on('page-title-updated', e => e.preventDefault());
  win.loadURL(SITE_URL);
  const shot = process.env.BEARRO_SHOT;
  if (shot) win.webContents.once('did-finish-load', () => setTimeout(async () => {
    try {
      const info = await win.webContents.executeJavaScript('({url: location.href, title: document.title, splash: !!document.getElementById("splash"), play: !!document.getElementById("sp-play")})');
      console.log('@@desktop ' + JSON.stringify(info));
      fs.writeFileSync(shot, (await win.webContents.capturePage()).toJPEG(70));
    } catch (e) { console.log('@@desktop ERR ' + e.message); }
    app.quit();
  }, 20000));
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
