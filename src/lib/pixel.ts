// Meta Pixel for ads tracking (dataset created in the RIYA PHOTO STUDIO ad account).
// PageView on every visit; "Lead" when a visitor taps a button/album that opens the Telegram bot.
export const META_PIXEL_ID = '1641976287732166';

export const PIXEL_SCRIPT = `(function(){
if(window.fbq)return;
var n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!window._fbq)window._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
function load(){var t=document.createElement('script');t.async=!0;t.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(t)}
fbq('init','${META_PIXEL_ID}');fbq('track','PageView');
if(document.readyState==='complete')setTimeout(load,0);else window.addEventListener('load',function(){setTimeout(load,0)});
document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href^="/go/"],a[href^="/album/"]'):null;
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var href=a.getAttribute('href'),kind=href.indexOf('/album/')===0?'album':decodeURIComponent(href.split('/')[2]||'');
  fbq('track','Lead',{content_name:kind});
  if(window.fbq&&window.fbq.callMethod){e.preventDefault();setTimeout(function(){location.href=href},250)}
},true);
})();`;
