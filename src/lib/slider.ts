// Front photo slider (only rendered when the admin added extra slider photos).
// Auto-advances like a WhatsApp/Instagram story, plus arrows, round thumbnails and swipe.
export const SLIDER_SCRIPT = `(function(){
var r=document.getElementById('sld');if(!r)return;
var sl=r.querySelectorAll('.sl'),pb=r.querySelectorAll('.pbs i'),th=document.querySelectorAll('#sldt button'),cn=document.getElementById('sldn');
var n=sl.length,i=0,T=3500,tm=null;
// Later slides load only after the page has opened (keeps the first view fast), well before they are shown
function warm(){var im=r.querySelectorAll('.sl img');for(var q=0;q<im.length;q++)if(im[q].loading==='lazy')im[q].loading='eager'}
if(document.readyState==='complete')setTimeout(warm,300);else window.addEventListener('load',function(){setTimeout(warm,300)});
function bars(){for(var j=0;j<n;j++){pb[j].className=j<i?'full':'';th[j]&&(th[j].className=j===i?'on':'')}
  void pb[i].offsetWidth;pb[i].className='run';if(cn)cn.textContent=i+1}
function go(k,dir){k=(k+n)%n;if(k===i)return;var o=sl[i],nw=sl[k];
  nw.classList.add('nt');nw.className='sl nt '+(dir<0?'pv':'nx');void nw.offsetWidth;
  nw.className='sl on';o.className='sl '+(dir<0?'nx':'pv');
  o.setAttribute('aria-hidden','true');nw.removeAttribute('aria-hidden');i=k;bars();arm()}
function arm(){clearTimeout(tm);if(document.visibilityState==='hidden')return;tm=setTimeout(function(){go(i+1,1)},T)}
r.querySelector('.ar.l').addEventListener('click',function(){go(i-1,-1)});
r.querySelector('.ar.r').addEventListener('click',function(){go(i+1,1)});
for(var j=0;j<th.length;j++)(function(k){th[k].addEventListener('click',function(){go(k,k<i?-1:1)})})(j);
var sx=null;r.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
r.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>35)go(i+(dx<0?1:-1),dx<0?1:-1)},{passive:true});
document.addEventListener('visibilitychange',function(){document.visibilityState==='hidden'?clearTimeout(tm):arm()});
arm();
})();`;
