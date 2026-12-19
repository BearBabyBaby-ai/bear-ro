// 熊寶模式：素材放在熊寶的素材網站，要先讓背景程式接手才能讀到；第一次開啟會自動重新整理一次
(function(){try{if(/BearRODesktop/.test(navigator.userAgent))return;var sw=navigator.serviceWorker;if(!sw)return;if(sw.controller){sessionStorage.removeItem('bb-sw-boot');return}
var n=+(sessionStorage.getItem('bb-sw-boot')||0);if(n>=3)return;sessionStorage.setItem('bb-sw-boot',String(n+1));
var done=false,go=function(){if(!done){done=true;location.reload()}};sw.addEventListener('controllerchange',go);
sw.register('./sw.js').then(function(){return sw.ready}).then(function(){setTimeout(go,sw.controller?0:1500)}).catch(function(){});
if(window.stop)window.stop()}catch(e){}})();
// 熊寶模式：第一次開啟預設繁體中文（已有設定就不動）
try{if(!localStorage.getItem('ro-survivors:settings'))localStorage.setItem('ro-survivors:settings',JSON.stringify({lang:'zh-TW'}))}catch(e){}
// 熊寶模式：首頁卡片標題
(function(){
  function fix(){var t=document.querySelector('#splash .sp-card .ro-title');if(t&&t.textContent!=='熊寶在吉芬等你')t.textContent='熊寶在吉芬等你'}
  function start(){fix();var s=document.getElementById('splash');if(s)new MutationObserver(fix).observe(s,{subtree:true,childList:true,characterData:true})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
// 熊寶模式：網址加 #bbdebug 時，在畫面下方列出載入失敗的檔案與錯誤（排查用）
(function(){if(location.hash.indexOf('bbdebug')<0)return;var box,list=[];
function show(m){list.push(m);if(!box){box=document.createElement('pre');box.id='bb-debug';box.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:40%;overflow:auto;z-index:2147483647;background:#fff6ea;color:#6b3f1d;font:11px/1.4 monospace;padding:6px;margin:0;white-space:pre-wrap;word-break:break-all;border-top:2px solid #f07c2a'}box.textContent=list.slice(-80).join('\n');if(!box.isConnected&&document.body)document.body.appendChild(box)}
window.addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href))show('檔案 '+(t.src||t.href));else show('錯誤 '+e.message+' @'+String(e.filename||'').split('/').pop()+':'+e.lineno)},true);
window.addEventListener('unhandledrejection',function(e){show('未處理 '+String(e.reason&&(e.reason.stack||e.reason.message)||e.reason).slice(0,300))});
var f=window.fetch;window.fetch=function(i,o){var u=typeof i==='string'?i:i&&i.url;return f.apply(this,arguments).then(function(r){if(!r.ok)show('fetch '+r.status+' '+u);return r},function(e){show('fetch 失敗 '+u+' '+e.message);throw e})};
var X=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){this.addEventListener('loadend',function(){if(this.status>=400||this.status===0)show('xhr '+this.status+' '+u)});return X.apply(this,arguments)};
setInterval(function(){if(box&&!box.isConnected&&document.body)document.body.appendChild(box)},1000);show('排查開始 sw='+!!(navigator.serviceWorker&&navigator.serviceWorker.controller))})();
