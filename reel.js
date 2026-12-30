(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const {FPS,LAST,plate,at,puzzles,parse,hash,clamp,seconds}=window.REEL_TIME;
const data=window.YEAR_REEL;
const video=$('#strip'), slider=$('#time'), play=$('#play'), ruler=$('.ruler');
const fields=['#play','#reset','#share','#time','#close','#films'];
const answers=Array(data.length).fill(-1);
const views=[], images=new Map();
let language='en',words=window.REEL_TEXT.en;
let frame=150, focus=-1, touched=false, fallback=false;
let active=false, autoplayStart=0, target=null, intent=0, alternateTimer=0;
let callback=null, timer=0, lastWhole=-1, lastPaint=null;
const set=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const label=(el,msg)=>el.setAttribute('aria-label',msg);
const icon=s=>'<svg aria-hidden="true" class="line"><use href="#i-'+s+'"/></svg>';
const solved=i=>answers[i]===puzzles[i].correct;
const viewLabel=i=>words.open+' '+words.games[i].title+(solved(i)?'. '+words.solved:'');
const names=()=>words.games.map(g=>g.title);
const clip=()=>words.games[focus];

for(let i=0;i<=10;i++){
 const item=document.createElement('span');
 item.textContent=i;item.style.left=(i*10)+'%';
 $('.numbers').append(item);
}
data.forEach(({checked},i)=>{
 const node=document.createElement('section'), button=document.createElement('button');
 button.className='film';button.type='button';
 node.innerHTML='<span class="plate"><canvas role="img" width="432" height="768"></canvas></span>'+
  '<span class="filmName"><span></span>'+icon('more')+'</span>'+
  '<span class="filmInfo"><span class="metric"></span><span class="mono">'+checked+' UTC</span></span>';
 const canvas=node.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false});
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const parts={node,button,canvas,ctx,metric:node.querySelector('.metric'),name:node.querySelector('.filmName span')};
 views.push(parts);
 button.append(...node.childNodes);$('#films').append(button);
 button.addEventListener('click',()=>open(i));
});
function draw(source,n){
 const width=(source.videoWidth||source.naturalWidth)/data.length;
 const height=source.videoHeight||source.naturalHeight;
 if(!width||!height)return;
 for(const [i,{ctx,canvas}] of views.entries()){
  ctx.drawImage(source,i*width,0,width,height,0,0,canvas.width,canvas.height);
  canvas.dataset.frame=n;
 }
 lastPaint=n;
 $('#archive').classList.remove('waiting');
}
function still(n){
 if(!images.has(n)){
  const img=new Image();
  img.decoding='async';
  img.onload=()=>{if(frame===n&&(!active||fallback||lastPaint===null))draw(img,n)};
  img.onerror=()=>{if(frame===n){$('#plain').hidden=false;set($('#plain'),words.missing)}};
  images.set(n,img);
  img.src='media/s'+String(n/FPS).padStart(2,'0')+'.webp';
 }
 const img=images.get(n);
 if(img.complete&&img.naturalWidth)draw(img,n);
}
function display(n){
 frame=clamp(n);
 $('#archive').classList.toggle('waiting',lastPaint!==frame);
 slider.value=String(frame);
 slider.setAttribute('aria-valuetext',frame?words.live(+(frame/FPS).toFixed(2)):words.start);
 ruler.style.setProperty('--p',(frame/LAST*100)+'%');
 set($('.counter b'),seconds(frame));
 views.forEach(({metric,canvas},i)=>{
  const g=words.games[i], event=at(i,frame);
  set(metric,g.metric(event));
  if(!active||lastWhole!==Math.floor(frame/FPS))label(canvas,g.read(event));
 });
 lastWhole=Math.floor(frame/FPS);
 $$('#bookmarks button').forEach(b=>b.classList.toggle('active',frame===+b.value));
}
function renderPlay(){
 const title=active?words.pause:!touched||frame===0||frame===LAST?words.play:words.resume;
 label(play,title);play.title=title;
 $('#play use').setAttribute('href',active?'#i-pause':'#i-play');
}
function cancelFrame(){
 if(callback!==null){
  if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(callback);
  else cancelAnimationFrame(callback);
  callback=null;
 }
}
function pause(){
 ++intent;active=false;
 cancelFrame();
 clearTimeout(alternateTimer);
 video.pause();renderPlay();
}
function decodeAt(n){
 if(fallback||!video.src||video.readyState<1)return;
 if(n==null)return;
 const time=(n+0.08)/FPS;
 if(Math.abs(video.currentTime-time)>0.0004)video.currentTime=time;
 else if(video.readyState>=2&&!video.seeking&&!active){
  draw(video,n);target=null;
 }
}
function initDecoder(){
 if(!video.src)video.src='media/day.mp4';
}
function move(n){
 pause();touched=true;
 n=fallback?plate(n):clamp(n);
 display(n);renderPlay();
 if(n%FPS===0){
  target=null;still(n);
 }else{
  target=n;initDecoder();
  if(video.readyState>=1)decodeAt(n);
  else video.load();
 }
}
function nextFrame(id){
 if(!active||id!==intent||fallback)return;
 const paint=(time,info)=>{
  callback=null;
  if(!active||id!==intent||fallback)return;
  if(!video.seeking&&video.readyState>=2){
   const n=clamp(info?info.mediaTime*FPS:Math.floor(video.currentTime*FPS+0.0001));
   if(n>=autoplayStart&&n>=frame){
    draw(video,n);display(n);
   }
  }
  nextFrame(id);
 };
 callback=video.requestVideoFrameCallback?video.requestVideoFrameCallback(paint):requestAnimationFrame(paint);
}
function slides(){
 clearTimeout(alternateTimer);
 if(!active||!fallback)return;
 if(frame===LAST){move(LAST);return}
 alternateTimer=setTimeout(()=>{
  if(!active||!fallback)return;
  display(Math.min(LAST,frame+FPS));still(frame);slides();
 },1000);
}
function noMovie(){
 if(fallback)return;
 cancelFrame();video.pause();target=null;
 fallback=true;slider.step=String(FPS);
 $('#plain').hidden=false;set($('#plain'),words.unavailable);
 display(plate(frame));still(frame);renderPlay();
 if(active)slides();
}
function start(){
 const n=(!touched||frame===LAST)?0:frame;
 const id=++intent;
 touched=active=true;autoplayStart=n;target=null;
 display(n);renderPlay();
 if(n%FPS===0)still(n);
 if(fallback){slides();return}
 if(!video.canPlayType('video/mp4')){noMovie();return}
 initDecoder();
 if(video.readyState>=1)decodeAt(n);
 const attempt=video.play();
 nextFrame(id);
 if(attempt)attempt.catch(err=>{
  if(intent!==id||!active||fallback)return;
  if(err.name==='AbortError')pause();
  else noMovie();
 });
}
function toggle(){
 if(active)move(frame);
 else start();
}
video.addEventListener('loadedmetadata',()=>{if(!fallback)decodeAt(active?autoplayStart:target)});
video.addEventListener('seeked',()=>{
 if(fallback||active||target===null||video.seeking||target!==frame)return;
 if(Math.abs(video.currentTime*FPS-target)>.75)return;
 draw(video,target);target=null;
});
video.addEventListener('ended',()=>{if(active&&!fallback)move(LAST)});
video.addEventListener('error',noMovie);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)move(frame)});
function progress(){
 let n=0;
 views.forEach(({button},i)=>{
  const ok=solved(i);
  n+=Number(ok);
  $$('.four i')[i].classList.toggle('won',ok);
  button.classList.toggle('done',ok);
  label(button,viewLabel(i));
  const use=(focus===i?$('#focus'):button).querySelector('use');
  if(use)use.setAttribute('href',ok?'#i-mark':'#i-more');
 });
 set($('#score'),words.total(n));
 $('#fresh').hidden=answers.every(x=>x<0);
}
function feedback(){
 if(focus===-1)return;
 const answer=answers[focus], ok=solved(focus);
 $$('#options button').forEach((b,i)=>{
  b.className=answer===i?(ok?'correct':'wrong'):'';
  b.setAttribute('aria-pressed',String(i===answer));
 });
 const msg=$('#answer');
 msg.classList.toggle('yes',ok);
 set(msg,(ok?'✓ ':'')+(answer===-1?words.hint:clip().replies[answer]));
 const proof=$('#proof');
 proof.hidden=ok||answer===-1;
 if(!proof.hidden){
  const t=puzzles[focus].proof[answer];
  proof.value=String(t*FPS);
  set($('#proof span'),words.compare+' '+t+' '+words.unit);
 }
}
function article(){
 if(focus===-1)return;
 const g=clip(),row=data[focus];
 set($('#itemno'),'0'+(focus+1)+' / 04  ·  '+words.check+' '+row.checked+' UTC');
 set($('#heading'),g.title);
 set($('#reflection'),g.essay);set($('#question'),g.ask);
 $('#original').href=row.url;
 set($('#next span'),names()[(focus+1)%data.length]);
 label($('#next'),words.next+' · '+$('#next span').textContent);
 $('#bookmarks').replaceChildren();
 puzzles[focus].marks.forEach(s=>{
  const b=document.createElement('button');
  b.type='button';b.innerHTML=icon('clock')+'<span>'+words.watch+'</span> '+s+' '+words.unit;
  label(b,words.cues+' '+s+' '+words.unit);b.value=String(s*FPS);
  b.addEventListener('click',()=>{
   move(s*FPS);
   const area=$('#focus').getBoundingClientRect();
   if(area.top<$('#deck').offsetHeight-3)$('#archive').scrollIntoView({block:'start'});
  });
  $('#bookmarks').append(b);
 });
 $('#options').replaceChildren();
 g.options.forEach((opt,i)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=opt;
  b.addEventListener('click',()=>{
   answers[focus]=i;feedback();progress();
  });
  $('#options').append(b);
 });
 feedback();
}
function open(i,scroll=true){
 if(active)move(frame);
 const prev=focus;
 if(prev!==-1)views[prev].button.append(...$('#focus').childNodes);
 focus=i;
 $('#films').hidden=focus!==-1;
 $('#details').hidden=focus===-1;
 if(i!==-1){
  $('#focus').append(...views[i].button.childNodes);
  article();
 }
 display(frame);progress();renderPlay();
 if(!scroll)return;
 if(focus!==-1){
  $('#heading').focus({preventScroll:true});
  $('#archive').scrollIntoView({block:'start'});
 }else{
  views[Math.max(prev,0)].button.focus({preventScroll:true});
  if(prev>=2&&matchMedia('(max-width:790px)').matches)views[prev].button.scrollIntoView({block:'center'});
  else $('#archive').scrollIntoView({block:'start'});
 }
}
function translate(){
 document.documentElement.lang=language;words=window.REEL_TEXT[language];
 $$('[data-t]').forEach(n=>{n.innerHTML=words[n.dataset.t]});
 set($('#language'),words.alt);
 $('#language').lang=language==='en'?'uk':'en';
 label($('#language'),words.sw);
 fields.forEach(k=>{
  const el=$(k);const t=words[el.id];label(el,t);if(el.tagName==='BUTTON')el.title=t;
 });
 set($('.counter small'),words.unit);
 if(fallback)set($('#plain'),words.unavailable);
 views.forEach(({name,button},i)=>{
  set(name,names()[i]);label(button,viewLabel(i));
 });
 const list=data.map((row,i)=>'<li><a target="_blank" rel="noopener noreferrer" href="'+row.url+'">'+names()[i]+'</a> · '+row.checked+' UTC</li>').join('');
 $('#credits').innerHTML='<p>'+words.why+'</p><p>'+words.timeline+'</p><ol>'+list+'</ol><p>'+words.how+'</p><p>'+words.tech+'</p><p>'+words.ai+'</p>';
 article();progress();display(frame);renderPlay();
}
function notice(t){
 clearTimeout(timer);set($('#toast'),t);
 timer=setTimeout(()=>set($('#toast'),''),3300);
}
async function share(){
 if(active)move(frame);
 const h=hash(focus,frame);
 try{history.replaceState(null,'',h)}catch{location.hash=h}
 if(location.protocol==='file:'){notice(words.local);return}
 try{await navigator.clipboard.writeText(location.href);notice(words.copied)}
 catch{notice(words.address)}
}
function readFragment(){
 const scene=parse(location.hash);
 if(scene){move(scene.n);open(scene.focus,scene.focus!==-1);return}
 if(!location.hash){open(-1,false);move(150);touched=false;renderPlay()}
}
function about(){
 if(active)move(frame);
 $('#aboutDialog').showModal();$('#aboutDialog').scrollTop=0;
}
slider.addEventListener('input',()=>move(+slider.value));
$('#share').addEventListener('click',share);
play.addEventListener('click',toggle);
$('#reset').addEventListener('click',()=>move(0));
$('#language').addEventListener('click',()=>{language=language==='en'?'uk':'en';translate()});
$('#back').addEventListener('click',()=>open(-1));
$('#proof').addEventListener('click',()=>{
 const cue=$('#bookmarks button[value="'+$('#proof').value+'"]');
 cue.click();
 cue.focus({preventScroll:true});
});
$('#next').addEventListener('click',()=>open((focus+1)%data.length));
$('#fresh').addEventListener('click',()=>{
 answers.fill(-1);feedback();progress();
 if(focus!==-1)$('#options button').focus({preventScroll:true});else play.focus({preventScroll:true});
});
$('#about').addEventListener('click',about);
$('#provenance').addEventListener('click',about);
$('#close').addEventListener('click',()=>$('#aboutDialog').close());
$('#aboutDialog').addEventListener('click',e=>{if(e.target===$('#aboutDialog')){
 const {left,right,top,bottom}=$('#aboutDialog').getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)$('#aboutDialog').close();
}});
window.addEventListener('hashchange',readFragment);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('#aboutDialog').open)return;
 if(e.code==='Escape'&&focus!==-1){e.preventDefault();open(-1);return}
 if(e.code==='Space'&&!e.target.closest('button,a')){
  e.preventDefault();if(!e.repeat)toggle();return;
 }
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();move(frame+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey&&!fallback?1:FPS));
 }
});
translate();still(150);readFragment();
})();

