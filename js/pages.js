if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const scrub=(el,from,to,start='top 90%',end='top 35%')=>gsap.fromTo(el,from,{...to,ease:'none',scrollTrigger:{trigger:el,start,end,scrub:.6}});
  gsap.utils.toArray('[data-words]').forEach(p=>{p.innerHTML=p.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');gsap.fromTo(p.children,{opacity:.15},{opacity:1,stagger:.1,scrollTrigger:{trigger:p,start:'top 80%',end:'bottom 45%',scrub:true}})});
  gsap.utils.toArray('.reveal article').forEach((a,i)=>scrub(a,{clipPath:i%2?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0%)'}));
  gsap.utils.toArray('.stack article').forEach(a=>scrub(a,{rotationX:-35,scale:.85,transformPerspective:900},{rotationX:0,scale:1}));
  gsap.utils.toArray('.teaser').forEach(t=>scrub(t,{clipPath:'circle(15% at 50% 50%)'},{clipPath:'circle(100% at 50% 50%)'},'top bottom','top 15%'));
}
