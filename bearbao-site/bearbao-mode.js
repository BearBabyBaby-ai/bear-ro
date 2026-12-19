// 熊寶模式：素材放在熊寶的素材網站，要先讓背景程式接手才能讀到；第一次開啟會自動重新整理一次
(function(){try{var sw=navigator.serviceWorker;if(!sw)return;if(sw.controller){sessionStorage.removeItem('bb-sw-boot');return}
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
