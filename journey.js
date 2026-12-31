(()=>{
'use strict';
const section=document.querySelector('.journey'),view=section?.querySelector('.journey-visual');
if(!section||!view)return;
const steps=[...section.querySelectorAll('[data-journey-step]')],scenes=[...section.querySelectorAll('[data-journey-scene]')],chapters=[...section.querySelectorAll('[data-chapter]')],header=document.querySelector('.top');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 680px)');
let raf=0,lastIndex=-1,lastHeader=-1;
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const ease=t=>t*t*(3-2*t);
function update(){
  raf=0;if(section.getClientRects().length===0)return;
  // Three layout reads, then batched compositor transforms. No animation loop when still.
  const h=window.innerHeight,head=header?.getBoundingClientRect().height||76;
  if(head!==lastHeader){section.style.setProperty('--header-h',head+'px');lastHeader=head;}
  const bounds=steps.map(el=>el.getBoundingClientRect());
  const focus=mobile.matches ? Math.min(h*.75,h*.5+view.clientHeight*.28) : (h+head)*.5;
  const centers=bounds.map(r=>r.top+r.height*.5);
  let value=0;
  if(focus>=centers[centers.length-1])value=centers.length-1;
  else if(focus>centers[0]){
    for(let i=0;i<centers.length-1;i++)if(focus>=centers[i]&&focus<centers[i+1]){
      const t=clamp((focus-centers[i])/Math.max(1,centers[i+1]-centers[i]));value=i+t;break;
    }
  }
  const active=Math.round(value),base=Math.floor(value),blend=ease(clamp((value-base-.27)/.46)),phase=reduced.matches?active:base+blend;
  view.classList.add('is-enhanced');
  scenes.forEach((scene,i)=>{
    const delta=i-phase,w=clamp(1-Math.abs(delta));
    scene.style.setProperty('--opacity',w.toFixed(3));
    scene.style.setProperty('--visibility',w>.001?'visible':'hidden');
    scene.style.setProperty('--translate',(reduced.matches?0:clamp(delta,-1,1)*30).toFixed(2)+'px');
    scene.style.setProperty('--scene-scale',(1-(reduced.matches?0:Math.min(1,Math.abs(delta))*.028)).toFixed(4));
    scene.style.setProperty('--local',(reduced.matches?1:clamp(1-Math.abs(i-value)*.6)).toFixed(3));
  });
  section.style.setProperty('--journey-progress',(value/Math.max(1,steps.length-1)).toFixed(3));
  if(active!==lastIndex){
    chapters.forEach((a,i)=>i===active?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'));
    lastIndex=active;
  }
}
function queue(){if(!raf)raf=requestAnimationFrame(update);}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
addEventListener('asterwhy:route',queue);addEventListener('hashchange',queue);
reduced.addEventListener?.('change',queue);mobile.addEventListener?.('change',queue);
if('ResizeObserver'in window)new ResizeObserver(queue).observe(section);
queue();
})();
