const MIGRATIONS=[
  s=>{
    if(s.jailUntil===undefined)return;
    s.jail={left:Math.max(1,s.jailUntil-s.age),tot:1,beh:0,crime:'robo',kind:'prision'};
    s.prisoned=true;
    delete s.jailUntil;
  },
  s=>{
    if(s.age<16&&!s.job&&s.money<0)s.money=0;
    if(s.notas===undefined)s.notas=s.age>=6?clamp(Math.round(s.stats.inteligencia*0.7)):null;
    if(s.studyYr===undefined)s.studyYr=false;
    if(!s.exp)s.exp={};
    if(!s.deg)s.deg={};
    if(s.gpa===undefined)s.gpa=s.edu>=3?(s.notas!==null?s.notas:s.stats.inteligencia):null;
    if(!s.ugr)s.ugr=[];
    if(s.career===undefined)s.career=null;
    if(s.repeat===undefined)s.repeat=false;
    if(s.tuit===undefined)s.tuit=6000;
  },
  s=>{
    if(s.gp)return;
    s.gp=true;
    const mom=s.people.find(p=>p.alive&&p.role==='Madre');
    const dad=s.people.find(p=>p.alive&&p.role==='Padre');
    if(dad)grandparentsOf(dad,s.surname).forEach(p=>s.people.push(p));
    if(mom)grandparentsOf(mom,pick(nat.sn)).forEach(p=>s.people.push(p));
  },
  s=>{
    if(!s.job||s.job.k!==undefined)return;
    const k=JOBS.findIndex(j=>j.n===s.job.n);
    s.job=k<0?null:{n:JOBS[k].r[0][0],s:JOBS[k].r[0][1],k:k,r:0,y:0};
  }
];
const SAVE_V=MIGRATIONS.length;
function migrate(){
  for(let v=S.v||0;v<SAVE_V;v++)MIGRATIONS[v](S);
  S.v=Math.max(S.v||0,SAVE_V);
}
