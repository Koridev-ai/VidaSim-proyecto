const SKINS=['#fde0c8','#f3c9a0','#d9a272','#b57a50','#8a5636','#5e3a24'];
const HAIRS=['#1c1410','#3b2416','#6b4423','#b5651d','#d9b44a','#c0392b','#2b2b6b','#7a3fb0'];
const EYES=['#3b2a1a','#2d6a4f','#2e5f9e','#6b6b6b'];
const CLOTHES=['#ef4444','#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#1f2937','#e5e7eb'];
const STYLES=['Corto','Largo','Rizado','Moño','Rapado','Flequillo','Bob','Coletas','Mohicano','Pinchos','Afro','Tupé','Calvo','Odango','Hime','Chonmage','Ahoge','Shimada'];
const OUTFITS=['Casual','Uniforme escolar','Kimono','Yukata','Happi'];
const ACCS=['Ninguno','Hachimaki','Mascarilla','Kanzashi'];
const STYLE_G=['x','f','x','f','m','x','f','f','m','m','x','m','m','f','f','m','x','f'];
const styleOk=(i,g)=>STYLE_G[i]==='x'||STYLE_G[i]===g;
const accOk=(i,g)=>i!==3||g==='f';

function shade(h,f){
  const n=parseInt(h.slice(1),16);
  const r=Math.round(((n>>16)&255)*f);
  const g=Math.round(((n>>8)&255)*f);
  const b=Math.round((n&255)*f);
  return 'rgb('+r+','+g+','+b+')';
}

function mix(a,b,t){
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  const f=(sh)=>Math.round(((x>>sh)&255)*(1-t)+((y>>sh)&255)*t);
  return 'rgb('+f(16)+','+f(8)+','+f(0)+')';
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
    const hp=(d,o)=>'<path d="'+d+'" fill="'+hair+'"'+(o?' opacity="'+o+'"':'')+'/>';
    const part='M23 48 Q20 12 50 12 Q80 12 77 48 Q70 30 50 24 Q30 30 23 48Z';
    const bangs='M23 48 Q20 12 50 12 Q80 12 77 48 Q76 38 73 34 Q50 42 27 34 Q24 38 23 48Z';
    const st=styleOk(c.style,c.g)?c.style:(female?1:0);
    if(st===1){
      back=hp('M21 50 Q18 12 50 11 Q82 12 79 50 L82 98 Q50 106 18 98Z');
      strands=hp('M22 56 Q18 84 26 100 Q32 88 30 66Z M78 56 Q82 84 74 100 Q68 88 70 66Z');
      front=hp(part);
    }else if(st===2){
      front=[[28,22],[39,15],[50,12],[61,15],[72,22],[24,33],[76,33]].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="9" fill="'+hair+'"/>').join('')
        +hp('M23 48 Q20 18 50 18 Q80 18 77 48 Q72 32 64 28 Q50 34 36 28 Q28 32 23 48Z');
    }else if(st===3){
      front='<circle cx="50" cy="10" r="10" fill="'+hair+'"/>'+hp(cap);
    }else if(st===4){
      front='<path d="M25 42 Q24 17 50 17 Q76 17 75 42 Q70 30 50 29 Q30 30 25 42Z" fill="'+mix(hair,skin,.3)+'"/>';
    }else if(st===5){
      front=hp(bangs);
    }else if(st===6){
      back=hp('M21 50 Q18 12 50 11 Q82 12 79 50 L80 76 Q50 82 20 76Z');
      strands=hp('M22 52 Q19 66 24 77 Q31 71 30 56Z M78 52 Q81 66 76 77 Q69 71 70 56Z');
      front=hp(bangs);
    }else if(st===7){
      back=hp('M24 40 Q8 44 10 70 Q12 82 20 74 Q22 58 28 52Z M76 40 Q92 44 90 70 Q88 82 80 74 Q78 58 72 52Z');
      front=hp(part)+'<circle cx="23" cy="43" r="3.4" fill="#f472b6"/><circle cx="77" cy="43" r="3.4" fill="#f472b6"/>';
    }else if(st===8){
      front='<path d="M25 42 Q24 17 50 17 Q76 17 75 42 Q70 30 50 29 Q30 30 25 42Z" fill="'+mix(hair,skin,.6)+'"/>'+hp('M41 24 Q40 8 50 3 Q60 8 59 24 Q55 29 50 28 Q45 29 41 24Z');
    }else if(st===9){
      front=hp('M23 48 L21 28 L30 32 L32 14 L41 24 L50 8 L59 24 L68 14 L70 32 L79 28 L77 48 Q72 32 64 28 Q50 34 36 28 Q28 32 23 48Z');
    }else if(st===10){
      back='<circle cx="50" cy="36" r="34" fill="'+hair+'"/>';
      front=hp('M25 44 Q23 20 50 19 Q77 20 75 44 Q70 31 50 29 Q30 31 25 44Z');
    }else if(st===11){
      front=hp(cap)+hp('M34 26 Q34 6 50 6 Q66 6 66 26 Q50 18 34 26Z');
    }else if(st===12){
      front=hp('M24 52 Q21 36 29 28 Q27 40 31 54Z M76 52 Q79 36 71 28 Q73 40 69 54Z');
    }else if(st===13){
      front='<circle cx="27" cy="13" r="9" fill="'+hair+'"/><circle cx="73" cy="13" r="9" fill="'+hair+'"/>'+hp(cap);
    }else if(st===14){
      back=hp('M21 50 Q18 12 50 11 Q82 12 79 50 L80 100 L20 100Z');
      strands=hp('M21 48 Q19 70 20 92 L30 92 Q30 70 30 54Z M79 48 Q81 70 80 92 L70 92 Q70 70 70 54Z');
      front=hp(bangs);
    }else if(st===15){
      front='<path d="M25 42 Q24 17 50 17 Q76 17 75 42 Q70 30 50 29 Q30 30 25 42Z" fill="'+mix(hair,skin,.55)+'"/>'
        +hp('M24 52 Q21 36 29 28 Q27 40 31 54Z M76 52 Q79 36 71 28 Q73 40 69 54Z')
        +'<ellipse cx="50" cy="9" rx="5" ry="8" fill="'+hair+'"/><rect x="46.5" y="14.5" width="7" height="3" rx="1.5" fill="#e5e7eb"/>';
    }else if(st===16){
      front=hp(cap)+'<path d="M50 15 Q46 6 41 4 M50 15 Q54 6 59 4" stroke="'+hair+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    }else if(st===17){
      front='<ellipse cx="50" cy="9" rx="19" ry="8" fill="'+hair+'"/>'+hp(part)
        +hp('M23 48 Q14 40 18 28 Q22 36 27 36Z M77 48 Q86 40 82 28 Q78 36 73 36Z')
        +'<path d="M36 9 L27 3 M64 9 L73 3" stroke="#f5c542" stroke-width="1.6" stroke-linecap="round"/><circle cx="27" cy="3" r="1.8" fill="#f5c542"/><circle cx="73" cy="3" r="1.8" fill="#f5c542"/>';
    }else{
      front=hp(cap);
    }
    const mouth=happy?'M43 64.5 Q50 70 57 64.5':sad?'M43 68 Q50 62.5 57 68':'M44 65.5 Q50 67 56 65.5';
    const o=c.outfit||0;
    const shoulders=f=>'<path d="M12 112 Q12 82 38 77 L62 77 Q88 82 88 112Z" fill="'+f+'"/>';
    const neckR='<rect x="42" y="66" width="16" height="14" fill="'+dark+'"/>';
    if(o===1&&!female){
      body=shoulders('#1f2a44')+neckR+'<path d="M45 77 L50 85 L55 77Z" fill="'+dark+'"/>'
        +'<path d="M40 77 Q40 70 45 67 L47 81 Q42 80 40 77Z M60 77 Q60 70 55 67 L53 81 Q58 80 60 77Z" fill="#14203a"/>'
        +'<path d="M50 83 L50 112" stroke="#14203a" stroke-width="1"/>'
        +'<g fill="#f5c542"><circle cx="50" cy="92" r="1.7"/><circle cx="50" cy="100" r="1.7"/><circle cx="50" cy="108" r="1.7"/></g>';
    }else if(o===1){
      body=shoulders('#27335a')+neckR+'<path d="M42 77 L50 90 L58 77Z" fill="'+dark+'"/>'
        +'<path d="M30 80 L50 99 L70 80 L64 76 L50 88 L36 76Z" fill="#f8fafc"/>'
        +'<path d="M33 79 L50 96 L67 79" stroke="#27335a" stroke-width="1.2" fill="none"/>'
        +'<path d="M50 96 L41 92 L41 101Z M50 96 L59 92 L59 101Z" fill="'+cl+'"/><circle cx="50" cy="96" r="2.2" fill="'+shade(cl,.8)+'"/>';
    }else if(o===2){
      const obi=cl==='#f59e0b'?'#9a3412':'#fbbf24';
      body=shoulders(cl)+neckR+'<path d="M41 77 L50 97 L59 77Z" fill="'+dark+'"/>'
        +'<path d="M33 79 L50 106 M67 79 L50 106" stroke="'+collar+'" stroke-width="2" fill="none" stroke-linecap="round"/>'
        +'<path d="M38 77 L50 100 M62 77 L50 100" stroke="#f8fafc" stroke-width="3.6" fill="none" stroke-linecap="round"/>'
        +'<path d="M13 98 Q50 104 87 98 L88 112 L12 112Z" fill="'+obi+'"/>'
        +'<path d="M13 104 Q50 110 87 104" stroke="'+shade(obi,.75)+'" stroke-width="1.4" fill="none"/>';
    }else if(o===3){
      const dots=[[20,95],[80,95],[31,89],[69,89],[26,84],[74,84]].map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.6" fill="#fff" opacity=".75"/>').join('');
      body=shoulders(cl)+dots+neckR+'<path d="M42 77 L50 92 L58 77Z" fill="'+dark+'"/>'
        +'<path d="M39 77 L50 94 M61 77 L50 94" stroke="#f8fafc" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        +'<path d="M13 100 Q50 105 87 100 L87.5 107 Q50 112 12.5 107Z" fill="#334155"/>';
    }else if(o===4){
      body=shoulders(cl)+'<path d="M46 80 L54 80 L56 112 L44 112Z" fill="#1f2937"/>'+neckR
        +'<path d="M42 77 L50 90 L58 77Z" fill="'+dark+'"/>'
        +'<path d="M40 78 L46 78 L44 112 L38 112Z M60 78 L54 78 L56 112 L62 112Z" fill="#f8fafc"/>'
        +'<path d="M36 78 Q50 92 64 78" stroke="#f8fafc" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }else{
      body=shoulders(cl)+neckR
        +'<path d="M42 77 L50 89 L58 77Z" fill="'+dark+'"/>'
        +'<path d="M40 77 Q50 91 60 77" stroke="'+collar+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
    const acc=accOk(c.acc||0,c.g)?(c.acc||0):0;
    const flower=(x,y)=>[270,342,54,126,198].map(a=>'<circle cx="'+(x+3*Math.cos(a*Math.PI/180)).toFixed(1)+'" cy="'+(y+3*Math.sin(a*Math.PI/180)).toFixed(1)+'" r="2.3" fill="#f9a8d4"/>').join('')+'<circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#fde047"/>';
    const accBand=acc===1?'<path d="M24 30 Q50 25 76 30 L76 37 Q50 32 24 37Z" fill="#f8fafc"/><circle cx="50" cy="31" r="3" fill="#dc2626"/>':acc===3?flower(28,25)+flower(72,25):'';
    const accMask=acc===2?'<path d="M32 55 Q50 52 68 55 Q68 74 50 78 Q32 74 32 55Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/><path d="M36 62 Q50 65 64 62 M37 68 Q50 71 63 68" stroke="#cbd5e1" stroke-width=".9" fill="none"/><path d="M32 57 L27 54 M68 57 L73 54" stroke="#cbd5e1" stroke-width="1.2" stroke-linecap="round"/>':'';
    head=strands
      +'<circle cx="24" cy="52" r="6" fill="'+skin+'"/><circle cx="76" cy="52" r="6" fill="'+skin+'"/>'
      +'<ellipse cx="50" cy="46" rx="26" ry="28" fill="'+skin+'"/>'
      +'<circle cx="33" cy="59" r="4" fill="#f4978e" opacity=".4"/><circle cx="67" cy="59" r="4" fill="#f4978e" opacity=".4"/>'
      +(beard?'<path d="M25 56 Q28 82 50 82 Q72 82 75 56 Q66 68 50 68 Q34 68 25 56Z" fill="'+hair+'"/>':'')
      +front+accBand
      +'<path d="M34 43 Q39.5 40 45 42 M66 43 Q60.5 40 55 42" stroke="'+brow+'" stroke-width="'+(female?2:2.6)+'" fill="none" stroke-linecap="round"/>'
      +eyeAt(40,51,3.4,4.2,41,49.6,1.1)+eyeAt(60,51,3.4,4.2,59,49.6,1.1)
      +(female?'<path d="M36 47 l-3 -2 M64 47 l3 -2" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/>':'')
      +'<path d="M48.5 58 Q50 60 51.5 58" stroke="'+dark+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      +'<path d="'+mouth+'" stroke="'+(beard?'#e8a9a0':ink)+'" stroke-width="'+(female?2.6:2.2)+'" fill="none" stroke-linecap="round"/>'
      +accMask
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
    style:g==='f'?pick([1,1,2,3,5,6,7,10,13,14,17]):pick([0,0,2,4,5,8,9,10,11,12,15,16]),
    outfit:Math.random()<0.08?rnd(1,4):0,
    acc:Math.random()<0.1?rnd(1,g==='f'?3:2):0,
    eyes:rnd(0,EYES.length-1),
    clothes:rnd(0,CLOTHES.length-1),
    glasses:Math.random()<0.2,
    beard:g==='m'&&Math.random()<0.3,
    g:g
  };
      }
