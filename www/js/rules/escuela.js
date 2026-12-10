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

system({id:'escuela',order:50,year:()=>{school()}});
