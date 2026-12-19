
document.documentElement.classList.add('js');
var nav=document.getElementById('nav'),bar=document.getElementById('bar');
function onScroll(){
  var y=window.pageYOffset||document.documentElement.scrollTop;
  if(nav) nav.classList.toggle('scrolled',y>40);
  var h=document.documentElement.scrollHeight-window.innerHeight;
  if(bar) bar.style.width=(h>0?(y/h)*100:0)+'%';
}
window.addEventListener('scroll',onScroll,{passive:true});
onScroll();

var items=document.querySelectorAll('.reveal');
function showAll(){for(var i=0;i<items.length;i++) items[i].classList.add('in');}
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.08,rootMargin:'0px 0px -40px 0px'});
  items.forEach(function(el,i){
    if(el.getBoundingClientRect().top > window.innerHeight){ el.classList.add('below'); el.style.transitionDelay=(i%4)*70+'ms'; io.observe(el); }
  });
}else{ showAll(); }

(function(){
  var songs=[].slice.call(document.querySelectorAll('.song'));
  if(!songs.length) return;
  var cur=null, curIdx=-1;
  var pCover=document.getElementById('pCover'), pTitle=document.getElementById('pTitle'), pSub=document.getElementById('pSub');
  var pPlay=document.getElementById('pPlay'), pPrev=document.getElementById('pPrev'), pNext=document.getElementById('pNext');
  var pFill=document.getElementById('pFill'), pTrack=document.getElementById('pTrack'), pCur=document.getElementById('pCur'), pDur=document.getElementById('pDur');

  var covers={};
  [].forEach.call(document.querySelectorAll('.album'),function(a){
    var h3=a.querySelector('h3'), img=a.querySelector('.cover img');
    if(h3&&img) covers[h3.textContent.trim()]=img.getAttribute('src');
  });

  function fmt(t){ if(!isFinite(t)||t<0) t=0; var m=Math.floor(t/60), s=Math.floor(t%60); return m+':'+(s<10?'0':'')+s; }
  function nameOf(s){ var n=s.querySelector('.name'); return n?n.textContent.trim():''; }
  function albumOf(s){ var m=s.querySelector('.meta'); return m?m.textContent.split('\u00b7')[0].trim():''; }
  function durOf(s){ var m=s.querySelector('.meta'); if(!m) return 0; var mm=m.textContent.match(/(\d+):(\d{2})/); return mm?parseInt(mm[1],10)*60+parseInt(mm[2],10):0; }

  function setUI(s){
    var alb=albumOf(s);
    pTitle.textContent=nameOf(s);
    pSub.textContent='Tame Impala \u00b7 '+alb;
    var c=covers[alb];
    if(c){ pCover.src=c; pCover.alt=alb+' album cover'; }
    pDur.textContent=fmt(durOf(s));
  }
  function syncBtn(playing){
    if(playing){ pPlay.classList.add('playing'); pPlay.setAttribute('aria-label','Pause'); }
    else { pPlay.classList.remove('playing'); pPlay.setAttribute('aria-label','Play'); }
  }
  function stop(s){
    var a=s.querySelector('audio'); if(!a) return;
    a.pause(); s.classList.remove('playing');
    var pr=s.querySelector('.prog'); if(pr) pr.style.width='0%';
  }
  function playSong(s, restart){
    if(!s) return;
    if(cur && cur!==s) stop(cur);
    var a=s.querySelector('audio'); if(!a) return;
    if(restart || cur!==s) a.currentTime=0;
    var p=a.play(); if(p&&p.catch) p.catch(function(){});
    s.classList.add('playing'); cur=s; curIdx=songs.indexOf(s);
    setUI(s); syncBtn(true);
    var pr=s.querySelector('.prog'); if(pr) pr.style.width='0%';
    pFill.style.width='0%'; pCur.textContent='0:00';
  }
  function toggle(s){
    var a=s.querySelector('audio'); if(!a) return;
    if(a.paused){ playSong(s,false); }
    else { a.pause(); s.classList.remove('playing'); syncBtn(false); }
  }

  songs.forEach(function(s){
    var a=s.querySelector('audio'), btn=s.querySelector('.play'), prog=s.querySelector('.prog');
    if(!a) return;
    if(btn) btn.addEventListener('click',function(e){ e.stopPropagation(); toggle(s); });
    s.addEventListener('click',function(){ toggle(s); });
    a.addEventListener('timeupdate',function(){
      if(a.duration){
        var pct=Math.min(100,(a.currentTime/a.duration)*100);
        if(prog) prog.style.width=pct+'%';
        if(s===cur){ pFill.style.width=pct+'%'; pCur.textContent=fmt(a.currentTime); pDur.textContent=fmt(a.duration); }
      }
    });
    a.addEventListener('ended',function(){
      stop(s);
      if(s===cur){ var n=songs[(curIdx+1)%songs.length]; if(n) playSong(n,true); }
    });
  });

  pPlay.addEventListener('click',function(){
    if(!cur){ playSong(songs[0],true); return; }
    toggle(cur);
  });
  pPrev.addEventListener('click',function(){
    var i=curIdx<0?0:(curIdx-1+songs.length)%songs.length;
    playSong(songs[i],true);
  });
  pNext.addEventListener('click',function(){
    var i=curIdx<0?0:(curIdx+1)%songs.length;
    playSong(songs[i],true);
  });
  function seek(e){
    if(!cur) return;
    var a=cur.querySelector('audio'); if(!a||!a.duration) return;
    var r=pTrack.getBoundingClientRect();
    var x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
    var ratio=Math.max(0,Math.min(1,x/r.width));
    a.currentTime=ratio*a.duration;
    pFill.style.width=(ratio*100)+'%';
    pCur.textContent=fmt(a.currentTime);
  }
  pTrack.addEventListener('click',seek);

  setUI(songs[0]);
})();

