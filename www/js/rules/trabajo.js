const jobDef=()=>JOBS[S.job.k];
const canPromote=()=>!!S.job&&S.job.r<jobDef().r.length-1;
function rankCap(){
  const r=jobDef().r,i=S.job.r;
  return i<r.length-1?Math.round(r[i+1][1]*0.95):Math.round(r[i][1]*1.25);
}
function promote(){
  const r=jobDef().r;
  S.job.r++;
  S.job.n=r[S.job.r][0];
  S.exp=S.exp||{};
  S.exp[S.job.k]=Math.max(S.exp[S.job.k]||0,S.job.r);
  S.job.s=Math.max(S.job.s,r[S.job.r][1]);
  S.job.y=0;
  tl('Te ascendieron a '+S.job.n+'.');
  return 'Te ascendieron a '+S.job.n+'. Ahora ganas '+fmt(S.job.s)+' al año.';
}
function startRank(i){
  const e=S.exp&&S.exp[i];
  return e?Math.max(0,e-1):0;
}
function hire(i){
  const j=JOBS[i],r0=startRank(i);
  S.job={n:j.r[r0][0],s:j.r[r0][1],k:i,r:r0,y:0};
  S.exp=S.exp||{};
  S.exp[i]=Math.max(S.exp[i]||0,r0);
  S.perf=55;
}
function doRetire(){
  const base=Math.round((S.job?S.job.s:20000)*0.4*(S.age<65?0.85:1));
  S.retired=true;
  S.pension=Math.max(15000,base);
  S.job=null;
  log('Te jubilaste. Recibes una pensión de '+fmt(S.pension)+' al año.');
  tl('Te jubilaste.');
}
const jobOpen=j=>S.stats.belleza>=(j.b||0)&&S.stats.inteligencia>=j.i-20;
function severance(j){
  const months=Math.min(12,Math.max(1,j.y));
  return Math.round(j.s/12*months*(S.age<18?0.5:1));
}
function clearSev(){S.sev=null}
function sevEvent(){
  const v=S.sev,a=v.amt;
  const win=Math.round(a*1.5),deal=Math.round(a*0.6),cost=Math.round(a*0.3);
  return {text:'Te despidieron de tu trabajo como '+v.n+' y la empresa se niega a pagarte tu liquidación de '+fmt(a)+'. ¿Qué haces?',ch:[
    {t:'Demandar a la empresa',p:v.fair?0.35:0.65,
      ok:{fx:{dinero:win,felicidad:6},msg:'Ganaste el juicio. La empresa tuvo que pagarte '+fmt(win)+'.',run:clearSev},
      ko:{fx:{dinero:-cost,felicidad:-6},msg:'Perdiste el juicio y tuviste que pagar '+fmt(cost)+' en gastos legales.',run:clearSev}},
    {t:'Llegar a un acuerdo',fx:{dinero:deal,felicidad:1},msg:'Negociaste con la empresa y recibiste '+fmt(deal)+' como acuerdo.',run:clearSev},
    {t:'Dejarlo pasar',fx:{felicidad:-4},msg:'Decidiste no pelear y perdiste tu liquidación.',run:clearSev}]};
}
function dismiss(fair){
  const j=S.job;
  S.job=null;
  const amt=severance(j);
  if(amt<=0)return;
  S.sev={n:j.n,amt:amt,fair:!!fair};
  queue.push(sevEvent());
}
function work(){
  if(S.jail)return;
  const a=S.age,st=S.stats;
  if(S.job){
    const mood=st.felicidad>=70?rnd(0,3):st.felicidad<35?-rnd(1,4):0;
    S.perf=clamp(S.perf+rnd(-8,6)+Math.round((st.inteligencia-50)/15)+mood);
    S.job.s=Math.min(rankCap(),Math.round(S.job.s*(S.perf>60?1.03:1.01)));
    S.job.y++;
    S.jobYears=(S.jobYears||0)+1;
    S.topRank=Math.max(S.topRank||0,S.job.r);
    const lowPerf=S.perf<15;
    if(lowPerf||Math.random()<0.03+(S.depr?0.04:0)){
      log('Te despidieron de tu trabajo como '+S.job.n+'.');
      tl('Te despidieron como '+S.job.n+'.');
      dismiss(lowPerf);
      st.felicidad=clamp(st.felicidad-8);
    }else if(canPromote()&&S.job.y>=PROMO_YEARS[S.job.r]&&S.perf>=70&&Math.random()<PROMO_VACANCY[S.job.r]){
      const rv=PROMO_RIVAL[S.job.r];
      const rival=rnd(rv[0],rv[1]);
      const mine=S.perf+Math.round((st.inteligencia-50)/10)+rnd(-6,6);
      if(mine>=rival){
        log(promote());
      }else{
        log('Se abrió una vacante para ascender, pero otro candidato la ganó. Sigues en '+S.job.n+'.');
        st.felicidad=clamp(st.felicidad-3);
      }
    }
  }
  if(!S.job&&!S.retired&&a>=21)S.idleYears=(S.idleYears||0)+1;
  if(a>=65&&!S.retired)doRetire();
}

system({id:'trabajo',order:60,
  year:()=>{work()},
  causes:[[203,add=>{
    if(S.age>=30&&(S.burnouts||0)>=1)add('un infarto por estrés laboral',Math.min(0.02,0.006*S.burnouts));
    if(S.age>=35&&(S.hardN||0)>=8)add('un infarto por exceso de trabajo',0.008);
  }]],
  score:[[30,()=>['Carrera',Math.min(60,Math.max(S.topRank||0,S.job?S.job.r:0)*10+degCount()*8+Math.round((S.jobYears||0)*0.5))]]],
  titles:[
    [10,()=>((S.hardN||0)>=8||(S.burnouts||0)>=2)&&'El workaholic'],
    [50,()=>degCount()>=2&&byG('El eterno estudiante','La eterna estudiante')],
    [100,()=>(S.idleYears||0)>=15&&byG('El bohemio','La bohemia')]
  ]
});
