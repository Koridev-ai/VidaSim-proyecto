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
  const female=c.g==='f', baby=age<2, child=age>=2&&age<13;
  const dark=shade(skin,.84), brow=shade(hair,.72), collar=shade(cl,.8), wrinkle=shade(skin,.88);
  const sc=baby?.8:child?.88:1, ty=(1-sc)*112;
  const happy=mood>=60, sad=mood<=35;
  const ink=female?'#d9546e':'#8a3f4a';
  const beard=!baby&&!child&&c.beard&&age>=18&&c.g==='m';
  const wrap=s=>child?'<g transform="translate(50 76) scale(1.1) translate(-50 -76)">'+s+'</g>':s;
  const eyeAt=(x,y,rx,ry,hx,hy,hr)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+eye+'"/><ellipse cx="'+x+'" cy="'+(y+.3)+'" rx="'+(rx*.55)+'" ry="'+(ry*.62)+'" fill="#111"/><circle cx="'+hx+'" cy="'+hy+'" r="'+hr+'" fill="#fff"/>';
  let back='',body='',head='';

  if(baby){
    const mouth=happy?'M45 66 Q50 72 55 66':sad?'M45 70 Q50 65 55 70':'M46 68 Q50 69.5 54 68';
    body='<path d="M18 112 Q18 88 38 83 L62 83 Q82 88 82 112Z" fill="'+cl+'"/>'
      +'<rect x="43" y="72" width="14" height="13" fill="'+dark+'"/>'
      +'<path d="M41 83 Q50 94 59 83Z" fill="'+dark+'"/>'
      +'<path d="M40 83 Q50 95 60 83" stroke="'+collar+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    head='<circle cx="19" cy="55" r="5.5" fill="'+skin+'"/><circle cx="81" cy="55" r="5.5" fill="'+skin+'"/>'
      +'<ellipse cx="50" cy="50" rx="31" ry="28" fill="'+skin+'"/>'
      +'<path d="M50 23 Q41 20 44 12 Q50 15 50 23 Q50 15 56 12 Q59 20 50 23Z" fill="'+hair+'"/>'
      +'<circle cx="32" cy="64" r="5" fill="#f4978e" opacity=".5"/><circle cx="68" cy="64" r="5" fill="#f4978e" opacity=".5"/>'
      +eyeAt(38,54,4,4.8,39.3,52.4,1.4)+eyeAt(62,54,4,4.8,60.7,52.4,1.4)
      +'<path d="M48.8 61 Q50 62.4 51.2 61" stroke="'+dark+'" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
      +'<path d="'+mouth+'" stroke="'+ink+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
  }else{
    const cap='M23 48 Q20 12 50 12 Q80 12 77 48 Q72 32 64 28 Q50 34 36 28 Q28 32 23 48Z';
    let front='',strands='';
    if(c.style===1){
      back='<path d="M21 50 Q18 12 50 11 Q82 12 79 50 L82 98 Q50 106 18 98Z" fill="'+hair+'"/>';
      strands='<path d="M22 56 Q18 84 26 100 Q32 88 30 66Z M78 56 Q82 84 74 100 Q68 88 70 66Z" fill="'+hair+'"/>';
      front='<path d="M23 48 Q20 12 50 12 Q80 12 77 48 Q70 30 50 24 Q30 30 23 48Z" fill="'+hair+'"/>';
    }else if(c.style===2){
      front=[[28,22],[39,15],[50,12],[61,15],[72,22],[24,33],[76,33]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="'+hair+'"/>').join('')
        +'<path d="M23 48 Q20 18 50 18 Q80 18 77 48 Q72 32 64 28 Q50 34 36 28 Q28 32 23 48Z" fill="'+hair+'"/>';
    }else if(c.style===3){
      front='<circle cx="50" cy="10" r="10" fill="'+hair+'"/><path d="'+cap+'" fill="'+hair+'"/>';
    }else if(c.style===4){
      front='<path d="M25 42 Q24 17 50 17 Q76 17 75 42 Q70 30 50 29 Q30 30 25 42Z" fill="'+hair+'" opacity=".7"/>';
    }else{
      front='<path d="'+cap+'" fill="'+hair+'"/>';
    }
    const mouth=happy?'M43 64.5 Q50 70 57 64.5':sad?'M43 68 Q50 62.5 57 68':'M44 65.5 Q50 67 56 65.5';
    body='<path d="M12 112 Q12 82 38 77 L62 77 Q88 82 88 112Z" fill="'+cl+'"/>'
      +'<rect x="42" y="66" width="16" height="14" fill="'+dark+'"/>'
      +'<path d="M42 77 L50 89 L58 77Z" fill="'+dark+'"/>'
      +'<path d="M40 77 Q50 91 60 77" stroke="'+collar+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    head=strands
      +'<circle cx="24" cy="52" r="6" fill="'+skin+'"/><circle cx="76" cy="52" r="6" fill="'+skin+'"/>'
      +'<ellipse cx="50" cy="46" rx="26" ry="28" fill="'+skin+'"/>'
      +'<circle cx="33" cy="59" r="4" fill="#f4978e" opacity=".4"/><circle cx="67" cy="59" r="4" fill="#f4978e" opacity=".4"/>'
      +(beard?'<path d="M25 56 Q28 82 50 82 Q72 82 75 56 Q66 68 50 68 Q34 68 25 56Z" fill="'+hair+'"/>':'')
      +front
      +'<path d="M34 43 Q39.5 40 45 42 M66 43 Q60.5 40 55 42" stroke="'+brow+'" stroke-width="'+(female?2:2.6)+'" fill="none" stroke-linecap="round"/>'
      +eyeAt(40,51,3.4,4.2,41,49.6,1.1)+eyeAt(60,51,3.4,4.2,59,49.6,1.1)
      +(female?'<path d="M36 47 l-3 -2 M64 47 l3 -2" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/>':'')
      +'<path d="M48.5 58 Q50 60 51.5 58" stroke="'+dark+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      +'<path d="'+mouth+'" stroke="'+(beard?'#e8a9a0':ink)+'" stroke-width="'+(female?2.6:2.2)+'" fill="none" stroke-linecap="round"/>'
      +(age>=55?'<path d="M33 62 q-2 3 0 6 M67 62 q2 3 0 6 M29 50 q-1 3 0 5 M71 50 q1 3 0 5" stroke="'+wrinkle+'" stroke-width="1.2" fill="none" stroke-linecap="round"/>':'')
      +(c.glasses&&age>=3?'<g fill="none" stroke="#2b2b3a" stroke-width="2"><circle cx="40" cy="51" r="8.5"/><circle cx="60" cy="51" r="8.5"/><path d="M48.5 51h3M31.5 50 L25 48 M68.5 50 L75 48"/></g>':'');
  }

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 112" width="'+size+'" height="'+size+'">'
    +'<g transform="translate('+(50-50*sc)+' '+ty+') scale('+sc+')">'
    +wrap(back)+body+wrap(head)
    +'</g></svg>';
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
