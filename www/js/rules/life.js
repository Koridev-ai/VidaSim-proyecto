const acts=()=>S.acts||{};
const byG=(m,f)=>S.g==='f'?f:m;
const degCount=()=>S.deg?Object.keys(S.deg).length:0;
const isChild=p=>p.role==='Hijo'||p.role==='Hija';
const booze=()=>(acts().party||0)/4+rk('drink');

system({id:'vicios',order:200,
  causes:[add=>{
    const a=S.age,b=booze();
    if(a>=14&&b>=1)add('una intoxicación etílica',Math.min(0.02,0.002*b));
    if(a>=18&&b>=1.5)add('un accidente de tráfico tras beber',Math.min(0.02,0.003*b));
    if(a>=45&&b>=3)add('una cirrosis hepática',Math.min(0.03,0.004*b));
    if(a>=18&&rk('crash')>=1)add('un grave accidente de tráfico',Math.min(0.016,0.005*rk('crash')));
    if(a<55&&rk('extreme')>=1)add('un accidente practicando deportes extremos',Math.min(0.015,0.006*rk('extreme')));
    if(was('smoke'))add('una intoxicación por humo en un incendio',0.08);
    if(was('surgbad'))add('complicaciones de una cirugía estética',0.1);
  }],
  titles:[[70,()=>(acts().party||0)>=8&&byG('El rey de la fiesta','La reina de la fiesta')]]
});

system({id:'crimen',order:201,
  causes:[add=>{
    const crimes=['steal','car','scam','deal','bank'].reduce((n,k)=>n+(acts()[k]||0),0);
    if(S.age>=16&&S.criminal&&crimes>=2)add('un ajuste de cuentas',Math.min(0.02,0.004*crimes));
    if(S.jail){
      add('una pelea en la cárcel',Math.max(0.01,0.04-0.006*S.jail.beh));
      add('una infección en prisión',0.01);
    }
  }],
  score:[[70,()=>S.criminal&&['Antecedentes',-10]],[80,()=>S.prisoned&&['Paso por prisión',-5]]],
  titles:[[40,()=>S.criminal&&(acts().steal||0)>=2&&byG('El delincuente','La delincuente')]]
});

system({id:'juego',order:202,
  causes:[add=>{
    if(S.age>=18&&(acts().casino||0)>=5&&S.money<0)add('un ajuste de cuentas por deudas de juego',0.02);
  }],
  titles:[[60,()=>(acts().casino||0)>=5&&byG('El apostador','La apostadora')]]
});

system({id:'carrera',order:203,
  causes:[add=>{
    if(S.age>=30&&(S.burnouts||0)>=1)add('un infarto por estrés laboral',Math.min(0.02,0.006*S.burnouts));
    if(S.age>=35&&(S.hardN||0)>=8)add('un infarto por exceso de trabajo',0.008);
  }],
  score:[[30,()=>['Carrera',Math.min(60,Math.max(S.topRank||0,S.job?S.job.r:0)*10+degCount()*8+Math.round((S.jobYears||0)*0.5))]]],
  titles:[
    [10,()=>((S.hardN||0)>=8||(S.burnouts||0)>=2)&&'El workaholic'],
    [50,()=>degCount()>=2&&byG('El eterno estudiante','La eterna estudiante')],
    [100,()=>(S.idleYears||0)>=15&&byG('El bohemio','La bohemia')]
  ]
});

system({id:'salud',order:204,
  causes:[add=>{
    if(S.sti)add('complicaciones del '+S.sti.n,(S.sti.cure?0.003:0.01)*(1+rk('stineg')*0.5));
    if(S.age>=35&&rk('neglect')>=2)add('complicaciones de una enfermedad sin tratar',Math.min(0.03,0.006*rk('neglect')));
  }]
});

system({id:'familia',order:205,
  score:[[40,()=>{
    const kin=S.people.filter(p=>p.alive);
    const avg=kin.length?kin.reduce((n,p)=>n+p.rel,0)/kin.length:0;
    return ['Familia',Math.min(60,S.people.filter(isChild).length*8+Math.round(avg*0.3)+(partner()?8:0))];
  }]],
  titles:[
    [20,()=>{
      const kids=S.people.filter(p=>p.alive&&isChild(p));
      return kids.length>=3&&kids.reduce((n,p)=>n+p.rel,0)/kids.length>=70&&byG('Padre del año','Madre del año');
    }],
    [110,()=>S.age>=30&&!S.people.some(p=>p.alive&&(p.role==='Amigo'||PARTNER_ROLES.includes(p.role)))&&byG('El ermitaño','La ermitaña')]
  ]
});

system({id:'vida',order:206,
  score:[
    [10,()=>['Longevidad',Math.min(100,S.age)]],
    [20,()=>['Patrimonio',clamp(Math.round(S.money/5000),-20,60)]],
    [50,()=>['Bienestar',Math.round(S.stats.felicidad*0.5)]],
    [60,()=>S.achNow&&S.achNow.length&&['Logros',S.achNow.length*5]]
  ],
  titles:[
    [30,()=>(S.maxMoney||0)>=300000&&byG('El magnate','La magnate')],
    [80,()=>S.stats.inteligencia>=85&&'Una mente brillante'],
    [90,()=>S.stats.belleza>=85&&'Belleza legendaria'],
    [120,()=>S.depr&&'Un alma sombría'],
    [130,()=>S.age>=90&&byG('El longevo','La longeva')],
    [140,()=>S.age<30&&'Se fue demasiado pronto'],
    [150,sc=>sc.tot>=190&&'Una vida plena']
  ]
});
