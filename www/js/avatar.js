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
  const skin=SKINS[c.skin]||SKINS[2], eye=EYES[c.eyes]||EYES[0], cl=CLOTHES[c.clothes]||CLOTHES[0];
  const old=age>=60, hair=old?'#c9c6d2':(HAIRS[c.hair]||HAIRS[0]);
  const dark=shade(skin,.78), blush=shade(skin,1.12), sc=age<2?.66:age<13?.84:1;
  const ty=(1-sc)*108, female=c.g==='f';
  let back='',front='';
  if(c.style===1) back='<path d="M25 58 Q17 86 23 112 L77 112 Q83 84 75 58Z" fill="'+hair+'"/><path d="M22 68 Q16 95 27 109 M78 68 Q84 95 73 109" stroke="'+shade(hair,.82)+'" stroke-width="4" fill="none"/>';
  if(c.style===2) back='<path d="M25 51 Q12 57 20 82 Q14 95 29 98 L72 98 Q87 88 80 76 Q88 55 75 50Z" fill="'+hair+'"/>';
  const base='<path d="M8 110 Q12 82 36 78 L64 78 Q88 82 92 110Z" fill="'+cl+'"/><path d="M37 81 L50 96 L63 81" fill="'+shade(cl,.82)+'" opacity=".35"/>';
  const neck='<path d="M40 68 L60 68 L61 86 Q50 94 39 86Z" fill="'+dark+'"/>';
  const ears='<ellipse cx="25" cy="49" rx="7" ry="10" fill="'+skin+'"/><ellipse cx="75" cy="49" rx="7" ry="10" fill="'+skin+'"/>';
  const face='<path d="M27 34 Q27 17 50 17 Q73 17 73 34 L71 54 Q68 75 50 78 Q32 75 29 54Z" fill="'+skin+'"/>';
  const hairCap='<path d="M24 45 Q18 18 39 12 Q60 5 74 25 Q79 34 75 48 Q70 35 61 31 Q47 39 29 31Z" fill="'+hair+'"/>';
  if(c.style===0) front=hairCap+'<path d="M27 36 Q38 28 47 32" stroke="'+shade(hair,.82)+'" stroke-width="4" fill="none" stroke-linecap="round"/>';
  if(c.style===1) front=hairCap+'<path d="M27 34 Q24 50 31 57 Q39 45 44 34 Q55 42 68 34 Q73 48 73 56 Q82 43 74 26Z" fill="'+hair+'"/>';
  if(c.style===2) front='<path d="M22 47 Q15 20 36 15 Q47 5 60 13 Q83 14 78 43 L73 53 Q68 38 61 31 Q49 42 37 31 Q30 36 27 51Z" fill="'+hair+'"/>'+[0,1,2,3,4].map(i=>'<circle cx="'+(30+i*10)+'" cy="'+(20+(i%2)*-4)+'" r="8" fill="'+hair+'"/>').join('');
  if(c.style===3) front='<circle cx="50" cy="12" r="10" fill="'+hair+'"/>'+hairCap;
  if(c.style===4) front='<path d="M27 40 Q50 17 73 40 L70 45 Q50 31 30 45Z" fill="'+hair+'"/>';
  if(age<2){back='';front=''}
  const beard=c.beard&&age>=18&&c.g==='m';
  let mouth=mood>=60?'M42 61 Q50 69 58 61':mood<=35?'M42 65 Q50 59 58 65':'M43 63 Q50 64 57 63';
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" width="'+size+'" height="'+size+'">';
  s+='<defs><linearGradient id="shirt" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient></defs>';
  s+='<g transform="translate('+(50-50*sc)+' '+ty+') scale('+sc+')">';
  s+=back+base+neck+ears+face;
  s+='<ellipse cx="39" cy="51" rx="4.5" ry="2.3" fill="'+blush+'" opacity=".45"/><ellipse cx="61" cy="51" rx="4.5" ry="2.3" fill="'+blush+'" opacity=".45"/>';
  s+=front;
  s+='<path d="M33 43 Q39 39 45 43 M55 43 Q61 39 67 43" stroke="'+shade(hair,.78)+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  s+='<ellipse cx="40" cy="49" rx="5" ry="6" fill="#fff"/><ellipse cx="60" cy="49" rx="5" ry="6" fill="#fff"/>';
  s+='<ellipse cx="41" cy="50" rx="2.8" ry="3.8" fill="'+eye+'"/><ellipse cx="61" cy="50" rx="2.8" ry="3.8" fill="'+eye+'"/>';
  s+='<circle cx="42" cy="48" r="1.2" fill="#fff"/><circle cx="62" cy="48" r="1.2" fill="#fff"/>';
  s+='<path d="M50 51 Q47 57 50 57" stroke="'+dark+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  if(beard)s+='<path d="M30 57 Q31 78 50 79 Q69 78 70 57 Q63 66 50 65 Q37 66 30 57Z" fill="'+hair+'"/>';
  s+='<path d="'+mouth+'" stroke="'+(female?'#b94f70':'#884b54')+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  if(age>=55)s+='<path d="M31 46 q3 -2 5 0 M64 46 q3 -2 5 0" stroke="'+dark+'" stroke-width="1" fill="none"/>';
  if(c.glasses&&age>=3)s+='<g fill="none" stroke="#343044" stroke-width="1.8"><rect x="32" y="43" width="16" height="13" rx="5"/><rect x="52" y="43" width="16" height="13" rx="5"/><path d="M48 49h4"/></g>';
  s+='<path d="M8 110 Q12 82 36 78 L50 96 L64 78 Q88 82 92 110Z" fill="url(#shirt)"/>';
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
