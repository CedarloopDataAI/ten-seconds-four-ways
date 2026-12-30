// Only integer frame indices enter the UI. Never round a fractional play
// position up to a future event. Plume snapshots are labelled explicitly.
(() => {
  const games=window.YEAR_REEL;
  const FPS=30, LAST=10*FPS;
  const clamp=n=>Math.min(LAST,Math.max(0,Math.round(Number(n)||0)));
  const plate=n=>Math.round(clamp(n)/FPS)*FPS;
  const seconds=n=>(clamp(n)/FPS).toFixed(2).padStart(5,'0');
  const at=(row,n)=>{
    const events=games[row].events;
    for (let i=events.length-1;i>0;i--) if(events[i][0]<=n)return events[i];
    return events[0];
  };
  const parse=hash=>{
    const [,id,num]=/^#([a-z]+)\/(\d{1,3})$/.exec(hash)||[];
    if(!id||Number(num)>LAST)return null;
    const focus=games.findIndex(x=>x.id===id);
    return focus>=0||id==='all'?{focus,n:+num}:null;
  };
  const hash=(i,n)=>'#'+(games[i]?.id||'all')+'/'+clamp(n);
  const puzzles=[
    {marks:[5,6,9],proof:[5,6,6],correct:1},
    {marks:[2,3,4],proof:[2,3,3],correct:1},
    {marks:[0,5,10],proof:[10,5,10],correct:2},
    {marks:[1,10],proof:[1,10,1],correct:0}
  ];
  window.REEL_TIME={FPS,LAST,at,plate,seconds,clamp,hash,parse,puzzles};
})();

