// Meta Pixel for ads tracking (dataset created in the RIYA PHOTO STUDIO ad account).
// PageView on every visit; "Lead" when a visitor taps a button/album that opens the Telegram bot.
// Bot buttons (data-tg="bot|start") open the Telegram APP directly instead of the t.me web page:
//   Android -> intent:// link with automatic fallback to t.me
//   iPhone  -> tg:// link; if the app does not open within ~1.8s, fall back to t.me
// The click is still counted on our server (/go or /album) with a background request.
export const META_PIXEL_ID = '1641976287732166';

export const PIXEL_SCRIPT = `(function(){
if(window.fbq)return;
var n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!window._fbq)window._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
function load(){var t=document.createElement('script');t.async=!0;t.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(t)}
fbq('init','${META_PIXEL_ID}');fbq('track','PageView');
if(document.readyState==='complete')setTimeout(load,0);else window.addEventListener('load',function(){setTimeout(load,0)});
var ua=navigator.userAgent||'',isAndroid=/Android/i.test(ua),isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function openTg(tg,href){
  var i=tg.indexOf('|'),dom=tg.slice(0,i),st=tg.slice(i+1);
  var web='https://t.me/'+dom+(st?'?start='+encodeURIComponent(st):'');
  var q='domain='+dom+(st?'&start='+encodeURIComponent(st):'');
  try{fetch(href,{redirect:'manual',keepalive:true,credentials:'same-origin',cache:'no-store'})}catch(e){}
  var done=false,t;
  function gone(){if(document.visibilityState==='hidden'){done=true;clearTimeout(t)}}
  document.addEventListener('visibilitychange',gone);window.addEventListener('pagehide',gone);
  t=setTimeout(function(){if(!done&&document.visibilityState==='visible')location.href=web},1800);
  if(isAndroid)location.href='intent://resolve?'+q+'#Intent;scheme=tg;S.browser_fallback_url='+encodeURIComponent(web)+';end';
  else location.href='tg://resolve?'+q;
}
document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href^="/go/"],a[href^="/album/"]'):null;
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var href=a.getAttribute('href'),kind=href.indexOf('/album/')===0?'album':decodeURIComponent(href.split('/')[2]||'');
  fbq('track','Lead',{content_name:kind});
  var tg=a.getAttribute('data-tg'),wait=(window.fbq&&window.fbq.callMethod)?200:0;
  if(tg&&(isAndroid||isIOS)){e.preventDefault();setTimeout(function(){openTg(tg,href)},wait);return}
  if(wait){e.preventDefault();setTimeout(function(){location.href=href},250)}
},true);
})();`;
