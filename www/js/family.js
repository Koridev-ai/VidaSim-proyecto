function careYear(){
  kidList().filter(p=>p.age<18).forEach(p=>{
    if(!S.done['t'+p.id]&&!S.done['g'+p.id])p.rel=clamp(p.rel-5);
    p.cs=(p.cs||0)+p.rel;
    p.cn=(p.cn||0)+1;
  });
}

function kidJob(p,fit){
  const open=JOBS.map((j,i)=>i).filter(i=>fit(JOBS[i])&&!JOBS[i].b);
  p.jk=pick(open);
  p.rank=0;
  p.job=JOBS[p.jk].r[0][0];
}

function kidNews(t){log(t);tl(t)}

function grownYear(){
  kidList().filter(p=>p.age>=18).forEach(p=>{
    if(p.up===undefined){
      p.up=Math.round(p.cn?p.cs/p.cn:p.rel);
      if(p.up>=65&&Math.random()<(p.up-40)/60){
        const c=pick(CARRERAS);
        p.studies=c.id;
        p.job='Estudia '+c.n;
        kidNews(p.fn+' entró a la universidad para estudiar '+c.n+'.');
      }else if(p.up>=35){
        kidJob(p,j=>j.e<=2);
        kidNews(p.fn+' empezó a trabajar como '+p.job+'.');
      }else{
        p.job='Sin empleo';
        kidNews(p.fn+' se hizo mayor sin rumbo. Le faltó tu apoyo.');
      }
    }else if(p.jk===undefined){
      if(p.studies&&p.age>=22){
        kidJob(p,j=>j.c===p.studies);
        kidNews(p.fn+' se graduó y trabaja como '+p.job+'.');
      }else if(!p.studies&&p.age>=24&&Math.random()<0.08){
        kidJob(p,j=>j.e<=1);
        kidNews(p.fn+' por fin encontró trabajo como '+p.job+'.');
      }
    }else if(p.rank<3&&p.age<65&&Math.random()<p.up/1000){
      p.rank++;
      p.job=JOBS[p.jk].r[p.rank][0];
      kidNews('Ascendieron a '+p.fn+': ahora es '+p.job+'.');
    }
    if(p.age>=22&&p.age<=40&&(p.kids||0)<3&&Math.random()<0.07){
      const g=pick(['m','f']);
      const c=person(g==='m'?'Nieto':'Nieta',g,0,clamp(p.rel),S.surname);
      c.pid=p.id;
      c.of=p.fn;
      p.kids=(p.kids||0)+1;
      S.people.push(c);
      applyFx({felicidad:8});
      kidNews('Nació '+c.fn+', tu '+c.role.toLowerCase()+' (de '+p.fn+').');
    }
  });
}
