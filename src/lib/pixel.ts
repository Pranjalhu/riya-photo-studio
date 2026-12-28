// Meta Pixel for ads tracking (dataset created in the RIYA PHOTO STUDIO ad account).
// PageView on every visit; "Lead" once per visit when a visitor first taps a button/album.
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
// Meta's script is heavy (~200 KB): load it only after the page has shown and the phone is free, so the page opens fast.
// Events tracked before that wait in the queue above and are sent as soon as it loads.
var ld=false;function now(){if(ld)return;ld=true;load()}
function later(){if(ld)return;var ric=window.requestIdleCallback;if(ric)ric(now,{timeout:2500});else setTimeout(now,1200)}
// First touch = the visitor is about to tap something: start loading right away so the Lead is not lost.
try{window.addEventListener('touchstart',now,{passive:true,once:true});window.addEventListener('mousedown',now,{once:true})}catch(e){}
if(document.readyState==='complete')setTimeout(later,600);else window.addEventListener('load',function(){setTimeout(later,600)});
// Purchase tracking: one ref code per visit; the ad-click ids are saved on our server under it,
// and the code is added to the Telegram start link so the bot can report the sale back.
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}return null}
function ck(n){var m=document.cookie.match('(?:^|; )'+n+'=([^;]*)');return m?decodeURIComponent(m[1]):''}
var ref=ss('rp_ref');if(!ref||!/^[a-z0-9]{8}$/.test(ref)){ref='';for(var j=0;j<8;j++)ref+='abcdefghijklmnopqrstuvwxyz0123456789'.charAt(Math.floor(Math.random()*36));ss('rp_ref',ref)}
var fbclid='';try{fbclid=new URLSearchParams(location.search).get('fbclid')||'';if(fbclid)localStorage.setItem('rp_fbc','fb.1.'+Date.now()+'.'+fbclid)}catch(e){}
function saveRef(){
  if(ss('rp_refsent')===ref)return;ss('rp_refsent',ref);
  var fbc=ck('_fbc');if(!fbc){try{var l=localStorage.getItem('rp_fbc')||'';var lt=+(l.split('.')[2]||0);if(l&&Date.now()-lt<7*864e5)fbc=l}catch(e){}}
  var body=JSON.stringify({fbc:fbc,fbp:ck('_fbp'),url:location.href.split('#')[0]}),u='/api/ref?c='+ref;
  try{if(!(navigator.sendBeacon&&navigator.sendBeacon(u,new Blob([body],{type:'text/plain'}))))fetch(u,{method:'POST',body:body,keepalive:true})}catch(e){}
}
function addRef(st){var n=st?st+'-r'+ref:'r'+ref;return n.length>64?st:n}
var ua=navigator.userAgent||'',isAndroid=/Android/i.test(ua),isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function openTg(tg,href){
  var i=tg.indexOf('|'),dom=tg.slice(0,i),st=addRef(tg.slice(i+1));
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
  if(ss('rp_lead')!=='1'){ss('rp_lead','1');fbq('track','Lead',{content_name:kind})}
  saveRef();
  href=href.split('?')[0]+'?r='+ref;
  now();var tg=a.getAttribute('data-tg'),wait=(window.fbq&&window.fbq.callMethod)?200:600;
  if(tg&&(isAndroid||isIOS)){e.preventDefault();setTimeout(function(){openTg(tg,href)},wait);return}
  e.preventDefault();setTimeout(function(){location.href=href},wait?250:0)
},true);
})();`;
