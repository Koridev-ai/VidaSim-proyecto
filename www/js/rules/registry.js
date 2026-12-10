const SYSTEMS=[];
function system(def){
  SYSTEMS.push(def);
  SYSTEMS.sort((a,b)=>a.order-b.order);
}
function runYear(){
  for(const s of SYSTEMS){
    const cause=s.year&&s.year();
    if(cause)return cause;
  }
  return null;
}
function gather(key){
  return SYSTEMS.flatMap(s=>s[key]||[]);
}
function ranked(key){
  return gather(key).sort((a,b)=>a[0]-b[0]);
}
function allAch(){
  return ACH.concat(gather('ach'));
}
function extraCauses(){
  const L=[],add=(n,p)=>{if(p>0)L.push([n,p])};
  ranked('causes').forEach(x=>x[1](add));
  return L;
}
function lifeScore(){
  const parts=ranked('score').map(x=>x[1]()).filter(Boolean);
  return {tot:Math.max(0,parts.reduce((n,x)=>n+x[1],0)),parts:parts};
}
function lifeTitle(sc){
  for(const x of ranked('titles')){
    const t=x[1](sc);
    if(t)return t;
  }
  return 'Una vida corriente';
}
