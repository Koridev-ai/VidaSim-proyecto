const SLOTKEY='vidasim_slot';
let slot=(()=>{try{return +localStorage.getItem(SLOTKEY)||1}catch(e){return 1}})();
const slotKey=n=>n===1?'vidasim_save':'vidasim_save_'+n;

function slotButtons(){
  return [1,2,3].map(n=>{
    let s=null;
    try{s=JSON.parse(localStorage.getItem(slotKey(n)))}catch(e){}
    return '<button class="btn'+(n===slot?'':' ghost')+'" data-act="slot" data-v="'+n+'">Ranura '+n+': '+(s?esc(s.name)+(s.dead?' †':' ('+s.age+')'):'vacía')+'</button>';
  }).join('');
}

function pickSlot(n){
  slot=n;
  S=null;
  try{localStorage.setItem(SLOTKEY,n)}catch(e){}
  render();
}

function lifeText(){
  const sc=lifeScore();
  const count=r=>S.people.filter(p=>r.includes(p.role)).length;
  return [
    'VidaSim: '+S.name+' '+S.surname+' '+natOf(S.country).f,
    lifeTitle(sc)+' · '+sc.tot+' puntos ('+lifeRank(sc.tot)+')',
    'Vivió '+yrs(S.age)+' y falleció por '+S.cause+'.',
    'Último trabajo: '+(S.job?S.job.n:S.retired?'jubilado':'ninguno'),
    'Dinero: '+fmt(S.money),
    'Hijos: '+count(['Hijo','Hija'])+' · Nietos: '+count(['Nieto','Nieta']),
    'Generación '+(S.gen||1)
  ].join('\n');
}

function shareLife(){
  const text=lifeText();
  const copy=()=>{
    if(!navigator.clipboard){toast('No se pudo compartir.');return}
    navigator.clipboard.writeText(text).then(()=>toast('Resumen copiado.'),()=>toast('No se pudo copiar.'));
  };
  const cap=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Share;
  if(cap)cap.share({text:text}).catch(()=>{});
  else if(navigator.share)navigator.share({text:text}).catch(()=>{});
  else copy();
}
