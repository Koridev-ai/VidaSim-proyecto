const heirsOf=s=>s&&s.dead?s.people.filter(p=>p.alive&&(p.role==='Hijo'||p.role==='Hija')):[];
const shareOf=s=>Math.floor(Math.max(0,s.money)/Math.max(1,heirsOf(s).length));

function heirButtons(s){
  return heirsOf(s).map(p=>'<button class="btn" data-act="heir" data-id="'+p.id+'">Continuar como '+esc(p.fn)+', tu '+p.role.toLowerCase()+' ('+p.age+') · hereda '+fmt(shareOf(s))+'</button>').join('');
}

function startHeir(id){
  const old=S&&S.dead?S:load();
  const kid=heirsOf(old).find(p=>p.id===id);
  if(!kid)return;
  nat=natOf(old.country);
  const money=shareOf(old),a=kid.age,gen=(old.gen||1)+1;
  const mix=v=>Math.round((v+rnd(25,100))/2);
  const as=(p,m,f)=>Object.assign({},p,{role:p.g==='f'?f:m});
  const me={id:'d'+Date.now().toString(36),name:old.name+' '+old.surname,fn:old.name,role:old.g==='f'?'Madre':'Padre',g:old.g,age:old.age,rel:90,av:old.av,alive:false};
  const people=[me];
  old.people.forEach(p=>{
    if(!p.alive||p.id===id)return;
    if(PARTNER_ROLES.includes(p.role)){if(p.age>=a+16)people.push(as(p,'Padre','Madre'))}
    else if(p.role==='Hijo'||p.role==='Hija')people.push(as(p,'Hermano','Hermana'));
    else if(p.role==='Madre'||p.role==='Padre')people.push(as(p,'Abuelo','Abuela'));
  });
  old.people.filter(p=>p.pid===id&&p.alive).forEach(p=>people.push(Object.assign(as(p,'Hijo','Hija'),{pid:undefined,of:undefined,rel:80})));
  const intel=mix(old.stats.inteligencia);
  const notas=a>=6?clamp(Math.round(intel*0.7)+(a>=18?rnd(0,15):0)):null;
  S={
    name:kid.fn,surname:old.surname,g:kid.g,country:old.country,age:a,gen:gen,
    stats:{salud:rnd(60,95),felicidad:rnd(40,70),inteligencia:intel,belleza:mix(old.stats.belleza)},
    money:money,edu:a<18?0:notas>=BACH_MIN?2:1,uni:false,uniYears:0,tuit:6000,notas:notas,studyYr:false,repeat:false,job:null,perf:50,retired:false,pension:0,criminal:false,exp:{},gpa:null,deg:{},ugr:[],career:null,
    people:people,gp:true,done:{},log:[],av:Object.assign({},kid.av,{g:kid.g}),dead:false,cause:''
  };
  if(a>=65){S.retired=true;S.pension=15000}
  else if(kid.up!==undefined){
    if(kid.studies){
      const n=Math.max(notas,60);
      S.notas=n;
      if(kid.jk===undefined){S.edu=2;S.uni=true;S.career=kid.studies;S.uniYears=Math.max(0,a-19)}
      else{S.edu=3;S.gpa=n;S.deg[kid.studies]=n}
    }
    if(kid.jk!==undefined){S.exp[kid.jk]=kid.rank+1;hire(kid.jk)}
  }
  else if(a>18){
    const open=JOBS.map((j,i)=>i).filter(i=>JOBS[i].e<=Math.min(2,S.edu)&&jobOpen(JOBS[i]));
    if(open.length)hire(pick(open));
  }
  const t='Generación '+gen+': tu '+(old.g==='f'?'madre':'padre')+' '+old.name+' falleció y heredaste '+fmt(money)+'.';
  log(t);
  tl(t);
  screen='game';tab='vida';modal=null;queue=[];pendingDie=null;
  save();render();
}
