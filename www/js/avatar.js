const SKINS=['#fde0c8','#f3c9a0','#d9a272','#b57a50','#8a5636','#5e3a24'];
const HAIRS=['#1c1410','#3b2416','#6b4423','#b5651d','#d9b44a','#c0392b','#2b2b6b','#7a3fb0'];
const EYES=['#3b2a1a','#2d6a4f','#2e5f9e','#6b6b6b'];
const CLOTHES=['#ef4444','#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#1f2937','#e5e7eb'];
const STYLES=['Corto','Largo','Rizado','Moño','Rapado'];

function shade(h,f){
  const n=parseInt(h.slice(1),16);
  const r=Math.round(((n>>16)&255)*f);
  const g=Math.round(((n>>8)&255)*f);
  const b=Math.round((n&255)*f);
  return 'rgb('+r+','+g+','+b+')';
}

function avatarSVG(c,age,mood,size){
  const skin=SKINS[c.skin];
  const eye=EYES[c.eyes];
  const cl=CLOTHES[c.clothes];
  const old=age>=60;
  const hair=old?'#d4d4d8':HAIRS[c.hair];
  const sc=age<2?0.62:age<13?0.78+age*0.012:1;
  const ty=(1-sc)*100;
  const dark=shade(skin,0.82);
  const cap='<path d="M25 44 Q22 14 50 14 Q78 14 75 44 Q68 27 50 27 Q32 27 25 44Z" fill="'+hair+'"/>';
  let back='';
  let front='';
  if(c.style===1)back='<path d="M22 46 Q18 94 30 98 L70 98 Q82 94 78 46 Z" fill="'+hair+'"/>';
  if(c.style===0||c.style===1)front=cap;
  if(c.style===2){for(let i=0;i<6;i++)front+='<circle cx="'+(28+i*8.8)+'" cy="'+(i%2?22:26)+'" r="9" fill="'+hair+'"/>'}
  if(c.style===3)front='<circle cx="50" cy="11" r="8" fill="'+hair+'"/>'+cap;
  if(c.style===4)front='<path d="M27 38 Q50 12 73 38 Q50 25 27 38Z" fill="'+hair+'" opacity=".85"/>';
  if(age<2){back='';front=''}
  const beard=c.beard&&age>=18&&c.g==='m';
  const mouthColor=beard?'#f0b8a8':c.g==='f'?'#b0405a':'#7a2e2e';
  let mouth;
  if(mood>=60)mouth='M41 58 Q50 67 59 58';
  else if(mood<=35)mouth='M41 63 Q50 55 59 63';
  else mouth='M42 60 L58 60';
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="'+size+'" height="'+size+'">';
  s+='<g transform="translate('+(50-50*sc)+' '+ty+') scale('+sc+')">';
  s+=back;
  s+='<path d="M14 100 Q16 76 50 74 Q84 76 86 100 Z" fill="'+cl+'"/>';
  s+='<rect x="43" y="62" width="14" height="16" fill="'+dark+'"/>';
  s+='<circle cx="26" cy="46" r="5" fill="'+skin+'"/><circle cx="74" cy="46" r="5" fill="'+skin+'"/>';
  s+='<ellipse cx="50" cy="44" rx="24" ry="27" fill="'+skin+'"/>';
  s+=front;
  s+='<circle cx="40" cy="46" r="4.2" fill="#fff"/><circle cx="60" cy="46" r="4.2" fill="#fff"/>';
  s+='<circle cx="40.5" cy="46.5" r="2.4" fill="'+eye+'"/><circle cx="60.5" cy="46.5" r="2.4" fill="'+eye+'"/>';
  s+='<path d="M35 38 Q40 35 45 38 M55 38 Q60 35 65 38" stroke="'+hair+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  if(beard)s+='<path d="M27 52 Q28 80 50 80 Q72 80 73 52 Q70 58 50 56 Q30 58 27 52Z" fill="'+hair+'"/>';
  s+='<path d="'+mouth+'" stroke="'+mouthColor+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  if(age>=55)s+='<path d="M34 36 q4 -2 8 0 M58 36 q4 -2 8 0 M30 52 q3 4 3 8 M70 52 q-3 4 -3 8" stroke="'+dark+'" stroke-width="1" fill="none"/>';
  if(c.glasses&&age>=3)s+='<g fill="none" stroke="#222" stroke-width="1.6"><circle cx="40" cy="46" r="7"/><circle cx="60" cy="46" r="7"/><path d="M47 46h6"/></g>';
  s+='</g></svg>';
  return s;
}

function randomAv(g,age){
  return {
    skin:rnd(0,SKINS.length-1),
    hair:rnd(0,HAIRS.length-1),
    style:g==='f'?pick([1,1,2,3]):pick([0,0,2,4]),
    eyes:rnd(0,EYES.length-1),
    clothes:rnd(0,CLOTHES.length-1),
    glasses:Math.random()<0.2,
    beard:g==='m'&&Math.random()<0.3,
    g:g
  };
}
