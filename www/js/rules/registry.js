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
