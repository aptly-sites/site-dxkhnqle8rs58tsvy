import './chat.js';
import './accessibility.js';
import {initSectionNavigation} from './section-navigation.js?v=team-1';
import {initReviewWalls} from './review-wall.js?v=chevrons-1';
import {initMarketContext} from './market-context.js?v=market-navigation-2';
initMarketContext();
initSectionNavigation();
const video=document.querySelector('#street-film');
if(video){
const motion=document.querySelector('#motion');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,visible=true;
function setMotion(){
 motion.setAttribute('aria-pressed',String(paused));
 motion.innerHTML=paused?'Play motion <span>▷</span>':'Pause motion <span>Ⅱ</span>';
 if(paused||!visible||document.hidden){video.pause();return;}
 video.play().then(()=>{video.classList.add('ready')}).catch(()=>{paused=true;video.pause();motion.setAttribute('aria-pressed','true');motion.innerHTML='Play motion <span>▷</span>'});
}
video.addEventListener('loadeddata',()=>{video.classList.add('ready');setMotion()});
video.addEventListener('error',()=>{video.classList.remove('ready');paused=true;setMotion()});
motion.addEventListener('click',()=>{paused=!paused;setMotion()});
reduce.addEventListener('change',()=>{paused=reduce.matches;setMotion()});
document.addEventListener('visibilitychange',setMotion);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;setMotion()},{threshold:0}).observe(document.querySelector('.hero'));
setMotion();
}
const header=document.querySelector('.header');
const menu=header.querySelector('#mobile-menu');
const toggle=header.querySelector('.menu-toggle');
const disclosures=[...header.querySelectorAll('details')];
function closeMenu(){
 menu.hidden=true;
 toggle.setAttribute('aria-expanded','false');
 disclosures.filter(detail=>menu.contains(detail)).forEach(detail=>detail.open=false);
}
toggle.addEventListener('click',()=>{
 if(!menu.hidden){closeMenu();return}
 menu.hidden=false;
 toggle.setAttribute('aria-expanded','true');
});
document.addEventListener('keyup',event=>{
 if(event.key!=='Tab')return;
 for(const detail of disclosures){
  if(detail.open&&!detail.contains(document.activeElement))detail.open=false;
 }
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||event.defaultPrevented)return;
 const detail=disclosures.find(candidate=>candidate.open&&candidate.contains(event.target));
 if(detail){
  event.preventDefault();
  detail.open=false;
  detail.querySelector('summary').focus();
 }else if(!menu.hidden){
  event.preventDefault();
  closeMenu();
  toggle.focus();
 }
});
document.addEventListener('click',event=>{
 const link=event.target.closest('a');
 const samePage=link&&link.pathname===location.pathname&&link.search===location.search&&link.hash;
 for(const detail of disclosures){
  if(!detail.open)continue;
  if(!detail.contains(event.target)||link){
   if(samePage&&detail.contains(link)&&!menu.contains(link))detail.querySelector('summary').focus({preventScroll:true});
   detail.open=false;
  }
 }
 if(!header.contains(event.target)||menu.contains(link)){
  if(samePage&&menu.contains(link))toggle.focus({preventScroll:true});
  closeMenu();
 }
});
matchMedia('(min-width: 951px)').addEventListener('change',closeMenu);

initReviewWalls();
