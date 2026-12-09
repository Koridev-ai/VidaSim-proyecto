const $=s=>document.querySelector(s);
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const fmt=n=>(n<0?'-$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='vidasim_save';
const HKEY='vidasim_hist';
const TKEY='vidasim_theme';
const AKEY='vidasim_ach';
const THEME_BG={light:'#eef0fb',dark:'#12122a'};
const THEMES=[['auto','Automático'],['light','Claro'],['dark','Oscuro']];
const darkMQ=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
function themePref(){try{const t=localStorage.getItem(TKEY);return t==='light'||t==='dark'?t:'auto'}catch(e){return 'auto'}}
function applyTheme(){
  const p=themePref();
  const t=p==='dark'||(p==='auto'&&!!darkMQ&&darkMQ.matches)?'dark':'light';
  document.documentElement.setAttribute('data-theme',t);
  const m=document.querySelector('meta[name=theme-color]');
  if(m)m.setAttribute('content',THEME_BG[t]);
}
function themePick(){
  const cur=themePref();
  return '<div class="theme-pick"><label>Apariencia</label><div class="seg">'+THEMES.map(x=>'<button class="'+(cur===x[0]?'on':'')+'" data-act="theme" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div></div>';
}
if(darkMQ){
  const onChange=()=>{if(themePref()==='auto')applyTheme()};
  if(darkMQ.addEventListener)darkMQ.addEventListener('change',onChange);
  else if(darkMQ.addListener)darkMQ.addListener(onChange);
}
applyTheme();
const SL={salud:'Salud',felicidad:'Felicidad',inteligencia:'Mente',belleza:'Belleza'};
const PARTNER_ROLES=['Pareja','Esposo','Esposa'];
const BACH_MIN=50;
const ROLE_ORDER=['Esposo','Esposa','Pareja','Hijo','Hija','Nieto','Nieta','Madre','Padre','Hermano','Hermana','Abuelo','Abuela','Amigo'];

let S=null;
let screen='home';
let tab='vida';
let modal=null;
let queue=[];
let draft=null;
let pendingDie=null;
let quitArm=false;
let uid=1;
let nat=COUNTRIES[0];
const natOf=id=>COUNTRIES.find(c=>c.id===id)||COUNTRIES[0];

function achGet(){try{return JSON.parse(localStorage.getItem(AKEY))||{}}catch(e){return{}}}
function achSet(o){try{localStorage.setItem(AKEY,JSON.stringify(o))}catch(e){}}
const achCount=()=>Object.keys(achGet()).length;
function checkAch(){
  if(!S||!S.stats)return;
  const got=achGet(),fresh=[];
  ACH.forEach(x=>{
    if(got[x.id])return;
    let ok=false;
    try{ok=!!x.f()}catch(e){}
    if(ok){got[x.id]={a:S.age,n:S.name+' '+S.surname};fresh.push(x)}
  });
  if(!fresh.length)return;
  achSet(got);
  S.achNow=S.achNow||[];
  fresh.forEach(x=>{
    S.achNow.push(x.id);
    log('Logro desbloqueado: '+x.n+'.');
    tl('Logro: '+x.n+'.');
  });
  toast('Logro: '+fresh.map(x=>x.n).join(', '));
}
function save(){checkAch();try{localStorage.setItem(slotKey(slot),JSON.stringify(S))}catch(e){}}
function load(){try{const r=localStorage.getItem(slotKey(slot));return r?JSON.parse(r):null}catch(e){return null}}
function hist(){try{return JSON.parse(localStorage.getItem(HKEY))||[]}catch(e){return[]}}
function saveHist(h){try{localStorage.setItem(HKEY,JSON.stringify(h))}catch(e){}}

function toast(t){
  const d=document.createElement('div');
  d.className='toast';
  d.textContent=t;
  document.body.appendChild(d);
  setTimeout(()=>d.remove(),2600);
}

function tl(t){S.tl=S.tl||[];S.tl.push({a:S.age,t:t});if(S.tl.length>120)S.tl.splice(1,1)}
function log(t,c){const e={a:S.age,t:t};if(c)e.c=c;S.log.unshift(e);if(S.log.length>200)S.log.pop()}
function applyFx(fx){
  for(const k in fx){
    if(k==='dinero'){
      const v=S.money+fx[k];
      S.money=(fx[k]<0&&S.age<16&&!S.job)?Math.max(0,v):v;
    }
    else S.stats[k]=clamp(S.stats[k]+fx[k]);
  }
}
const partner=()=>S.people.find(p=>p.alive&&PARTNER_ROLES.includes(p.role));
const partnerGender=()=>S.g==='m'?'f':'m';
const partnerAge=()=>S.age<18?clamp(S.age+rnd(-1,1),12,17):Math.max(18,S.age+rnd(-5,5));
const partnerObj=rel=>person('Pareja',partnerGender(),partnerAge(),rel===undefined?50:rel,pick(nat.sn));
const makePartner=rel=>{const q=partnerObj(rel);S.people.push(q);return q};
const roleLabel=p=>p.role==='Amigo'&&p.g==='f'?'Amiga':p.role==='Pareja'&&p.age<18?(p.g==='f'?'Novia':'Novio'):p.role;
function declareLabel(){
  const c=declareChance();
  return (c>=60?'Probabilidad alta':c>=35?'Probabilidad media':'Probabilidad baja')+' ('+c+'%)';
}
function declareChance(){
  const st=S.stats;
  return Math.round(clamp(30+(st.belleza-50)*0.35+(st.felicidad-50)*0.2+(st.inteligencia-50)*0.1-(S.depr?20:0),10,75));
}

function migrate(){
  if(S.jailUntil!==undefined){
    S.jail={left:Math.max(1,S.jailUntil-S.age),tot:1,beh:0,crime:'robo',kind:'prision'};
    S.prisoned=true;
    delete S.jailUntil;
  }
  if(S.age<16&&!S.job&&S.money<0)S.money=0;
  if(S.notas===undefined)S.notas=S.age>=6?clamp(Math.round(S.stats.inteligencia*0.7)):null;
  if(S.studyYr===undefined)S.studyYr=false;
  if(!S.exp)S.exp={};
  if(!S.deg)S.deg={};
  if(S.gpa===undefined)S.gpa=S.edu>=3?(S.notas!==null?S.notas:S.stats.inteligencia):null;
  if(!S.ugr)S.ugr=[];
  if(S.career===undefined)S.career=null;
  if(S.repeat===undefined)S.repeat=false;
  if(S.tuit===undefined)S.tuit=6000;
  if(!S.gp){
    S.gp=true;
    const mom=S.people.find(p=>p.alive&&p.role==='Madre');
    const dad=S.people.find(p=>p.alive&&p.role==='Padre');
    if(dad)grandparentsOf(dad,S.surname).forEach(p=>S.people.push(p));
    if(mom)grandparentsOf(mom,pick(nat.sn)).forEach(p=>S.people.push(p));
  }
  if(S.job&&S.job.k===undefined){
    const k=JOBS.findIndex(j=>j.n===S.job.n);
    if(k<0)S.job=null;
    else S.job={n:JOBS[k].r[0][0],s:JOBS[k].r[0][1],k:k,r:0,y:0};
  }
}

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

function careerOf(id){return CARRERAS.find(c=>c.id===id)}
function avgOf(a){return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null}
function curAvg(){
  if(S.uni&&S.ugr&&S.ugr.length)return avgOf(S.ugr);
  if(S.edu>=3&&S.gpa!==null&&S.gpa!==undefined)return S.gpa;
  return S.notas;
}
function uniBase(){return Math.max(S.notas===null?0:S.notas,S.gpa||0)}
function uniChance(c){
  if(S.edu<2||S.notas===null)return 0;
  return clamp(Math.round((uniBase()-c.req)*2.5+(S.stats.inteligencia-50)*0.3),0,97);
}
function tuition(c){
  const b=uniBase();
  return b>=90?0:(b>=80?2000:4000)+c.x;
}
function startUni(id){
  const c=careerOf(id);
  S.uni=true;
  S.uniYears=0;
  S.career=id;
  S.ugr=[];
  S.tuit=tuition(c);
  if(S.job){log('Dejaste tu trabajo como '+S.job.n+' para estudiar.');S.job=null}
  return 'Te aceptaron en '+c.n+'. Estudiarás '+c.y+' años. '+(S.tuit?'Tu matrícula será de '+fmt(S.tuit)+' al año.':'Tienes beca completa por tus buenas notas.');
}

let nameSeed=null;
const nameKey=n=>String(n||'').trim().toLowerCase();
function takenNames(){
  if(nameSeed)return nameSeed;
  const t=new Set();
  if(S){
    t.add(nameKey(S.name));
    (S.people||[]).forEach(p=>t.add(nameKey(p.fn||String(p.name||'').split(' ')[0])));
  }
  return t;
}
function person(role,g,age,rel,sn){
  const list=g==='m'?nat.nm:nat.nf;
  const taken=takenNames();
  const free=list.filter(x=>!taken.has(nameKey(x)));
  const n=pick(free.length?free:list);
  if(nameSeed)nameSeed.add(nameKey(n));
  return {id:'p'+(uid++)+Date.now().toString(36),name:sn?n+' '+sn:n,fn:n,role:role,g:g,age:age,rel:rel,av:randomAv(g,age),alive:true};
}

function grandparentsOf(parent,sn){
  const odds=a=>a<=70?0.9:a<=80?0.65:a<=90?0.3:0;
  const out=[];
  [['Abuela','f'],['Abuelo','m']].forEach(x=>{
    const a=parent.age+rnd(20,32);
    if(Math.random()<odds(a))out.push(person(x[0],x[1],a,rnd(50,100),sn));
  });
  return out;
}

function newDraft(){
  const g=pick(['m','f']);
  nat=natOf(nat.id);
  return {name:'',surname:'',g:g,country:nat.id,av:randomAv(g,25)};
}

function startLife(){
  const g=draft.g;
  nat=natOf(draft.country);
  const sn=draft.surname.trim()||pick(nat.sn);
  const nm=draft.name.trim()||pick(g==='m'?nat.nm:nat.nf);
  nameSeed=new Set([nameKey(nm)]);
  const mom=person('Madre','f',rnd(20,38),rnd(70,100),sn);
  const dad=person('Padre','m',rnd(22,42),rnd(60,100),sn);
  const people=[mom,dad];
  grandparentsOf(dad,sn).forEach(p=>people.push(p));
  grandparentsOf(mom,pick(nat.sn)).forEach(p=>people.push(p));
  const sib=rnd(0,2);
  for(let i=0;i<sib;i++){
    const sg=pick(['m','f']);
    people.push(person(sg==='m'?'Hermano':'Hermana',sg,rnd(0,9),rnd(50,90),sn));
  }
  nameSeed=null;
  draft.av.g=g;
  S={
    name:nm,surname:sn,g:g,country:nat.id,age:0,
    stats:{salud:rnd(60,100),felicidad:rnd(60,100),inteligencia:rnd(25,100),belleza:rnd(25,100)},
    money:0,edu:0,uni:false,uniYears:0,tuit:6000,notas:null,studyYr:false,repeat:false,job:null,perf:50,retired:false,pension:0,criminal:false,exp:{},gpa:null,deg:{},ugr:[],career:null,
    people:people,gp:true,done:{},log:[],av:draft.av,dead:false,cause:''
  };
  log('Naciste en '+nat.n+'. Te llamas '+nm+' '+sn+'.');
  tl('Naciste en '+nat.n+'.');
  screen='game';tab='vida';modal=null;queue=[];pendingDie=null;
  save();render();
}

function ageLabel(){return S.age===0?'Recién nacido':S.age===1?'1 año':S.age+' años'}
function occ(){
  if(S.age<3)return 'Niño pequeño';
  if(S.age<6)return 'Preescolar';
  if(S.jail)return S.jail.kind==='menores'?'Internado en un centro de menores':'En prisión';
  if(S.uni){const c=careerOf(S.career);return c?'Estudiante de '+c.n:'Universitario'}
  if(S.age<18||S.repeat)return 'Estudiante';
  if(S.job)return S.job.n;
  if(S.retired)return 'Jubilado';
  return 'Sin empleo';
}

const STIS=[
  {n:'clamidia',cure:true,w:30},
  {n:'gonorrea',cure:true,w:25},
  {n:'sífilis',cure:true,w:15},
  {n:'VPH',cure:true,w:15},
  {n:'herpes',cure:false,w:10},
  {n:'VIH',cure:false,w:5}
];

const MAX_KIDS=5;
const CHRONIC=[
  {n:'asma',cost:1800},
  {n:'diabetes tipo 1',cost:3500},
  {n:'epilepsia',cost:3000},
  {n:'alergias graves',cost:1500},
  {n:'una cardiopatía congénita',cost:4500}
];
const kidList=()=>S.people.filter(p=>p.alive&&(p.role==='Hijo'||p.role==='Hija'));
const kidCount=()=>S.people.filter(p=>p.role==='Hijo'||p.role==='Hija').length;
const kidCost=p=>(p.age<6?4500:p.age<13?3000:3500)+(p.chronic?p.chronic.cost:0);

function newChild(){
  const g=pick(['m','f']);
  const c=person(g==='m'?'Hijo':'Hija',g,0,100,S.surname);
  S.people.push(c);
  tl('Nació '+c.name+', tu '+(g==='m'?'hijo':'hija')+'.');
  return c;
}

function kidsYear(){
  const kids=kidList().filter(p=>p.age<18);
  const evs=[];
  kids.forEach(p=>{
    const w=p.g==='f'?'tu hija ':'tu hijo ';
    if(!p.chronic&&Math.random()<0.03){
      const d=pick(CHRONIC);
      evs.push({text:'Diagnostican a '+w+p.name+' con '+d.n+'.',ch:[
        {t:'Tratamiento completo',fx:{dinero:-1500,felicidad:-4},msg:'Empezó el tratamiento. Costará '+fmt(d.cost)+' al año.',run:()=>{p.chronic=d}},
        {t:'Tratamiento básico',fx:{dinero:-500,felicidad:-6},msg:'Sigue un tratamiento básico. Costará '+fmt(d.cost)+' al año.',run:()=>{p.chronic=d;p.rel=clamp(p.rel-6)}}]});
    }else if(Math.random()<0.12){
      const severe=Math.random()<0.25;
      const cost=severe?rnd(900,2200):rnd(120,350);
      evs.push({text:(severe?'Hospitalizan a ':'Enferma ')+w+p.name+'.',ch:[
        {t:severe?'Pagar la hospitalización':'Pagar la consulta',fx:{dinero:-cost,felicidad:-2},msg:'Se recuperó y la cuenta fue de '+fmt(cost)+'.',run:()=>{p.rel=clamp(p.rel+4)}},
        {t:'Esperar a que se cure sola',fx:{felicidad:-6,salud:-2},msg:severe?'Empeoró y tuviste que internarla de urgencia más tarde.':'Tardó semanas en recuperarse.',run:()=>{p.rel=clamp(p.rel-8);if(severe)S.money-=cost*2}}]});
    }
  });
  const n=Math.min(evs.length,2,Math.max(0,3-queue.length));
  for(let i=0;i<n;i++){
    const j=rnd(0,evs.length-1);
    queue.push(evs.splice(j,1)[0]);
  }
  const sick=kids.filter(p=>p.chronic).length;
  if(sick)S.stats.felicidad=clamp(S.stats.felicidad-sick);
}

function pregnancyEvent(){
  if(S.g==='f'){
    return {text:'Descubres que estás embarazada.',ch:[
      {t:'Tener al bebé',fx:{felicidad:4,dinero:-1500},msg:'Decidiste seguir adelante con el embarazo.',run:()=>{const c=newChild();return 'Nació '+c.name+'. Tu vida cambió por completo.'}},
      {t:'Darlo en adopción',fx:{felicidad:-12},msg:'Diste a tu bebé en adopción. Fue una decisión muy difícil.'}]};
  }
  return {text:'Alguien con quien pasaste la noche te avisa que está embarazada de ti.',ch:[
    {t:'Hacerte cargo',fx:{felicidad:2,dinero:-1500},msg:'Decidiste responsabilizarte.',run:()=>{const c=newChild();return 'Nació '+c.name+'. Ahora eres padre.'}},
    {t:'Alejarte',fx:{felicidad:-12},msg:'Cortaste todo contacto. La culpa te acompañó por mucho tiempo.'}]};
}

function encounter(safe){
  const sti=safe?0.03:0.25;
  const preg=safe?0.03:0.2;
  let m=safe?'Pasaste la noche con alguien y tomaron precauciones.':'Pasaste la noche con alguien sin protección.';
  if(Math.random()<sti){
    const total=STIS.reduce((a,x)=>a+x.w,0);
    let r=Math.random()*total,pickd=STIS[0];
    for(const x of STIS){r-=x.w;if(r<=0){pickd=x;break}}
    if(!S.sti){
      S.sti={n:pickd.n,cure:pickd.cure};
      m+=' Días después te diagnosticaron '+pickd.n+'.';
    }
  }
  if(kidCount()<MAX_KIDS&&Math.random()<preg)queue.push(pregnancyEvent());
  return m;
}

function partyAfter(){
  return {text:'Bebiste de más en la fiesta y alguien se te acerca al final de la noche.',ch:[
    {t:'Pasar la noche con protección',fx:{felicidad:3},msg:'',run:()=>encounter(true)},
    {t:'Pasar la noche sin protección',fx:{felicidad:4},msg:'',run:()=>encounter(false)},
    {t:'Despedirte e irte a casa',fx:{},msg:'Volviste a casa sin problemas.'}]};
}

function stiYear(){
  if(!S.sti)return;
  S.stats.salud=clamp(S.stats.salud-(S.sti.cure?3:1));
  if(Math.random()>0.8)return;
  if(S.sti.cure){
    queue.push({text:'Los síntomas de '+S.sti.n+' siguen molestándote.',ch:[
      {t:'Hacerte pruebas y tratarte',fx:{salud:6,dinero:-300},msg:'El tratamiento funcionó y te curaste.',run:()=>{S.sti=null}},
      {t:'Ignorarlo',fx:{salud:-8,felicidad:-4},msg:'La infección empeoró.',run:()=>{mark('neglect');mark('stineg')}}]});
  }else{
    queue.push({text:'Tu '+S.sti.n+' requiere control médico.',ch:[
      {t:'Seguir el tratamiento',fx:{salud:3,dinero:-1500},msg:'Mantienes la condición bajo control.'},
      {t:'Abandonar el tratamiento',fx:{salud:-12,felicidad:-4},msg:'Tu salud se resintió bastante.',run:()=>{mark('neglect');mark('stineg')}}]});
  }
}

function ageUp(){
  if(modal||S.dead)return;
  quitArm=false;
  S.age++;
  S.maxMoney=Math.max(S.maxMoney||0,S.money);
  S.burn=S.done.hard?(S.burn||0):Math.max(0,(S.burn||0)-1);
  careYear();
  S.done={};
  S.people.forEach(p=>{if(p.alive)p.age++});
  parentsAging();
  partnerYear();
  drift();
  moodYear();
  school();
  work();
  finances();
  friendsDecay();
  const d=deathCheck();
  if(d){die(d);return}
  paroleYear();
  jailYear();
  recordYear();
  milestones();
  stiYear();
  kidsYear();
  grownYear();
  chainYear();
  randomEvent();
  save();
  nextModal();
}

const ELDERS={
  Madre:{w:'madre',loss:15,inh:[3000,40000]},
  Padre:{w:'padre',loss:15,inh:[3000,40000]},
  Abuela:{w:'abuela',loss:8,inh:[500,10000]},
  Abuelo:{w:'abuelo',loss:8,inh:[500,10000]}
};

function parentsAging(){
  S.people.forEach(p=>{
    const d=ELDERS[p.role];
    if(!p.alive||!d)return;
    if(p.age>=62&&Math.random()<(p.age-60)*0.012){
      p.alive=false;
      S.stats.felicidad=clamp(S.stats.felicidad-d.loss);
      let t='Tu '+d.w+', '+p.name+', falleció a los '+p.age+' años.';
      if(S.age>=18){const m=rnd(d.inh[0],d.inh[1]);S.money+=m;t+=' Heredaste '+fmt(m)+'.'}
      log(t);
    }
  });
  S.people.forEach(p=>{
    if(p.alive&&(p.role==='Amigo'||p.role==='Hermano'||p.role==='Hermana')&&p.age>85&&Math.random()<0.15){
      p.alive=false;
      log(p.name+' falleció.');
    }
  });
}

const partnerWord=q=>q.role==='Esposo'?'esposo':q.role==='Esposa'?'esposa':'pareja';

function partnerDies(q){
  const sp=q.role!=='Pareja';
  q.alive=false;
  applyFx({felicidad:sp?-25:-15,salud:sp?-4:-2});
  if(sp){
    const m=rnd(2000,30000);
    S.money+=m;
    return ' Heredaste '+fmt(m)+'.';
  }
  return '';
}

function partnerYear(){
  const q=partner();
  if(!q)return;
  const sp=q.role!=='Pareja';
  const a=q.age;
  const pd=a<40?0.0008:a<60?0.004:a<70?0.015:a<80?0.04:a<90?0.1:a<100?0.25:0.6;
  if(Math.random()<pd){
    const w=partnerWord(q);
    const t=partnerDies(q);
    queue.push({text:'Tu '+w+', '+q.name+', falleció a los '+q.age+' años.',ch:[
      {t:'Despedirte',fx:{},msg:'Despediste a '+q.name+', tu '+w+'.'+t}]});
    return;
  }
  q.rel=clamp(q.rel+rnd(-6,3));
  const r=q.rel;
  const pb=sp?(r<20?0.3:r<35?0.12:r<50?0.03:0.004):(r<20?0.45:r<35?0.2:r<50?0.06:0.01);
  if(Math.random()<pb){
    S.people=S.people.filter(x=>x!==q);
    if(sp){
      const lost=S.money>0?Math.round(S.money*0.3):0;
      S.money-=lost;
      applyFx({felicidad:-15});
      queue.push({text:'Tú y '+q.name+' deciden divorciarse.',ch:[
        {t:'Aceptarlo',fx:{},msg:'Te divorciaste de '+q.name+'.'+(lost?' El acuerdo te costó '+fmt(lost)+'.':'')}]});
    }else{
      applyFx({felicidad:-8});
      queue.push({text:q.name+' termina la relación contigo.',ch:[
        {t:'Aceptarlo',fx:{},msg:q.name+' terminó contigo.'}]});
    }
  }
}

function drift(){
  const a=S.age,st=S.stats;
  if(a>40)st.salud=clamp(st.salud-rnd(0,2)-(a>60?rnd(1,3):0)-(a>80?rnd(1,3):0));
  if(a>35)st.belleza=clamp(st.belleza-rnd(0,2));
  if(a>=12&&a<=18)st.belleza=clamp(st.belleza+rnd(-2,3));
  if(a<18||S.uni)st.inteligencia=clamp(st.inteligencia+rnd(0,3));
  const tgt=happyTarget();
  st.felicidad=clamp(st.felicidad+Math.round((tgt-st.felicidad)*0.3)+rnd(-2,2));
}

function happyTarget(){
  const st=S.stats,a=S.age;
  let t=55+(st.salud-50)*0.2+(st.belleza-50)*0.05;
  const kin=S.people.filter(p=>p.alive);
  if(kin.length){
    const avg=kin.reduce((n,p)=>n+p.rel,0)/kin.length;
    t+=(avg-50)*0.2;
  }
  if(a>=14&&!kin.some(p=>p.role==='Amigo'||PARTNER_ROLES.includes(p.role)))t-=5;
  if(S.money<-30000)t-=14;
  else if(S.money<0)t-=8;
  else if(S.money>200000)t+=8;
  else if(S.money>50000)t+=4;
  if(S.job){
    if(S.perf>=65)t+=4;
    else if(S.perf<35)t-=5;
  }else if(S.retired)t+=3;
  else if(a>=21)t-=8;
  if(a<18)t+=3;
  if(S.criminal)t-=3;
  if(S.depr)t-=10;
  return clamp(Math.round(t),10,90);
}

function moodYear(){
  const st=S.stats;
  if(!S.depr&&S.age>=12&&st.felicidad<=25&&Math.random()<0.5){
    S.depr=true;
    log('Caíste en una depresión. Cuesta rendir, salir y mantener tus relaciones.');
    tl('Caíste en una depresión.');
    toast('Estás deprimido.');
  }
  if(S.depr){
    if(S.job)S.perf=clamp(S.perf-rnd(3,7));
    S.people.forEach(p=>{if(p.alive)p.rel=clamp(p.rel-rnd(1,3))});
    st.salud=clamp(st.salud-rnd(0,2));
    st.felicidad=clamp(st.felicidad-rnd(0,3));
    if(st.felicidad>=60||(st.felicidad>=45&&Math.random()<0.4)){
      S.depr=false;
      S.recovered=true;
      log('Poco a poco saliste de la depresión.');
      tl('Saliste de la depresión.');
    }
  }
}

const jobOpen=j=>S.stats.belleza>=(j.b||0)&&S.stats.inteligencia>=j.i-20;

function yearGrade(){
  const st=S.stats;
  return clamp(Math.round(st.inteligencia*0.6+14+(S.studyYr?12:0)+rnd(-12,12)-(S.depr?8:0)));
}

function uniGrade(){
  return clamp(Math.round(S.stats.inteligencia*0.65+16+(S.studyYr?14:0)+rnd(-10,10)-(S.depr?8:0)));
}

function school(){
  const a=S.age;
  const ug=S.uni?uniGrade():null;
  if((a>=6&&a<=18)||S.repeat){
    const g=yearGrade();
    S.notas=S.notas===null?g:clamp(Math.round(S.notas*0.6+g*0.4));
  }else if(a>18&&!S.uni&&S.edu===2&&S.notas!==null&&S.studyYr){
    S.notas=clamp(S.notas+rnd(3,6));
  }
  S.studyYr=false;
  if(a===3)log('Empezaste el preescolar.');
  if(a===6)log('Empezaste la escuela primaria.');
  if(a===12)log('Empezaste la secundaria.');
  if(a===16){S.edu=1;log('Terminaste la educación obligatoria.')}
  if(S.uni){
    const c=careerOf(S.career),cy=c?c.y:4,cn=c?c.n:'la universidad';
    S.uniYears++;
    S.money-=S.tuit;
    S.stats.inteligencia=clamp(S.stats.inteligencia+rnd(2,5));
    S.ugr=S.ugr||[];
    S.ugr.push(ug);
    const av=avgOf(S.ugr);
    if(S.uniYears>=cy){
      S.uni=false;
      S.edu=3;
      S.gpa=av;
      S.deg=S.deg||{};
      if(c)S.deg[c.id]=av;
      log('Te graduaste de '+cn+' con un promedio de '+av+'.');
      tl('Te graduaste de '+cn+'.');
    }else log('Cursaste el año '+S.uniYears+' de '+cy+' de '+cn+'. Promedio hasta ahora: '+av+'.');
  }
}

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

const livingCost=inc=>Math.max(12000,Math.round(Math.min(inc*0.8,12000+(inc-12000)*0.4)));

function finances(){
  if(S.jail)return;
  const a=S.age;
  let inc=0;
  if(S.job)inc=S.job.s*0.8*(a<18?0.5:1);
  else if(S.retired)inc=S.pension;
  else if(a>=21)inc=8000;
  let exp=a>=21?12000:0;
  if(a>=21&&(S.job||S.retired))exp=livingCost(inc);
  exp+=kidList().filter(p=>p.age<18).reduce((s,p)=>s+kidCost(p),0);
  S.money+=Math.round(inc-exp);
  const excess=-50000-S.money;
  if(excess>0){
    const aid=Math.round(excess*0.5);
    S.money+=aid;
    if(aid>=3000)log('Familiares y servicios sociales te ayudaron con '+fmt(aid)+' de tus deudas.');
  }
}

function friendsDecay(){
  S.people=S.people.filter(p=>{
    if(!p.alive||p.role!=='Amigo')return true;
    p.rel-=rnd(0,5)+(S.depr?rnd(1,3):S.stats.felicidad<35?rnd(0,2):0);
    if(p.rel<=5){log('Perdiste el contacto con '+p.name+'.');return false}
    return true;
  });
}

function rk(k){return (S.risk&&S.risk[k])||0}
function mark(k,n){S.risk=S.risk||{};S.risk[k]=(S.risk[k]||0)+(n===undefined?1:n)}
function stamp(k){S.rt=S.rt||{};S.rt[k]=S.age}
function was(k){return !!S.rt&&S.rt[k]!==undefined&&S.age-S.rt[k]===1}

function riskyJob(){
  if(!S.job||!JOBS[S.job.k])return false;
  return ['Guardia de seguridad','Mecánico','Jardinero','Bombero','Carpintero','Chofer profesional'].indexOf(JOBS[S.job.k].n)>=0;
}

function pickCause(list){
  const tot=list.reduce((n,x)=>n+x[1],0);
  let r=Math.random()*tot;
  for(const x of list){r-=x[1];if(r<=0)return x[0]}
  return list[list.length-1][0];
}

function naturalCauses(){
  const a=S.age,L=[];
  const add=(n,w,acc)=>{if(w>0)L.push([n,w,!!acc])};
  const neg=1+rk('neglect')*0.4;
  const work=riskyJob()?3:S.job?0.4:0;
  if(a<1){
    add('muerte súbita del lactante',3);
    add('una infección grave',3);
    add('una cardiopatía congénita',2);
  }else if(a<13){
    add('un ahogamiento',2,true);
    add('un accidente doméstico',2,true);
    add('un accidente de tráfico',2,true);
    add('una neumonía',2);
    add('una meningitis',1);
    add('leucemia',1);
  }else if(a<18){
    add('un accidente de tráfico',4,true);
    add('un ahogamiento',1,true);
    add('una meningitis',1);
    add('leucemia',1);
    add('una enfermedad repentina',1);
  }else if(a<40){
    add('un accidente de tráfico',4,true);
    add('un accidente laboral',work,true);
    add('un incendio',1,true);
    add('cáncer',2);
    add('un aneurisma cerebral',1);
    add('una sepsis',1);
    add('una enfermedad repentina',1);
  }else if(a<60){
    add('un infarto',4*neg);
    add('cáncer',4);
    add('un ataque cerebrovascular',2*neg);
    add('un accidente de tráfico',2,true);
    add('un accidente laboral',work,true);
    add('una sepsis',1);
    add('una enfermedad repentina',1);
  }else if(a<80){
    add('cáncer',5);
    add('un infarto',4*neg);
    add('un ataque cerebrovascular',3*neg);
    add('una neumonía',2);
    add('complicaciones de la diabetes',2);
    add('una insuficiencia respiratoria crónica',2);
    add('una insuficiencia renal',1);
    add('complicaciones de una caída',a>=70?1:0,true);
    add('causas naturales',a>70?2:0);
  }else{
    add('causas naturales',3);
    add('una neumonía',3);
    add('una insuficiencia cardíaca',3);
    add('una demencia avanzada',2);
    add('complicaciones de una caída',2,true);
    add('un ataque cerebrovascular',2*neg);
    add('cáncer',2);
  }
  return L;
}

function sickCause(){
  const L=naturalCauses().filter(x=>!x[2]);
  L.push(['complicaciones de salud graves',2,false]);
  return pickCause(L);
}

function extraCauses(){
  const a=S.age,acts=S.acts||{},L=[];
  const add=(n,p)=>{if(p>0)L.push([n,p])};
  const party=acts.party||0,crimes=['steal','car','scam','deal','bank'].reduce((n,k)=>n+(acts[k]||0),0);
  const booze=party/4+rk('drink');
  if(a>=14&&booze>=1)add('una intoxicación etílica',Math.min(0.02,0.002*booze));
  if(a>=18&&booze>=1.5)add('un accidente de tráfico tras beber',Math.min(0.02,0.003*booze));
  if(a>=45&&booze>=3)add('una cirrosis hepática',Math.min(0.03,0.004*booze));
  if(a>=18&&rk('crash')>=1)add('un grave accidente de tráfico',Math.min(0.016,0.005*rk('crash')));
  if(a<55&&rk('extreme')>=1)add('un accidente practicando deportes extremos',Math.min(0.015,0.006*rk('extreme')));
  if(was('smoke'))add('una intoxicación por humo en un incendio',0.08);
  if(was('surgbad'))add('complicaciones de una cirugía estética',0.1);
  if(a>=16&&S.criminal&&crimes>=2)add('un ajuste de cuentas',Math.min(0.02,0.004*crimes));
  if(S.jail){
    add('una pelea en la cárcel',Math.max(0.01,0.04-0.006*S.jail.beh));
    add('una infección en prisión',0.01);
  }
  if(a>=18&&(acts.casino||0)>=5&&S.money<0)add('un ajuste de cuentas por deudas de juego',0.02);
  if(a>=30&&(S.burnouts||0)>=1)add('un infarto por estrés laboral',Math.min(0.02,0.006*S.burnouts));
  if(a>=35&&(S.hardN||0)>=8)add('un infarto por exceso de trabajo',0.008);
  if(S.sti)add('complicaciones del '+S.sti.n,(S.sti.cure?0.003:0.01)*(1+rk('stineg')*0.5));
  if(a>=35&&rk('neglect')>=2)add('complicaciones de una enfermedad sin tratar',Math.min(0.03,0.006*rk('neglect')));
  return L;
}

function crimeLabel(){return S.jail&&S.jail.kind==='menores'?'el centro de menores':'prisión'}
function behLabel(b){return b>=4?'ejemplar':b>=2?'buena':b>=0?'regular':'mala'}
function yrs(n){return n+(n===1?' año':' años')}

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

function deathCheck(){
  const a=S.age,s=S.stats.salud;
  if(s<=0)return sickCause();
  let p=a<1?0.01:a<40?0.0008:a<60?0.004:a<70?0.015:a<80?0.04:a<90?0.1:0.25;
  p*=1+Math.max(0,50-s)/40;
  const ex=extraCauses();
  const tot=p+ex.reduce((n,x)=>n+x[1],0);
  if(Math.random()>=tot)return null;
  let r=Math.random()*tot;
  for(const x of ex){r-=x[1];if(r<=0)return x[0]}
  return pickCause(naturalCauses());
}

function bachResult(){
  const n=S.notas===null?0:S.notas;
  if(n>=BACH_MIN){
    S.edu=2;
    log('Terminaste el bachillerato con un promedio de '+n+'.');
    queue.push({text:'Terminaste el bachillerato con un promedio de '+n+'. ¿Qué quieres hacer ahora?',ch:[
      {t:'Estudiar en la universidad',fx:{},msg:'Elige tu carrera y postula desde la pestaña Trabajo.'},
      {t:'Buscar trabajo',fx:{},msg:'Decidiste empezar a trabajar desde abajo.'}]});
  }else{
    S.edu=1;
    log('No aprobaste el bachillerato. Tu promedio fue de '+n+' y se necesita '+BACH_MIN+'.');
    queue.push({text:'No aprobaste el bachillerato. Tu promedio fue de '+n+' y se necesita '+BACH_MIN+'. Sin él solo puedes aspirar a los trabajos más básicos.',ch:[
      {t:'Repetir el último año',fx:{},msg:'Decidiste repetir el último año de bachillerato.',run:()=>{S.repeat=true;if(S.job){log('Dejaste tu trabajo como '+S.job.n+' para repetir el bachillerato.');S.job=null}}},
      {t:'Buscar trabajo',fx:{},msg:'Decidiste empezar a trabajar sin el bachillerato.'}]});
  }
}

function milestones(){
  if(S.age===18)bachResult();
  else if(S.repeat){
    S.repeat=false;
    bachResult();
  }
}

function eventKey(e){return e.id||e.text+'|'+e.min}

function eventPool(){
  const a=S.age;
  S.seen=S.seen||{};
  return EVENTS.filter(e=>{
    if(a<e.min||a>e.max)return false;
    if(e.cond&&!e.cond())return false;
    if(e.who&&!e.who())return false;
    const last=S.seen[eventKey(e)];
    if(last===undefined)return true;
    return !!e.rep&&a-last>=(e.cd||6);
  });
}

function weightedPick(pool){
  const w=pool.map(e=>(e.wt||1)*(S.seen[eventKey(e)]===undefined?3:1));
  let r=Math.random()*w.reduce((x,y)=>x+y,0);
  for(let i=0;i<pool.length;i++){
    r-=w[i];
    if(r<=0)return pool[i];
  }
  return pool[pool.length-1];
}

function buildEvent(e){
  const w=e.who?e.who():null;
  return {text:typeof e.text==='function'?e.text(w):e.text,ch:e.ch,w:w};
}

function randomEvent(){
  if(S.jail)return;
  const r=Math.random();
  let n=r<0.08?0:r<0.55?1:r<0.9?2:3;
  if(S.age<5)n=Math.min(n,1);
  n=Math.min(n,Math.max(0,3-queue.length));
  for(let i=0;i<n;i++){
    const pool=eventPool();
    if(!pool.length)break;
    const ev=weightedPick(pool);
    S.seen[eventKey(ev)]=S.age;
    queue.push(buildEvent(ev));
  }
}

function nextModal(){
  if(pendingDie){const c=pendingDie;pendingDie=null;die(c);return}
  if(S&&!S.dead&&S.stats.salud<=0){die(sickCause());return}
  modal=queue.length?{ev:queue.shift(),res:null}:null;
  render();
}

function die(cause){
  checkAch();
  S.dead=true;
  S.cause=cause;
  log('Falleciste a los '+S.age+' años por '+cause+'.');
  tl('Falleciste por '+cause+'.');
  const h=hist();
  h.unshift({name:S.name+' '+S.surname,age:S.age,job:S.job?S.job.n:'',money:S.money,c:S.country,sc:lifeScore().tot});
  saveHist(h.slice(0,8));
  save();
  screen='dead';modal=null;queue=[];
  render();
}

function viewHome(){
  const sv=load(),h=hist();
  const alive=sv&&!sv.dead;
  return '<div class="home"><div class="logo">VidaSim</div><p class="tag">Vive una vida entera, desde que naces hasta que te despides.</p>'+slotButtons()+
    (alive?'<button class="btn" data-act="cont">Continuar con '+esc(sv.name)+' ('+sv.age+')</button>':'')+heirButtons(sv)+
    '<button class="btn'+(alive?' ghost':'')+'" data-act="newgame">Nueva vida</button>'+
    '<button class="btn ghost" data-act="ach">Logros ('+achCount()+'/'+ACH.length+')</button>'+
    (h.length?'<h3>Vidas anteriores</h3>'+h.map(x=>'<div class="hrow"><b>'+(x.c?natOf(x.c).f+' ':'')+esc(x.name)+'</b><span>'+x.age+' años, '+esc(x.job||'sin empleo')+', '+fmt(x.money)+(x.sc!==undefined?', '+x.sc+' pts':'')+'</span></div>').join(''):'')+
    themePick()+'<p class="foot">Sin anuncios y sin conexión.</p>'+viewModal()+'</div>';
}

function viewCreate(){
  const a=draft.av;
  const sw=(k,arr)=>arr.map((c,i)=>'<button aria-label="Opción '+(i+1)+'" class="sw'+(a[k]===i?' on':'')+'" style="--sw:'+c+';background:'+c+'" data-act="setk" data-k="'+k+'" data-v="'+i+'"></button>').join('');
  return '<div class="create"><header class="creator-head"><span class="eyebrow">VIDASIM · NUEVA PARTIDA</span><h1>Crea tu personaje</h1><p>Diseña a la persona que vivirá esta historia.</p></header>'+
    '<section class="character-stage"><div class="stage-glow"></div><div class="stage-top"><span>VISTA PREVIA</span><span class="live-dot">● EN VIVO</span></div><div class="avatar-large">'+avatarSVG(a,25,70,220)+'</div><div class="stage-name">'+esc(draft.name.trim()||'Tu personaje')+' '+esc(draft.surname.trim())+'</div><div class="stage-sub">'+nat.f+' Nacerá en '+nat.n+'</div></section>'+
    '<section class="creator-section identity"><div class="section-title"><span class="step">01</span><div><b>Identidad</b><small>¿Cómo se llamará?</small></div></div>'+
    '<div class="name-fields"><input id="in-name" placeholder="Nombre" value="'+esc(draft.name)+'" maxlength="14" autocomplete="off"><input id="in-sur" placeholder="Apellido" value="'+esc(draft.surname)+'" maxlength="14" autocomplete="off"></div>'+
    '<div class="option-group"><label>País de nacimiento</label><div class="seg wrap country">'+COUNTRIES.map(c=>'<button class="'+(draft.country===c.id?'on':'')+'" data-act="country" data-v="'+c.id+'"><span>'+c.f+'</span>'+c.n+'</button>').join('')+'</div></div>'+
    '<div class="gender-pick"><button class="'+(draft.g==='m'?'on':'')+'" data-act="gender" data-v="m"><span class="gender-symbol">♂</span> Hombre</button><button class="'+(draft.g==='f'?'on':'')+'" data-act="gender" data-v="f"><span class="gender-symbol">♀</span> Mujer</button></div></section>'+
    '<section class="creator-section"><div class="section-title"><span class="step">02</span><div><b>Apariencia</b><small>Elige los rasgos de tu personaje</small></div></div>'+
    '<div class="option-group"><label>Tono de piel</label><div class="sws skin-swatches">'+sw('skin',SKINS)+'</div></div>'+
    '<div class="option-group"><label>Peinado</label><div class="seg wrap">'+STYLES.map((s,i)=>!styleOk(i,draft.g)?'':'<button class="'+(a.style===i?'on':'')+'" data-act="setk" data-k="style" data-v="'+i+'">'+s+'</button>').join('')+'</div></div>'+
    '<div class="option-group"><label>Color de cabello</label><div class="sws">'+sw('hair',HAIRS)+'</div></div>'+
    '<div class="option-group"><label>Color de ojos</label><div class="sws">'+sw('eyes',EYES)+'</div></div>'+
    '<div class="option-group"><label>Ropa</label><div class="sws">'+sw('clothes',CLOTHES)+'</div></div>'+
    '<div class="option-group"><label>Atuendo</label><div class="seg wrap">'+OUTFITS.map((s,i)=>'<button class="'+((a.outfit||0)===i?'on':'')+'" data-act="setk" data-k="outfit" data-v="'+i+'">'+s+'</button>').join('')+'</div></div>'+
    '<div class="option-group"><label>Accesorio</label><div class="seg wrap">'+ACCS.map((s,i)=>!accOk(i,draft.g)?'':'<button class="'+((a.acc||0)===i?'on':'')+'" data-act="setk" data-k="acc" data-v="'+i+'">'+s+'</button>').join('')+'</div></div>'+
    '<div class="extras"><button class="'+(a.glasses?'on':'')+'" data-act="tog" data-k="glasses"><span>◉</span> Gafas</button>'+(draft.g==='m'?'<button class="'+(a.beard?'on':'')+'" data-act="tog" data-k="beard"><span>✦</span> Barba</button>':'')+'</div></section>'+
    '<div class="creator-actions"><button class="btn ghost" data-act="rand">✧ Aleatorio</button><button class="btn" data-act="begin">Comenzar vida <span>→</span></button></div></div>';
}
function lifeScore(){
  const st=S.stats;
  const kin=S.people.filter(p=>p.alive);
  const kids=S.people.filter(p=>p.role==='Hijo'||p.role==='Hija');
  const avg=kin.length?kin.reduce((n,p)=>n+p.rel,0)/kin.length:0;
  const rank=Math.max(S.topRank||0,S.job?S.job.r:0);
  const degs=S.deg?Object.keys(S.deg).length:0;
  const parts=[
    ['Longevidad',Math.min(100,S.age)],
    ['Patrimonio',clamp(Math.round(S.money/5000),-20,60)],
    ['Carrera',Math.min(60,rank*10+degs*8+Math.round((S.jobYears||0)*0.5))],
    ['Familia',Math.min(60,kids.length*8+Math.round(avg*0.3)+(partner()?8:0))],
    ['Bienestar',Math.round(st.felicidad*0.5)]
  ];
  if(S.achNow&&S.achNow.length)parts.push(['Logros',S.achNow.length*5]);
  if(S.criminal)parts.push(['Antecedentes',-10]);
  if(S.prisoned)parts.push(['Paso por prisión',-5]);
  const tot=Math.max(0,parts.reduce((n,x)=>n+x[1],0));
  return {tot:tot,parts:parts};
}

function lifeTitle(sc){
  const f=S.g==='f';
  const kids=S.people.filter(p=>p.alive&&(p.role==='Hijo'||p.role==='Hija'));
  const kidRel=kids.length?kids.reduce((n,p)=>n+p.rel,0)/kids.length:0;
  const acts=S.acts||{};
  const degs=S.deg?Object.keys(S.deg).length:0;
  const alone=!S.people.some(p=>p.alive&&(p.role==='Amigo'||PARTNER_ROLES.includes(p.role)));
  if((S.hardN||0)>=8||(S.burnouts||0)>=2)return 'El workaholic';
  if(kids.length>=3&&kidRel>=70)return f?'Madre del año':'Padre del año';
  if((S.maxMoney||0)>=300000)return f?'La magnate':'El magnate';
  if(S.criminal&&(S.acts&&(S.acts.steal||0)>=2))return f?'La delincuente':'El delincuente';
  if(degs>=2)return f?'La eterna estudiante':'El eterno estudiante';
  if((acts.casino||0)>=5)return f?'La apostadora':'El apostador';
  if((acts.party||0)>=8)return f?'La reina de la fiesta':'El rey de la fiesta';
  if(S.stats.inteligencia>=85)return 'Una mente brillante';
  if(S.stats.belleza>=85)return 'Belleza legendaria';
  if((S.idleYears||0)>=15)return f?'La bohemia':'El bohemio';
  if(alone&&S.age>=30)return f?'La ermitaña':'El ermitaño';
  if(S.depr)return 'Un alma sombría';
  if(S.age>=90)return f?'La longeva':'El longevo';
  if(S.age<30)return 'Se fue demasiado pronto';
  if(sc.tot>=190)return 'Una vida plena';
  return 'Una vida corriente';
}

function lifeRank(t){
  return t>=250?'Vida legendaria':t>=190?'Vida plena':t>=130?'Vida buena':t>=70?'Vida corriente':'Vida difícil';
}

function viewDead(){
  const kids=S.people.filter(p=>p.role==='Hijo'||p.role==='Hija').length;
  const sc=lifeScore();
  const ti=lifeTitle(sc);
  const tlist=S.tl&&S.tl.length?S.tl:S.log.slice(0,15).reverse();
  const items=tlist.map(l=>'<div class="entry"><span class="age">'+l.a+'</span><div class="etxt"><p>'+esc(l.t)+'</p></div></div>').join('');
  return '<div class="home dead"><div class="preview">'+avatarSVG(S.av,S.age,30,130)+'</div><h1>'+esc(S.name)+' '+esc(S.surname)+'</h1>'+
    '<p class="tag">Falleció a los '+S.age+' años por '+esc(S.cause)+'.</p>'+heirButtons(S)+
    '<div class="ltitle">'+esc(ti)+'</div>'+
    '<div class="score"><b>'+sc.tot+'</b><span>puntos · '+lifeRank(sc.tot)+'</span></div>'+
    '<div class="sum">'+sc.parts.map(x=>'<div><span>'+x[0]+'</span><b>'+(x[1]>0?'+':'')+x[1]+'</b></div>').join('')+'</div>'+
    '<div class="sum"><div><span>Dinero</span><b>'+fmt(S.money)+'</b></div><div><span>Hijos</span><b>'+kids+'</b></div><div><span>Último trabajo</span><b>'+esc(S.job?S.job.n:S.retired?'Jubilado':'Ninguno')+'</b></div></div>'+
    (S.achNow&&S.achNow.length?'<h3 class="sec">Logros de esta vida</h3>'+S.achNow.map(id=>{const x=ACH.find(z=>z.id===id);return x?'<div class="arow"><span class="aic">🏆</span><div><b>'+esc(x.n)+'</b><small>'+esc(x.d)+'</small></div></div>':''}).join(''):'')+
    '<h3 class="sec">Línea de tiempo</h3><div class="log tline">'+items+'</div>'+
    '<button class="btn ghost" data-act="share">Compartir resumen</button>'+
    '<button class="btn ghost" data-act="ach">Todos los logros</button>'+
    '<button class="btn" data-act="home">Nueva vida</button></div>';
}

function viewAch(){
  const got=achGet();
  const live=S&&!S.dead&&S.stats;
  const rows=ACH.map(x=>{
    const u=got[x.id];
    let extra='';
    if(u)extra='<small>Desbloqueado por '+esc(u.n)+' a los '+u.a+' años.</small>';
    else if(live&&x.p){
      let pr=[0,1];
      try{pr=x.p()}catch(e){}
      const pct=Math.max(0,Math.min(100,Math.round(pr[0]/pr[1]*100)));
      extra='<div class="mini"><i style="width:'+pct+'%"></i></div><small>'+Math.min(pr[0],pr[1]).toLocaleString('es')+' / '+pr[1].toLocaleString('es')+'</small>';
    }
    return '<div class="arow'+(u?'':' off')+'"><span class="aic">'+(u?'🏆':'🔒')+'</span><div><b>'+esc(x.n)+'</b><small>'+esc(x.d)+'</small>'+extra+'</div></div>';
  }).join('');
  return '<div class="home ach"><h1>Logros</h1><p class="tag">'+Object.keys(got).length+' de '+ACH.length+' desbloqueados. Se conservan entre vidas.</p>'+rows+'<button class="btn" data-act="achback">Volver</button></div>';
}

function viewModal(){
  if(!modal)return '';
  if(modal.confirmNew)return '<div class="ov fx"><div class="md"><h3>¿Empezar una nueva vida?</h3><p>Se perderá el progreso de '+esc(modal.name)+' ('+modal.age+' años). Esta acción no se puede deshacer.</p><button class="btn danger" data-act="newok">Sí, empezar de nuevo</button><button class="btn ghost" data-act="close">Cancelar</button></div></div>';
  if(modal.menu)return '<div class="ov"><div class="md"><h3>Menú</h3>'+themePick()+'<button class="btn ghost" data-act="ach">Logros</button><button class="btn" data-act="home">Guardar y salir</button><button class="btn ghost" data-act="close">Seguir jugando</button></div></div>';
  if(modal.res!==null)return '<div class="ov"><div class="md"><p>'+esc(modal.res)+'</p><button class="btn" data-act="next">Continuar</button></div></div>';
  return '<div class="ov"><div class="md"><div class="ageb">Edad '+S.age+'</div><p>'+esc(modal.ev.text)+'</p>'+
    modal.ev.ch.map((c,i)=>'<button class="btn ghost" data-act="choose" data-i="'+i+'">'+esc(c.t)+'</button>').join('')+'</div></div>';
}

function tabVida(){
  return '<div class="log">'+S.log.slice(0,60).map(l=>'<div class="entry"><span class="age">'+l.a+'</span><div class="etxt">'+(l.c?'<small>'+esc(l.c)+'</small>':'')+'<p>'+esc(l.t)+'</p></div></div>').join('')+'</div>';
}

function actVisible(a){
  return (S.jail?!!a.jail:!a.jail)&&S.age>=a.min&&(!a.max||S.age<=a.max)&&(!a.show||a.show());
}

function tabAct(){
  return '<div class="grid">'+ACTS.filter(actVisible).map(a=>{
    const done=S.done[a.id],poor=a.c>0&&S.money<a.c;
    return '<button class="act" data-act="act" data-id="'+a.id+'"'+(done||poor?' disabled':'')+'><b>'+a.n+'</b><small>'+(a.c?fmt(a.c):'Gratis')+(done?', ya hecho este año':poor?', sin fondos':'')+'</small></button>';
  }).join('')+'</div>';
}

function tabTrab(){
  if(S.jail){
    const j=S.jail;
    return '<div class="card"><b>'+esc(occ())+'</b><p>Cumples condena por '+esc(j.crime)+'. Te quedan '+yrs(j.left)+'.</p><p>Conducta: '+behLabel(j.beh)+'</p></div><p class="note">Mientras estés preso no puedes trabajar ni estudiar fuera. Usa las actividades de la prisión para portarte bien: una buena conducta puede darte una audiencia de libertad condicional.</p>';
  }
  let h='<div class="card"><b>'+esc(occ())+'</b>';
  if(S.job){
    h+='<p>Sueldo: '+fmt(S.job.s)+' al año'+(S.age<18?' (medio sueldo mientras sigues en la escuela)':'')+'</p><div class="mini"><i style="width:'+S.perf+'%"></i></div><small>Rendimiento: '+S.perf+'%</small>'+(S.perf<30?'<p>Tu rendimiento es muy bajo y corres riesgo de que te despidan. Usa Trabajar duro.</p>':'');
    if(canPromote()){
      const nx=jobDef().r[S.job.r+1];
      h+='<p>Próximo ascenso: '+esc(nx[0])+' ('+fmt(nx[1])+'). Necesitas al menos '+PROMO_YEARS[S.job.r]+' años en el puesto y buen rendimiento (70% o más). Llevas '+S.job.y+'. Hay pocas vacantes y compites con otros candidatos.</p>';
    }else h+='<p>Estás en el puesto más alto de tu carrera.</p>';
  }
  else if(S.retired)h+='<p>Pensión: '+fmt(S.pension)+' al año</p>';
  else if(S.age>=21)h+='<p>Recibes una ayuda de '+fmt(8000)+' al año mientras no trabajas.</p>';
  h+='</div>';
  if(S.criminal)h+='<p class="note">Antecedentes penales: '+(S.prisoned?'cumpliste una condena de prisión y en muchos trabajos casi no te contratan.':'te cierran algunos empleos.')+((S.parole||0)>0?' Libertad condicional: '+yrs(S.parole)+'. Cumple tus citas y no cometas delitos.':'')+'</p>';
  if(S.age<16)return h+'<p class="note">Aún eres muy joven para trabajar. Concéntrate en la escuela y en crecer.</p>';
  if(S.uni){
    const c=careerOf(S.career),av=avgOf(S.ugr||[]);
    return h+'<p class="note">Estás estudiando '+(c?c.n:'en la universidad')+', año '+(S.uniYears+1)+' de '+(c?c.y:4)+'.'+(av!==null?' Tu promedio hasta ahora es '+av+'.':'')+' Estudiar por tu cuenta sube tus notas. Podrás trabajar cuando te gradúes.</p>';
  }
  if(S.repeat)return h+'<p class="note">Estás repitiendo el último año de bachillerato. Estudia para aprobarlo.</p>';
  if(S.retired)return h;
  if(S.job){
    h+='<div class="grid"><button class="act" data-act="hard"'+(S.done.hard?' disabled':'')+'><b>Trabajar duro</b><small>Sube rendimiento; cuesta salud, ánimo y relaciones'+((S.burn||0)>=2?' · Cansancio alto':'')+'</small></button>'+
      '<button class="act" data-act="raise"'+(S.done.raise?' disabled':'')+'><b>Pedir aumento</b><small>Necesitas buen rendimiento</small></button>'+
      '<button class="act danger" data-act="quit"><b>Renunciar</b><small>'+(quitArm?'Toca de nuevo para confirmar':'Dejar el empleo')+'</small></button>'+
      (S.age>=60?'<button class="act" data-act="retire"><b>Jubilarte</b><small>Pensión reducida si es antes de los 65</small></button>':'')+'</div>';
  }
  const canUni=S.age>=18&&((S.edu===2&&S.age<=40)||(S.edu===3&&S.age<=45));
  if(canUni){
    const opts=CARRERAS.map((c,i)=>({c:c,i:i})).filter(x=>!(S.deg&&S.deg[x.c.id]!==undefined));
    h+='<h3 class="sec">'+(S.edu===3?'Estudiar otra carrera':'Universidad')+'</h3><p class="note">'+(S.edu===3&&S.gpa!==null&&S.gpa!==undefined?'Tu promedio universitario: '+S.gpa+' (bachillerato: '+S.notas+'). Se usa el más alto. ':'Tu promedio de bachillerato: '+S.notas+'. ')+'Cuanto más alto, más fácil entrar a la carrera que quieras.'+(S.job?' Si te aceptan, dejarás tu trabajo actual.':'')+'</p><div class="grid">'+opts.map(x=>{
      const done=S.done['ua'+x.i];
      return '<button class="act" data-act="uniap" data-i="'+x.i+'"'+(done?' disabled':'')+'><b>'+x.c.n+'</b><small>'+x.c.y+' años, '+(done?'ya postulaste este año':fmt(tuition(x.c))+' al año, '+uniChance(x.c)+'% de ser aceptado')+'</small></button>';
    }).join('')+'</div>';
  }
  if(S.age>=18&&S.edu===1){
    h+='<div class="grid"><button class="act" data-act="retake"><b>Retomar el bachillerato</b><small>Repetir el último año</small></button></div>';
  }
  if(S.job)return h;
  const needy=S.money<2000;
  const keys=S.deg?Object.keys(S.deg):[];
  const list=JOBS.map((j,i)=>({j:j,i:i})).filter(x=>jobOpen(x.j)&&x.j.e<=S.edu&&(x.j.e<3||!keys.length||S.deg[x.j.c]!==undefined)&&(S.edu<3||x.j.e>=3||needy));
  if(!list.length)return h+'<p class="note">Con tu nivel de estudios no hay trabajos disponibles todavía.</p>';
  return h+'<h3 class="sec">Ofertas de empleo</h3><p class="note">Todos empiezan desde abajo y tu promedio pesa mucho ('+(S.edu>=3&&S.gpa!==null?'universitario: '+S.gpa:'bachillerato: '+S.notas)+'). Los puestos mejor pagados se alcanzan ascendiendo con los años.</p><div class="grid">'+list.map(x=>{
    const c=jobChance(x.j);
    const lbl=c>=65?'Probabilidad alta':c>=35?'Probabilidad media':'Probabilidad baja';
    const sr=startRank(x.i);
    return '<button class="act" data-act="apply" data-i="'+x.i+'"'+(S.done['ap'+x.i]?' disabled':'')+'><b>'+x.j.r[sr][0]+'</b><small>Desde '+fmt(x.j.r[sr][1])+' al año, '+lbl+' ('+c+'%)</small></button>';
  }).join('')+'</div>';
}

function jobChance(j){
  if(!jobOpen(j))return 0;
  const int=S.stats.inteligencia;
  const gp=j.e>=3?(S.deg&&S.deg[j.c]!==undefined?S.deg[j.c]:S.gpa):null;
  let m;
  if(j.e>=3&&gp!==null&&gp!==undefined)m=gp*0.75+int*0.25;
  else if(j.e===2&&S.notas!==null)m=S.notas*0.65+int*0.35;
  else m=int;
  const xr=(S.exp&&S.exp[JOBS.indexOf(j)])||0;
  const c=clamp(35+(m-j.i)*1.6+(S.stats.belleza-50)*(PUBLIC_JOBS.includes(j.n)?0.4:0.15)+Math.min(20,xr*7),5,95);
  const f=S.criminal?(j.clean?(S.prisoned?0.25:0.4):(S.prisoned?0.8:1)):1;
  return Math.round(c*f);
}

function tabRel(){
  const ppl=S.people.filter(p=>p.alive).sort((a,b)=>ROLE_ORDER.indexOf(a.role)-ROLE_ORDER.indexOf(b.role));
  const pt=partner();
  let h=ppl.map(p=>{
    const isP=PARTNER_ROLES.includes(p.role);
    let b='<button class="chip" data-act="time" data-id="'+p.id+'"'+(S.done['t'+p.id]?' disabled':'')+'>Pasar tiempo</button>'+
      '<button class="chip" data-act="gift" data-id="'+p.id+'"'+(S.done['g'+p.id]||S.money<50?' disabled':'')+'>Regalo $50</button>';
    if(isP){
      b+='<button class="chip" data-act="date" data-id="'+p.id+'"'+(S.done.date||S.money<80?' disabled':'')+'>Cita $80</button>';
      if(p.role==='Pareja')b+='<button class="chip" data-act="marry" data-id="'+p.id+'"'+(S.age<18||p.age<18||p.rel<70||S.done.marry?' disabled':'')+'>Casarse</button>';
      b+='<button class="chip" data-act="baby" data-id="'+p.id+'"'+(S.age<18||p.age<18||S.age>48||p.rel<60||p.age>46||S.done.baby||kidCount()>=MAX_KIDS||S.money<1500?' disabled':'')+'>Tener hijo $1500</button>';
      b+='<button class="chip danger" data-act="split" data-id="'+p.id+'">Terminar</button>';
    }
    return '<div class="card person"><div class="pav">'+avatarSVG(p.av,p.age,p.rel,56)+'</div><div class="pi"><b>'+esc(p.name)+'</b><small>'+roleLabel(p)+', '+p.age+' años'+(p.job?' · '+esc(p.job):'')+(p.of?' · de '+esc(p.of):'')+'</small><div class="mini"><i style="width:'+clamp(p.rel)+'%"></i></div><div class="chips">'+b+'</div></div></div>';
  }).join('');
  h+='<div class="grid"><button class="act" data-act="friend"'+(S.age<5||S.done.friend?' disabled':'')+'><b>Hacer un amigo</b><small>Conoce gente nueva</small></button>'+
    '<button class="act" data-act="find"'+(S.age<16||pt||S.done.find?' disabled':'')+'><b>Buscar pareja</b><small>'+(pt?'Ya tienes pareja':'Salir a conocer a alguien')+'</small></button>'+
    (S.age>=12&&S.age<=17?'<button class="act" data-act="declare"'+(pt||S.done.declare||S.jail?' disabled':'')+'><b>Declararte</b><small>'+(pt?'Ya tienes pareja':declareLabel())+'</small></button>':'')+'</div>';
  return h;
}

function viewGame(){
  const st=Object.keys(SL).map(k=>'<div class="stat"><div class="sl"><span>'+SL[k]+'</span><b>'+S.stats[k]+'</b></div><div class="bg"><i class="f-'+k+'" style="width:'+S.stats[k]+'%"></i></div></div>').join('');
  const body=tab==='vida'?tabVida():tab==='act'?tabAct():tab==='trab'?tabTrab():tabRel();
  const t=(id,l)=>'<button class="'+(tab===id?'on':'')+'" data-act="tab" data-v="'+id+'">'+l+'</button>';
  return '<div class="game"><header class="top"><div class="av">'+avatarSVG(S.av,S.age,S.stats.felicidad,70)+'</div>'+
    '<div class="who"><h2>'+esc(S.name)+' '+esc(S.surname)+'</h2><p>'+natOf(S.country).f+' '+ageLabel()+', '+esc(occ())+(S.depr?' · Deprimido':'')+(S.notas!==null&&S.age>=6&&(S.age<=24||S.uni)?' · Promedio '+curAvg():'')+'</p><p class="money'+(S.money<0?' neg':'')+'">'+fmt(S.money)+'</p></div>'+
    '<button class="menu" data-act="menu">Menú</button></header>'+
    '<section class="stats">'+st+'</section><main class="content">'+body+'</main>'+
    '<nav class="nav">'+t('vida','Vida')+t('act','Actividades')+'<button class="plus" data-act="age"><b>+1</b><span>año</span></button>'+t('trab','Trabajo')+t('rel','Gente')+'</nav>'+viewModal()+'</div>';
}

let lastView='';
let achFrom='home';
const SCROLLERS=['.content','.create','.home'];
function render(){
  const app=$('#app');
  const key=screen+'|'+tab;
  const keep=key===lastView;
  const saved={};
  if(keep)SCROLLERS.forEach(q=>{const el=app.querySelector(q);if(el)saved[q]=el.scrollTop});
  if(screen==='home')app.innerHTML=viewHome();
  else if(screen==='create')app.innerHTML=viewCreate();
  else if(screen==='dead')app.innerHTML=viewDead();
  else if(screen==='ach')app.innerHTML=viewAch();
  else app.innerHTML=viewGame();
  if(keep)SCROLLERS.forEach(q=>{const el=app.querySelector(q);if(el&&saved[q])el.scrollTop=saved[q]});
  lastView=key;
}

const byId=id=>S.people.find(p=>p.id===id);

const H={
  newgame(){
    const sv=load();
    if(sv&&!sv.dead){modal={confirmNew:true,name:sv.name,age:sv.age};render();return}
    H.newok();
  },
  ach(){achFrom=screen;screen='ach';modal=null;render()},
  achback(){screen=achFrom==='game'||achFrom==='dead'?achFrom:'home';render()},
  newok(){draft=newDraft();screen='create';modal=null;render()},
  cont(){const s=load();if(!s)return;S=s;nat=natOf(S.country);migrate();screen='game';tab='vida';modal=null;queue=[];pendingDie=null;if(S.sev)queue.push(sevEvent());nextModal()},
  country(d){draft.country=d.v;nat=natOf(d.v);render()},
  gender(d){draft.g=d.v;draft.av.g=d.v;if(d.v==='f')draft.av.beard=false;if(!styleOk(draft.av.style,d.v))draft.av.style=d.v==='f'?1:0;if(!accOk(draft.av.acc||0,d.v))draft.av.acc=0;render()},
  setk(d){draft.av[d.k]=+d.v;render()},
  tog(d){draft.av[d.k]=!draft.av[d.k];render()},
  rand(){draft.av=randomAv(draft.g,25);render()},
  begin(){startLife()},
  heir(d){startHeir(d.id)},
  slot(d){pickSlot(+d.v)},
  share(){shareLife()},
  home(){if(S&&!S.dead)save();screen='home';modal=null;render()},
  tab(d){tab=d.v;quitArm=false;render()},
  age(){ageUp()},
  menu(){modal={menu:true};render()},
  theme(d){try{localStorage.setItem(TKEY,d.v)}catch(e){}applyTheme();render()},
  close(){modal=null;render()},
  choose(d){
    const c=modal.ev.ch[+d.i];
    const o=c.p!==undefined?(Math.random()<c.p?c.ok:c.ko):c;
    applyFx(o.fx||{});
    let m=typeof o.msg==='function'?o.msg(modal.ev):o.msg;
    if(o.run){const r=o.run(modal.ev);if(typeof r==='string')m=r}
    log(m,modal.ev.text+' → '+c.t);
    modal.res=m;
    save();render();
  },
  next(){nextModal()},
  act(d){
    const a=ACTS.find(x=>x.id===d.id);
    if(!a||!actVisible(a)||S.done[a.id]||(a.c>0&&S.money<a.c))return;
    S.done[a.id]=1;
    S.acts=S.acts||{};
    S.acts[a.id]=(S.acts[a.id]||0)+1;
    S.money-=a.c;
    const r=a.run();
    applyFx(r.fx);
    log(r.msg);
    toast(r.msg);
    if(S.stats.salud<=0){die(sickCause());return}
    if(a.id==='party'&&S.age>=18&&Math.random()<0.45){
      queue.push(partyAfter());
      save();
      nextModal();
      return;
    }
    if(queue.length){
      save();
      nextModal();
      return;
    }
    save();render();
  },
  apply(d){
    const j=JOBS[+d.i];
    if(S.jail){toast('Estás cumpliendo condena.');return}
    if(!j||S.done['ap'+d.i])return;
    S.done['ap'+d.i]=1;
    if(Math.random()*100<jobChance(j)){
      hire(+d.i);
      log('Conseguiste trabajo como '+S.job.n+'. Ganas '+fmt(S.job.s)+' al año.');
      tl('Empezaste a trabajar como '+S.job.n+'.');
      toast('¡Te contrataron como '+S.job.n+'!');
    }else{
      log('No te contrataron como '+j.r[startRank(+d.i)][0]+'.');
      toast('No te contrataron.');
      applyFx({felicidad:-2});
    }
    save();render();
  },
  hard(){
    if(!S.job||S.done.hard)return;
    S.done.hard=1;
    S.burn=(S.burn||0)+1;
    S.hardN=(S.hardN||0)+1;
    const gain=Math.max(3,rnd(8,15)-(S.burn-1)*3);
    S.perf=clamp(S.perf+gain);
    applyFx({felicidad:-rnd(4,7),salud:-rnd(2,4)});
    S.people.forEach(p=>{if(p.alive)p.rel=clamp(p.rel-rnd(2,5))});
    if(S.burn>=3&&Math.random()<0.35*(S.burn-2)){
      applyFx({salud:-rnd(4,8),felicidad:-8});
      S.perf=clamp(S.perf-rnd(5,12));
      log('Sufriste agotamiento por trabajar sin descanso. Tu salud, tu ánimo y tu rendimiento se resintieron.');
      tl('Sufriste agotamiento por exceso de trabajo.');
      S.burnouts=(S.burnouts||0)+1;
      toast('Agotamiento por exceso de trabajo.');
    }else{
      toast('Trabajaste muy duro. Tu familia y amigos lo notaron.');
    }
    save();render();
  },
  raise(){
    if(!S.job||S.done.raise)return;
    S.done.raise=1;
    if(S.perf>=65&&S.job.s>=rankCap()){
      log('Tu jefe dice que ya estás en el tope de tu puesto. Necesitas un ascenso para ganar más.');
      toast('Estás en el tope de tu puesto.');
    }else if(S.perf>=65&&Math.random()<0.7){
      S.job.s=Math.min(rankCap(),Math.round(S.job.s*1.06));
      log('Tu jefe te dio un aumento. Ahora ganas '+fmt(S.job.s)+' al año.');
      toast('¡Te dieron el aumento!');
    }else if(S.perf<40&&Math.random()<0.4){
      log('Pediste un aumento y te despidieron.');
      dismiss(false);
      applyFx({felicidad:-10});
      toast('Te despidieron.');
    }else{
      log('Tu jefe rechazó tu petición de aumento.');
      applyFx({felicidad:-2});
      toast('Te negaron el aumento.');
    }
    save();
    if(queue.length)nextModal();else render();
  },
  uniap(d){
    const i=+d.i,c=CARRERAS[i];
    if(!c||S.done['ua'+i]||S.uni||S.age<18||S.retired||S.jail)return;
    if(S.edu===2){if(S.age>40)return}
    else if(S.edu===3){if(S.age>45||(S.deg&&S.deg[c.id]!==undefined))return}
    else return;
    S.done['ua'+i]=1;
    if(Math.random()*100<uniChance(c)){
      const m=startUni(c.id);
      tl('Entraste a la universidad: '+c.n+'.');
      applyFx({felicidad:6});
      log(m);
      toast('¡Te aceptaron en '+c.n+'!');
    }else{
      applyFx({felicidad:-5});
      log('No te aceptaron en '+c.n+'. Con mejores notas podrás volver a postular.');
      toast('No te aceptaron.');
    }
    save();render();
  },
  retake(){
    if(S.edu!==1||S.age<18||S.repeat)return;
    S.repeat=true;
    if(S.job){log('Dejaste tu trabajo como '+S.job.n+' para repetir el bachillerato.');S.job=null}
    log('Decidiste repetir el último año de bachillerato.');
    toast('Repetirás el último año.');
    save();render();
  },
  quit(){
    if(!S.job)return;
    if(!quitArm){
      quitArm=true;
      toast('Toca Renunciar otra vez para confirmar.');
      render();
      return;
    }
    quitArm=false;
    log('Renunciaste a tu trabajo como '+S.job.n+'.');
    S.job=null;
    save();render();
  },
  retire(){
    if(!S.job||S.age<60||S.retired)return;
    doRetire();
    toast('Te jubilaste.');
    save();render();
  },
  time(d){
    const p=byId(d.id);
    if(!p||S.done['t'+p.id])return;
    S.done['t'+p.id]=1;
    p.rel=clamp(p.rel+Math.round(rnd(5,12)*(S.depr?0.5:1)));
    applyFx({felicidad:rnd(2,5)});
    log('Pasaste tiempo con '+p.name+'.');
    toast('Pasaste tiempo con '+p.name+'.');
    save();render();
  },
  gift(d){
    const p=byId(d.id);
    if(!p||S.done['g'+p.id]||S.money<50)return;
    S.done['g'+p.id]=1;
    S.money-=50;
    p.rel=clamp(p.rel+rnd(6,14));
    applyFx({felicidad:2});
    log('Le hiciste un regalo a '+p.name+'.');
    toast('Le encantó el regalo.');
    save();render();
  },
  date(d){
    const p=byId(d.id);
    if(!p||S.done.date||S.money<80)return;
    S.done.date=1;
    S.money-=80;
    p.rel=clamp(p.rel+rnd(8,14));
    applyFx({felicidad:rnd(3,6)});
    log('Tuviste una cita con '+p.name+'.');
    toast('Fue una cita preciosa.');
    save();render();
  },
  marry(d){
    const p=byId(d.id);
    if(!p||S.done.marry||p.role!=='Pareja'||p.rel<70||S.age<18||p.age<18)return;
    S.done.marry=1;
    if(Math.random()<p.rel/100){
      p.role=p.g==='f'?'Esposa':'Esposo';
      S.money-=3000;
      applyFx({felicidad:15});
      log('Te casaste con '+p.name+'.');
      tl('Te casaste con '+p.name+'.');
      toast('¡Se casaron!');
    }else{
      p.rel=clamp(p.rel-20);
      applyFx({felicidad:-10});
      log(p.name+' rechazó tu propuesta de matrimonio.');
      toast('Rechazó tu propuesta.');
    }
    save();render();
  },
  baby(d){
    const p=byId(d.id);
    if(!p||S.done.baby||S.age<18||p.age<18||S.age>48||p.age>46||p.rel<60||kidCount()>=MAX_KIDS||S.money<1500)return;
    S.done.baby=1;
    if(Math.random()<0.55){
      S.money-=1500;
      const g=pick(['m','f']);
      const c=person(g==='m'?'Hijo':'Hija',g,0,100,S.surname);
      S.people.push(c);
      applyFx({felicidad:10});
      log('Tuviste un hijo con '+p.name+': '+c.name+'.');
      tl('Nació '+c.name+', tu '+(g==='m'?'hijo':'hija')+'.');
      toast('¡Nació '+c.name+'!');
    }else{
      log('Tú y '+p.name+' no lograron concebir este año.');
      toast('No lo lograron este año.');
    }
    save();render();
  },
  split(d){
    const p=byId(d.id);
    if(!p)return;
    S.people=S.people.filter(x=>x!==p);
    applyFx({felicidad:-8});
    log('Terminaste tu relación con '+p.name+'.');
    save();render();
  },
  friend(){
    if(S.age<5||S.done.friend)return;
    S.done.friend=1;
    const fc=clamp(0.8+(S.stats.felicidad-50)*0.004+(S.stats.belleza-50)*0.002-(S.depr?0.3:0),0.3,0.95);
    if(Math.random()<fc){
      const g=pick(['m','f']);
      const f=person('Amigo',g,Math.max(5,S.age+rnd(-3,3)),45,pick(nat.sn));
      S.people.push(f);
      applyFx({felicidad:4});
      log('Hiciste un nuevo amigo: '+f.name+'.');
      toast('Nuevo amigo: '+f.name+'.');
    }else{
      log('Intentaste hacer amigos, pero no conectaste con nadie.');
      toast('No conectaste con nadie.');
    }
    save();render();
  },
  declare(){
    if(S.age<12||S.age>17||partner()||S.done.declare||S.jail)return;
    S.done.declare=1;
    const q=partnerObj(55);
    if(Math.random()*100<declareChance()){
      S.people.push(q);
      applyFx({felicidad:rnd(7,11)});
      log('Te declaraste a '+q.name+' y aceptó salir contigo.');
      tl('Empezaste a salir con '+q.name+'.');
      toast('¡Aceptó! Ahora sales con '+q.name+'.');
    }else{
      applyFx({felicidad:-rnd(3,6)});
      log('Te declaraste a '+q.name+', pero te dijo que no.');
      toast('Te rechazaron.');
    }
    save();render();
  },
  find(){
    if(S.age<16||partner()||S.done.find)return;
    S.done.find=1;
    const c=clamp(35+(S.stats.belleza-50)*0.5+(S.stats.felicidad-50)*0.2-(S.depr?20:0),10,85);
    if(Math.random()*100<c){
      const q=makePartner();
      applyFx({felicidad:8});
      log('Conociste a '+q.name+' y empezaron a salir.');
      tl('Conociste a '+q.name+'.');
      toast('Ahora sales con '+q.name+'.');
    }else{
      applyFx({felicidad:-3});
      log('Saliste a conocer gente, pero no hubo química con nadie.');
      toast('No conociste a nadie especial.');
    }
    save();render();
  }
};

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');
  if(!t||t.disabled)return;
  const f=H[t.dataset.act];
  if(f)f(t.dataset);
});

document.addEventListener('input',e=>{
  if(!draft)return;
  if(e.target.id==='in-name')draft.name=e.target.value;
  if(e.target.id==='in-sur')draft.surname=e.target.value;
  const previewName=document.querySelector('.stage-name');
  if(previewName)previewName.textContent=(draft.name.trim()||'Tu personaje')+' '+draft.surname.trim();
});

render();
