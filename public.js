(()=>{
'use strict';
const pages=[...document.querySelectorAll('[data-page]')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function route(){
  const hash=location.hash.slice(1)||'home';
  if(hash==='main')return;
  const isJourney=hash==='journey'||hash.startsWith('journey-')||hash==='mini-lesson';
  let name=isJourney?'home':hash.startsWith('faq-')?'faq':hash;
  if(!pages.some(p=>p.dataset.page===name))name='home';
  for(const p of pages)p.hidden=p.dataset.page!==name;
  for(const a of document.querySelectorAll('.navlinks a')){
    if(a.getAttribute('href')==='#'+(isJourney?'journey':name))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  window.dispatchEvent(new Event('asterwhy:route'));
  if(isJourney||hash.startsWith('faq-'))requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'}));
  else window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',route);route();
document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{document.querySelector('#answer').textContent=b.dataset.answer==='yes'?'Exactly. 3/4 = 9/12, while 2/3 = 8/12.':'Compare the bars: 3/4 is nine twelfths and 2/3 is eight twelfths.';}));
document.querySelector('#faqsearch')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let count=0;for(const group of document.querySelectorAll('.faq-group')){let n=0;for(const d of group.querySelectorAll('details')){d.hidden=!!q&&!d.textContent.toLowerCase().includes(q);if(!d.hidden){n++;if(q)d.open=true;}}group.hidden=!n;count+=n;}document.querySelector('#faqcount').textContent=q?count+' matching questions':'';});
})();
