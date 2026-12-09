(function(){
const ev=id=>EVENTS.find(e=>e.id===id);
const seeds=[];
const store=()=>S.chain||(S.chain={p:{},d:{}});
const plant=(id,a,b,n)=>{const c=store();if(c.d[id])return;c.d[id]=1;c.p[id]={at:S.age,due:S.age+rnd(a,b),n:n||''}};
const on=(id,i,id2,a,b,branch,name)=>{
  const e=ev(id);
  if(!e)return;
  if(seeds.indexOf(id)<0)seeds.push(id);
  const o=branch?e.ch[i][branch]:e.ch[i],old=o.run;
  o.run=x=>{
    const r=old?old(x):undefined;
    plant(id2,a,b,name?name(x):'');
    return r;
  };
};
const C=(t,fx,msg,run)=>({t:t,fx:fx,msg:msg,run:run});
const R=(t,p,ok,ko)=>({t:t,p:p,ok:ok,ko:ko});
const O=(fx,msg,run)=>({fx:fx,msg:msg,run:run});
const friend=(n,rel)=>{
  let f=S.people.find(p=>p.alive&&p.name===n);
  if(!f){f=person('Amigo',pick(['m','f']),S.age,rel,'');f.name=n;f.fn=n.split(' ')[0];S.people.push(f)}
  f.rel=clamp(Math.max(f.rel,rel));
};
const perf=n=>{if(S.job)S.perf=clamp(S.perf+n)};
const last=()=>S.people[S.people.length-1].name;

on('nuevo-companero',0,'socio',14,24,null,last);
on('pelea-amigo',2,'rencor',8,18,null,x=>x.w.name);
on('gatito',0,'gato',11,15);
on('musica',0,'escenario',12,22);
on('banda',0,'reunion-banda',12,22);
on('tatuaje',0,'tatuaje',6,14);
on('dulces',1,'tendero',18,30,'ok');
on('alcohol',2,'higado',12,24);
on('diario',0,'diario',15,35);
on('ciencia',0,'mentor',9,15,'ok');
on('vecina-ayuda',0,'testamento-vecina',6,14);
on('baile-graduacion',0,'reencuentro',7,16,'ok');

const T={
'socio':n=>['Aquel compañero nuevo al que nadie hablaba, '+n+', ahora tiene una empresa y quiere que inviertas con él.',[
  R('Invertir $2,000',0.65,O({dinero:6000,felicidad:8},'El negocio creció y multiplicaste tu dinero.',()=>friend(n,80)),O({dinero:-2000,felicidad:-5},'El negocio quebró. '+n+' te pidió perdón.',()=>friend(n,55))),
  C('Solo tomar un café y recordar',{felicidad:6},'Te dijo que nunca olvidó que fuiste el primero en saludarle.',()=>friend(n,75))]],
'rencor':n=>S.job?['En tu trabajo entra alguien con poder sobre tu puesto: '+n+', a quien sacaste de tu vida.',[
  R('Pedir perdón por lo de entonces',0.7,O({felicidad:6},'Se rieron de aquella pelea y volvieron a ser amigos.',()=>{friend(n,65);perf(8)}),O({felicidad:-4},'No ha olvidado nada.',()=>perf(-12))),
  C('Fingir que no le conoces',{felicidad:-3},'El ambiente quedó helado.',()=>perf(-8))]]:
['Te cruzas en la calle con '+n+', a quien sacaste de tu vida.',[
  C('Pedir perdón',{felicidad:5},'Hicieron las paces después de tantos años.',()=>friend(n,60)),
  C('Cruzar de acera',{felicidad:-3},'Te quedaste pensando en lo que pudo ser.')]],
'gato':()=>['El gatito que recogiste bajo la lluvia ya es muy viejo y está enfermo.',[
  C('Pagar el tratamiento',{dinero:-600,felicidad:-2},'Le regalaste un año más a tu lado.'),
  C('Acompañarle hasta el final',{felicidad:-7},'Se durmió en tu regazo.')]],
'escenario':()=>['En un bar necesitan músico y recuerdas tus clases de niño.',[
  R('Subir al escenario',0.65,O({dinero:900,felicidad:10},'Te aplaudieron de pie y te contrataron varias noches.'),O({felicidad:-4},'Tenías los dedos oxidados.')),
  C('Quedarte entre el público',{felicidad:-1},'Te picaron las manos toda la noche.')]],
'reunion-banda':()=>['Tu banda de la escuela quiere volver a tocar junta.',[
  R('Volver a los ensayos',0.5,O({dinero:2500,felicidad:12},'Un vídeo del concierto se hizo viral.'),O({dinero:-200,felicidad:4},'Sonó fatal, pero se divirtieron muchísimo.')),
  C('Decir que esa etapa terminó',{felicidad:-3},'Tocaron sin ti.')]],
'tatuaje':()=>['En una entrevista importante se te ve el tatuaje que te hiciste a escondidas.',[
  R('Mostrarlo con naturalidad',0.6,O({felicidad:5},'Les gustó tu autenticidad.',()=>perf(5)),O({felicidad:-4},'No causó buena impresión.',()=>perf(-6))),
  C('Borrarlo con láser',{dinero:-900,salud:-1,felicidad:-1},'Dolió más quitarlo que hacerlo.')]],
'tendero':()=>['Reconoces al dueño de la tienda donde te llevaste un dulce sin pagar. Está a punto de cerrar el negocio.',[
  C('Confesar y pagarle con creces',{dinero:-300,felicidad:9},'Se emocionó. Dijo que siempre lo supo.'),
  C('Comprar algo y callar',{dinero:-20,felicidad:-2},'La culpa seguía ahí.')]],
'higado':()=>['Un análisis muestra que tu hígado arrastra los excesos que empezaron en tu adolescencia.',[
  C('Dejar el alcohol',{salud:6,felicidad:-3},'Los siguientes análisis mejoraron.'),
  C('No cambiar nada',{salud:-12},'El médico salió muy preocupado.',()=>mark('drink'))]],
'diario':()=>['Encuentras el diario que escribías de joven.',[
  R('Convertirlo en un libro',0.35,O({dinero:5000,felicidad:10},'Miles de personas se vieron en tus páginas.'),O({felicidad:3,inteligencia:2},'Nadie lo publicó, pero escribirlo te sanó.')),
  C('Leerlo a solas',{felicidad:5},'Te reconciliaste con quien fuiste.')]],
'mentor':()=>['Un jurado de aquella feria de ciencias todavía recuerda tu experimento y te ofrece un proyecto.',[
  C('Aceptar',{inteligencia:5,dinero:3000,felicidad:5},'Tu viejo experimento se volvió algo serio.',()=>perf(8)),
  C('Rechazar',{felicidad:-1},'Tu vida ya va por otro camino.')]],
'testamento-vecina':()=>['La vecina a la que ayudabas con las bolsas falleció y te dejó algo en su testamento.',[
  C('Aceptar la herencia',{dinero:7000,felicidad:2},'Incluía una nota: «Por no tener nunca prisa».'),
  C('Donarla en su nombre',{felicidad:10},'Sentiste que ella lo habría aprobado.')]],
'reencuentro':()=>['La persona con la que fuiste al baile de graduación te escribe.',partner()?[
  C('Contarle que tienes pareja',{felicidad:2},'Se alegró por ti.',()=>{const p=partner();if(p)p.rel=clamp(p.rel+5)}),
  R('Verse a escondidas',0.4,O({felicidad:4},'Nadie se enteró.'),O({felicidad:-9},'Tu pareja lo descubrió.',()=>{const p=partner();if(p)p.rel=clamp(p.rel-30)}))]:[
  C('Quedar para verse',{felicidad:10},'La chispa seguía ahí y empezaron a salir.',()=>{S.people.push(person('Pareja',pick(['m','f']),S.age,65,pick(nat.sn)))}),
  C('Dejarlo en el recuerdo',{felicidad:1},'Prefieres recordar aquella noche tal como fue.')]]
};

const closing=(id,o)=>{const old=o.run;o.run=x=>{delete store().p[id];return old?old(x):undefined}};

window.chainYear=()=>{
  if(S.jail||queue.length>=3)return;
  const p=store().p;
  const id=Object.keys(p).find(k=>S.age>=p[k].due&&T[k]);
  if(!id)return;
  const v=T[id](p[id].n);
  v[1].forEach(c=>{if(c.ok){closing(id,c.ok);closing(id,c.ko)}else closing(id,c)});
  queue.push({text:'Hace '+yrs(S.age-p[id].at)+'… '+v[0],ch:v[1]});
};

const fate=()=>{
  if(!S.fate)S.fate=seeds.slice().sort(()=>Math.random()-0.5).slice(0,5);
  return S.fate;
};
seeds.forEach(id=>Object.defineProperty(ev(id),'wt',{get:()=>fate().indexOf(id)>=0?8:1}));
})();
