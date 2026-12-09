import './owner-inquiry.js?v=chevrons-1';
import {showLoading} from './loading-logo.js?v=chevrons-1';
import {getListings,filterListings} from './listing-data.js?v=chevrons-1';
import {createCard} from './listing-card.js?v=chevrons-1';
import {createRentalMap} from './listing-map.js';
const section=document.querySelector('[data-rental-city]');
function node(tag,text,className){const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el}
function ownerInvitation(city) {
 const card=node('article', '', 'city-owner-invitation');
 const image=node('img');
 image.src='/assets/owner-management-still.png';
 image.alt='';
 image.loading='lazy';
 const copy=node('div');
 const action=node('a','Ask about property management ›','city-button');
 action.href='#'+document.querySelector('#city-owner-form').closest('section[id]').id;
 copy.append(node('h3','Your property'),node('p',`Own a rental in ${city}? Let All 3 Realty help you price, lease, and manage your home.`),action);
 card.append(image,copy);
 return card;
}
function showExpandedSearch(grid,homes,state){
 const statewide=filterListings(homes,{state});
 const otherHomes=statewide.length?statewide:homes.filter(home=>home.state==='GA'||home.state==='AL');
 const market=state==='AL'?'Alabama':'Georgia';
 const searchPath=statewide.length?`/${market.toLowerCase()}-homes-for-rent/`:'/homes-for-rent/';
 const area=statewide.length?market:'Georgia and Alabama';
 const panel=node('div','', 'city-rental-alternatives');
 const heading=node('h3',`Explore rentals in ${area}`);
 const action=node('a','No available listings right now. Expand my search to other cities','city-button');
 action.href=searchPath+'?view=map';
 const canvas=node('div','', 'city-rental-alternatives-map');
 canvas.setAttribute('role','region');
 canvas.setAttribute('aria-label',`Map of rental listings in ${area}`);
 const hasPins=otherHomes.some(home=>home.lat!==null&&home.lng!==null);
 const message=node('p',hasPins?'':otherHomes.length?'Browse the search results for homes without a map location.':'There are currently no published rentals in Georgia or Alabama.','city-rental-map-message');
 message.setAttribute('role','status');
 panel.append(heading,action,canvas,message);
 grid.replaceChildren(panel);

 const details=new Map(otherHomes.map(home=>[home.id,home.detailHref]));
 createRentalMap(canvas,{
  onSelect:id=>{if(details.has(id))location.assign(details.get(id)+'?returnTo='+encodeURIComponent(action.getAttribute('href')))},
  onTileError:()=>{message.textContent='Map tiles are temporarily unavailable. Use the search button to browse rentals.'}
 }).then(map=>map.update(otherHomes)).catch(()=>{
  canvas.hidden=true;
  message.textContent='The map is temporarily unavailable. Use the search button to browse rentals.';
 });
}
async function loadRentals(){
 const status=section.querySelector('[role=status]'),grid=section.querySelector('.city-rental-grid'),retry=section.querySelector('.rental-retry');
 const city=section.dataset.rentalCity,state=section.dataset.rentalState||'GA';
 showLoading(status,'Loading local homes…');retry.hidden=true;
 try{
  const homes=await getListings();const listings=filterListings(homes,{state,city,sort:'photos'});
  status.textContent='';
  if(!listings.length){showExpandedSearch(grid,homes,state);return}
  const cards=listings.slice(0,3).map(home=>createCard(home));
  if(cards.length<3)cards.push(ownerInvitation(city));
  grid.replaceChildren(...cards);
 }catch{status.textContent='We couldn’t load local rentals right now. Please try again, or search all our listings.';retry.hidden=false}
}
if(section){loadRentals();section.querySelector('.rental-retry').addEventListener('click',loadRentals)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const statObserver=new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(reduce)continue;const el=entry.target,final=el.textContent,value=Number(el.dataset.value);el.setAttribute('aria-label',final);const start=performance.now();function frame(now){const t=Math.min((now-start)/850,1);el.textContent=(el.dataset.money==='true'?'$':'')+Math.round(value*(1-(1-t)**3)).toLocaleString('en-US');if(t<1)requestAnimationFrame(frame);else el.textContent=final}requestAnimationFrame(frame)}},{threshold:.5});
document.querySelectorAll('.city-stat').forEach(el=>statObserver.observe(el));
