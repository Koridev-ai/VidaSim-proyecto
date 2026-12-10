function crimeLabel(){return S.jail&&S.jail.kind==='menores'?'el centro de menores':'prisión'}
function behLabel(b){return b>=4?'ejemplar':b>=2?'buena':b>=0?'regular':'mala'}
function commitCrime(id){
  const c=CRIMES[id];
  const pc=Math.min(0.9,c.catch+(S.criminal?0.1:0)+((S.heat||0)>0?0.15:0)+((S.parole||0)>0?0.1:0));
  if(Math.random()>=pc){
    const m=rnd(c.loot[0],c.loot[1]);
    S.heat=Math.max(S.heat||0,c.sev>=2?2:1);
    return {fx:{dinero:m,felicidad:3},msg:'Lo lograste ('+c.n+'): te llevaste '+fmt(m)+' sin que te atraparan.'};
  }
  queue.push(trialEvent(c));
  return {fx:{felicidad:-8},msg:'Te arrestaron por '+c.n+'. Debes presentarte ante el juez.'};
}

function trialEvent(c){
  const cost=1500*c.sev;
  const ch=[{t:'Defenderte con un abogado de oficio',fx:{},msg:'',run:()=>verdict(c,'oficio',0)}];
  if(S.money>=cost)ch.push({t:'Contratar un buen abogado ('+fmt(cost)+')',fx:{},msg:'',run:()=>verdict(c,'privado',cost)});
  ch.push({t:'Declararte culpable para negociar la pena',fx:{},msg:'',run:()=>verdict(c,'culpable',0)});
  return {text:'Te llevan a juicio por '+c.n+'.'+(S.criminal?' Tus antecedentes pesan en tu contra.':'')+((S.parole||0)>0?' Además estás en libertad condicional.':'')+' ¿Cómo afrontas el juicio?',ch:ch};
}

function verdict(c,mode,cost){
  const minor=S.age<18;
  if(cost)applyFx({dinero:-cost});
  const pa=(mode==='privado'?0.4:mode==='oficio'?0.15:0)-0.06*(S.convs||0)-0.03*(c.sev-1);
  if(Math.random()<pa){
    applyFx({felicidad:6});
    S.heat=0;
    return 'El juez te absolvió por falta de pruebas. Sales libre del tribunal.';
  }
  const base=[0,0.4,1.5,4,8][c.sev]*(0.6+Math.random()*0.9);
  let mult=1;
  if((S.convs||0)>=1)mult*=1.5;
  if((S.parole||0)>0)mult*=1.5;
  if(mode==='culpable')mult*=0.6;
  if(mode==='privado')mult*=0.75;
  if(minor)mult*=0.5;
  const y=Math.min(15,Math.round(base*mult));
  if(y<1)return probation(c,minor);
  return goToJail(c,y,minor,false);
}

function probation(c,minor){
  const fine=rnd(200,800)*c.sev;
  applyFx({dinero:-fine,felicidad:-6});
  S.convs=(S.convs||0)+1;
  S.clean=0;
  S.heat=0;
  if(minor&&c.sev<=2)return 'El juez te impuso una multa de '+fmt(fine)+' y trabajo comunitario. Tu expediente de menor queda sellado.';
  S.criminal=true;
  if(!minor)S.parole=Math.max(S.parole||0,2);
  return 'Te condenaron a pagar '+fmt(fine)+(minor?'.':' y a 2 años de libertad condicional.')+' El delito queda en tus antecedentes.';
}

function goToJail(c,y,minor,viol){
  S.jail={left:y,tot:y,beh:0,crime:c.n,kind:minor?'menores':'prision'};
  if(!viol)S.convs=(S.convs||0)+1;
  if(viol||!(minor&&c.sev<=2))S.criminal=true;
  S.prisoned=true;
  S.clean=0;
  S.heat=0;
  S.parole=0;
  const parts=[];
  if(S.job){parts.push('perdiste tu trabajo como '+S.job.n);S.job=null}
  if(S.uni){parts.push('tuviste que abandonar la universidad');S.uni=false}
  const q=partner();
  if(q&&Math.random()<Math.min(0.85,0.1+0.2*y)){
    S.people=S.people.filter(x=>x!==q);
    parts.push(q.name+' te dejó');
  }
  S.people.forEach(p=>{
    if(!p.alive||PARTNER_ROLES.includes(p.role))return;
    p.rel=clamp(p.rel-(p.role==='Amigo'?rnd(10,25):rnd(5,15)));
  });
  applyFx({felicidad:-15,salud:-3});
  tl('Te condenaron a '+yrs(y)+' de '+(minor?'internamiento':'prisión')+'.');
  return 'Te condenaron a '+yrs(y)+(minor?' en un centro de menores':' de prisión')+' por '+c.n+'.'+(parts.length?' Además '+parts.join(' y ')+'.':'');
}

function prisonEvent(){
  const fam=S.people.filter(p=>p.alive&&['Madre','Padre','Abuela','Abuelo','Hermano','Hermana'].indexOf(p.role)>=0);
  const opts=[];
  opts.push(()=>({text:'Un grupo del patio te propone unirte a ellos a cambio de protección.',ch:[
    {t:'Unirte al grupo',fx:{felicidad:1,salud:-2},msg:'Tienes protección, pero tu conducta empeora y te llenas de problemas.',run:()=>{if(S.jail){S.jail.beh-=2;S.jail.left++}}},
    {t:'Rechazarlo',p:0.7,ok:{fx:{},msg:'Te dejaron en paz.'},ko:{fx:{salud:-8,felicidad:-3},msg:'Te golpearon por negarte.'}}]}));
  opts.push(()=>({text:'La prisión abre un taller de oficios y un programa de estudios.',ch:[
    {t:'Estudiar',fx:{inteligencia:rnd(3,6),felicidad:1},msg:'Aprovechaste el programa de estudios.',run:()=>{if(S.jail)S.jail.beh++}},
    {t:'Trabajar en el taller',fx:{dinero:rnd(100,400),felicidad:1},msg:'Ganaste algo de dinero y aprendiste un oficio.',run:()=>{if(S.jail)S.jail.beh++}},
    {t:'No participar',fx:{felicidad:-2},msg:'Dejaste pasar el año sin hacer nada.'}]}));
  if(fam.length){
    const f=pick(fam);
    opts.push(()=>({text:'Tu '+f.role.toLowerCase()+' '+f.name+' viene a visitarte.',ch:[
      {t:'Recibirlo con gusto',fx:{felicidad:6},msg:'La visita te dio fuerzas.',run:()=>{f.rel=clamp(f.rel+10)}},
      {t:'Negarte a verlo por vergüenza',fx:{felicidad:-4},msg:'Preferiste no verlo y la relación se enfrió.',run:()=>{f.rel=clamp(f.rel-10)}}]}));
  }
  opts.push(()=>({text:'Estalla una pelea en el patio y te quedas en medio.',ch:[
    {t:'Alejarte de inmediato',p:0.8,ok:{fx:{},msg:'Te apartaste a tiempo y no pasó nada.'},ko:{fx:{salud:-6},msg:'Te alcanzaron algunos golpes al salir.'}},
    {t:'Meterte en la pelea',fx:{salud:-8,felicidad:2},msg:'Peleaste y te añadieron tiempo a la condena.',run:()=>{if(S.jail){S.jail.left++;S.jail.beh-=2}}}]}));
  opts.push(()=>({text:'La dirección ofrece un programa de rehabilitación a los internos.',ch:[
    {t:'Participar',fx:{felicidad:3},msg:'Participaste y tu conducta mejoró.',run:()=>{if(S.jail)S.jail.beh+=2}},
    {t:'No participar',fx:{},msg:'Preferiste mantenerte al margen.'}]}));
  return pick(opts)();
}

function paroleHearing(){
  const j=S.jail;
  return {text:'Tienes una audiencia de libertad condicional. Tu conducta ha sido '+behLabel(j.beh)+'.',ch:[
    {t:'Presentar tu caso',p:clamp(0.25+0.12*j.beh,0.1,0.85),ok:{fx:{felicidad:8},msg:'',run:()=>release(true)},ko:{fx:{felicidad:-5},msg:'Denegaron tu solicitud. Podrás intentarlo de nuevo.'}},
    {t:'No presentarte',fx:{},msg:'Decidiste cumplir la condena completa.'}]};
}

function reinsertJob(){
  const L=JOBS.map((j,i)=>({j:j,i:i})).filter(x=>x.j.e<=1&&!x.j.clean);
  if(!L.length)return 'El programa no logró colocarte este año.';
  const x=pick(L);
  hire(x.i);
  tl('Empezaste a trabajar como '+S.job.n+'.');
  return 'El programa te consiguió trabajo como '+S.job.n+'. Ganas '+fmt(S.job.s)+' al año.';
}

function reinsertionEvent(){
  return {text:'Cumpliste tu condena y vuelves a la calle. Empezar de nuevo no será fácil con antecedentes, pero hay caminos.',ch:[
    {t:'Inscribirte en un programa de reinserción laboral',p:0.7,ok:{fx:{felicidad:6},msg:'',run:()=>reinsertJob()},ko:{fx:{felicidad:-3},msg:'El programa no tenía cupos este año. Tendrás que buscar por tu cuenta.'}},
    {t:'Buscar trabajo por tu cuenta',fx:{felicidad:-1},msg:'Los antecedentes te cerrarán varias puertas, pero seguirás intentándolo.'},
    {t:'Volver con tus antiguos contactos',fx:{dinero:rnd(500,2500),felicidad:2},msg:'Conseguiste dinero rápido, pero la policía te vigila de cerca.',run:()=>{S.heat=3}}]};
}

function release(early){
  const j=S.jail;
  const minor=j.kind==='menores';
  const served=early?j.tot-Math.max(0,j.left):j.tot;
  delete S.jail;
  S.parole=minor?0:(early?Math.max(2,j.left):2);
  S.prisoned=true;
  S.clean=0;
  S.heat=0;
  const t='Saliste de '+(minor?'el centro de menores':'prisión')+' tras '+yrs(Math.max(1,served))+(early?' por buena conducta':'')+'.';
  log(t);
  tl(t);
  queue.push(reinsertionEvent());
  return t+' Es hora de reconstruir tu vida.';
}

function jailYear(){
  const j=S.jail;
  if(!j)return;
  j.left--;
  applyFx({felicidad:j.beh>=3?-2:-5,salud:-1});
  if(j.left<=0){release(false);return}
  log('Sigues en '+crimeLabel()+'. Te quedan '+yrs(j.left)+' de condena.');
  if(j.beh>=2&&j.tot>=3&&j.left<=Math.ceil(j.tot/2)&&Math.random()<0.6)queue.push(paroleHearing());
  else queue.push(prisonEvent());
}

function paroleCheck(){
  return {text:'Tienes cita con tu oficial de libertad condicional.',ch:[
    {t:'Asistir y cumplir las condiciones',fx:{felicidad:-1},msg:'Todo en orden. El oficial anotó tu buen comportamiento.'},
    {t:'Faltar a la cita',p:0.55,ok:{fx:{},msg:'Nadie notó tu ausencia, esta vez.'},ko:{fx:{felicidad:-6},msg:'',run:()=>'Revocaron tu libertad condicional. '+goToJail({n:'violar tu libertad condicional',sev:1},1,S.age<18,true)}}]};
}

function paroleYear(){
  if(S.jail||!(S.parole>0))return;
  S.parole--;
  if(S.parole<=0){log('Terminó tu libertad condicional.');return}
  if(Math.random()<0.4)queue.push(paroleCheck());
}

function recordYear(){
  if(S.heat>0)S.heat--;
  if(!S.criminal||S.jail||S.parole>0)return;
  S.clean=(S.clean||0)+1;
  if(S.clean>=(S.prisoned?15:8)){
    S.criminal=false;
    S.prisoned=false;
    S.clean=0;
    log('Pasaron los años sin problemas y tus antecedentes penales fueron cancelados.');
    tl('Tus antecedentes penales fueron cancelados.');
  }
}

system({id:'crimen',order:100,
  year:()=>{paroleYear();jailYear();recordYear()},
  causes:[[201,add=>{
    const crimes=['steal','car','scam','deal','bank'].reduce((n,k)=>n+(acts()[k]||0),0);
    if(S.age>=16&&S.criminal&&crimes>=2)add('un ajuste de cuentas',Math.min(0.02,0.004*crimes));
    if(S.jail){
      add('una pelea en la cárcel',Math.max(0.01,0.04-0.006*S.jail.beh));
      add('una infección en prisión',0.01);
    }
  }]],
  score:[[70,()=>S.criminal&&['Antecedentes',-10]],[80,()=>S.prisoned&&['Paso por prisión',-5]]],
  titles:[[40,()=>S.criminal&&(acts().steal||0)>=2&&byG('El delincuente','La delincuente')]]
});
