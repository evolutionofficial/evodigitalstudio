const zoom=document.querySelector('dialog');
function enlarge(img){
  zoom.firstElementChild.src=img.src;
  zoom.firstElementChild.alt=img.alt;
  zoom.showModal();
}
zoom.onclick=()=>zoom.close();
$('.floor .screen').onclick=()=>enlarge($('.floor img'));
for(const group of $$('.browse')){
  const tabs=[...group.querySelectorAll('aside button')];
  const previews=[...group.querySelectorAll('.preview')];
  const img=group.querySelector('img');
  group.querySelector('.screen').onclick=()=>enlarge(img);
  tabs.forEach((tab,i)=>{
    const shots=[...previews[i].querySelectorAll('nav button')];
    shots.forEach(btn=>btn.onclick=()=>{
      shots.forEach(other=>other.setAttribute('aria-pressed',other===btn));
      img.alt=btn.textContent;
      img.src='/moon/screens/'+btn.dataset.shot+'.webp';
    });
    tab.onclick=()=>{
      tabs.forEach((other,j)=>{
        other.setAttribute('aria-pressed',i===j);
        previews[j].classList.toggle('active',i===j);
      });
      shots[0].click();
      if(innerWidth<=900)tab.scrollIntoView({block:'nearest',inline:'center'});
    };
  });
  tabs[0].click();
}
maplinks.forEach((link,i)=>link.dataset.num=i+1);
