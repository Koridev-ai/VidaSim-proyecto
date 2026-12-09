(function(){
const E=(id,min,max,text,ch,o)=>Object.assign({id:id,min:min,max:max,text:text,ch:ch},o||{});
const C=(t,fx,msg,run)=>run?{t:t,fx:fx,msg:msg,run:run}:{t:t,fx:fx,msg:msg};
const R=(t,p,ok,ko)=>({t:t,p:p,ok:ok,ko:ko});
const O=(fx,msg,run)=>run?{fx:fx,msg:msg,run:run}:{fx:fx,msg:msg};

const live=r=>S.people.filter(p=>p.alive&&(!r||r.indexOf(p.role)>=0));
const pk=l=>l.length?pick(l):null;
const mom=()=>live(['Madre'])[0];
const dad=()=>live(['Padre'])[0];
const parentsL=()=>live(['Madre','Padre']);
const sibsL=()=>live(['Hermano','Hermana']);
const gpL=()=>live(['Abuelo','Abuela']);
const famL=()=>live(['Madre','Padre','Abuelo','Abuela','Hermano','Hermana']);
const friendsL=()=>live(['Amigo']);
const kidsL=(a,b)=>live(['Hijo','Hija']).filter(p=>p.age>=a&&p.age<=b);
const bump=(p,n)=>{if(p&&S.people.indexOf(p)>=0)p.rel=clamp(p.rel+n)};
const drop=p=>{S.people=S.people.filter(x=>x!==p)};
const perf=n=>{if(S.job)S.perf=clamp(S.perf+n)};
const kw=p=>p.g==='f'?'hija':'hijo';
const sw=p=>p.g==='f'?'hermana':'hermano';
const pw=p=>p.role==='Madre'?'madre':'padre';
const gw=p=>p.g==='f'?'abuela':'abuelo';
const am=p=>p.g==='f'?'amiga':'amigo';
const newFriend=()=>{
  const g=pick(['m','f']);
  const f=person('Amigo',g,Math.max(5,S.age+rnd(-3,3)),50,pick(nat.sn));
  S.people.push(f);
  return f;
};
const newPartner=()=>makePartner();
const raiseSalary=f=>{if(S.job)S.job.s=Math.min(rankCap(),Math.round(S.job.s*f))};
const unemployed=()=>!S.job&&!S.uni&&!S.retired&&S.age>=18&&S.age<65;
const ptn=()=>partner()||null;

const L=[

E('pasos',1,1,'Das tus primeros pasos tambaleándote por la sala.',[
  C('Caminar hacia tu madre',{felicidad:3},'Tu madre se emocionó y te recibió con los brazos abiertos.',()=>bump(mom(),4)),
  C('Caminar hacia tu padre',{felicidad:3},'Tu padre te levantó en brazos y llamó a toda la familia.',()=>bump(dad(),4))]),
E('palabra',1,2,'Dices tu primera palabra.',[
  C('«Mamá»',{felicidad:2},'Tu madre lloró de la emoción.',()=>bump(mom(),4)),
  C('«Papá»',{felicidad:2},'Tu padre no paró de presumirlo.',()=>bump(dad(),4)),
  C('«No»',{felicidad:1},'Tus padres se rieron. Sería tu palabra favorita durante años.')]),
E('suelo',1,3,'Encuentras algo en el suelo y te lo metes a la boca.',[
  C('Tragártelo',{salud:-3},'Terminaste con dolor de barriga.'),
  C('Dejar que tus padres te lo quiten',{felicidad:-1},'Lloraste un rato, pero no pasó nada.')]),
E('piscina',1,5,'Tus padres te llevan por primera vez a la playa.',[
  C('Meterte al agua sin miedo',{felicidad:5,salud:1},'Chapoteaste toda la tarde.'),
  C('Quedarte jugando con la arena',{felicidad:3},'Hiciste un castillo enorme.'),
  C('Llorar al ver las olas',{felicidad:-1},'Tus padres te consolaron y probaron otro día.')]),
E('rabieta',2,4,'Te da una rabieta en pleno supermercado.',[
  C('Gritar más fuerte',{felicidad:2},'Todos te miraron. Tus padres acabaron comprándote galletas.',()=>bump(mom(),-3)),
  C('Dejar que te abracen',{felicidad:1},'Te calmaste y volviste a sonreír.',()=>bump(mom(),3))]),
E('oscuro',2,5,'Te da miedo la oscuridad a la hora de dormir.',[
  C('Pedir una luz encendida',{felicidad:2},'Dormiste sin problemas con tu lucecita.'),
  C('Meterte en la cama de tus padres',{felicidad:3},'Dormiste a gusto entre los dos.',()=>{bump(mom(),2);bump(dad(),2)}),
  C('Apagar todo y aguantar',{felicidad:-1,inteligencia:1},'Costó, pero poco a poco el miedo se fue.')]),
E('cuento',2,5,'Tus padres te leen un cuento antes de dormir.',[
  C('Pedir otro cuento',{inteligencia:2,felicidad:3},'Te dormiste soñando con dragones.'),
  C('Dormirte enseguida',{felicidad:1},'Descansaste muy bien.')]),
E('imaginario',3,6,'Tienes un amigo imaginario con el que hablas todo el día.',[
  C('Jugar con él a todas horas',{felicidad:4,inteligencia:1},'Inventaron mil aventuras juntos.'),
  C('Dejar que se vaya',{felicidad:-1},'Un día simplemente dejaste de verlo.')]),
E('guarderia',1,2,'Es tu primer día en la guardería.',[
  C('Entrar con curiosidad',{felicidad:3,inteligencia:1},'Te encantaron los juguetes y los colores.'),
  C('Aferrarte a tu madre llorando',{felicidad:-2},'Costó despedirse, pero al rato ya jugabas.',()=>bump(mom(),3))]),
E('abuelos',2,9,w=>'Tu '+gw(w)+' '+w.name+' viene de visita.',[
  C('Dejar que te mime',{felicidad:5},'Te llenó de dulces y abrazos.',e=>bump(e.w,6)),
  C('Pedirle que te cuente historias',{felicidad:3,inteligencia:2},'Escuchaste historias de cuando era joven.',e=>bump(e.w,6))],{who:()=>pk(gpL()),rep:true,cd:5}),
E('zoo',3,9,'Tus padres te llevan al zoológico.',[
  C('Correr a ver a los leones',{felicidad:5},'Fue el mejor día del mes.'),
  C('Pedir que te compren un peluche',{felicidad:3,dinero:-20},'Volviste a casa abrazando tu peluche nuevo.')]),
E('bebe-resfriado',1,4,'Te sale un resfriado muy molesto.',[
  C('Dejar que tus padres te cuiden',{salud:2,felicidad:-1},'Con sopa y mimos, te recuperaste pronto.',()=>bump(mom(),3))]),
E('baile',2,5,'Suena tu canción favorita en la radio.',[
  C('Ponerte a bailar',{felicidad:4},'Todos te aplaudieron.'),
  C('Taparte los oídos',{felicidad:-1},'Esta vez no estabas de humor.')]),
E('jarron',2,6,'Rompes un jarrón de la sala.',[
  C('Esconder los pedazos',{felicidad:-1},'Tus padres lo descubrieron enseguida.',()=>bump(mom(),-3)),
  C('Decir la verdad llorando',{felicidad:-1},'Tus padres te abrazaron y te explicaron que no pasaba nada.',()=>bump(mom(),3))]),

E('diente',6,8,'Se te cae un diente de leche.',[
  C('Ponerlo bajo la almohada',{felicidad:5,dinero:5},'A la mañana siguiente había una moneda.'),
  C('Guardarlo como recuerdo',{felicidad:2},'Lo guardaste en una cajita.')]),
E('bici',5,9,'Tus padres te enseñan a andar en bicicleta.',[
  R('Soltar los ruedines',0.6,O({felicidad:6,salud:2},'¡Pedaleaste por primera vez sin ayuda!'),O({salud:-3,felicidad:-2},'Te caíste y te raspaste las rodillas.')),
  C('Seguir con los ruedines',{felicidad:1},'Prefieres ir seguro por ahora.')]),
E('clase-mascota',6,10,'Tu clase adopta una mascota y necesitan a alguien que se la lleve el fin de semana.',[
  C('Ofrecerte voluntario',{felicidad:5},'Cuidaste de la mascota con mucho cariño.'),
  C('Dejar que otro la lleve',{felicidad:-1},'Te quedaste con las ganas.')]),
E('tarea',6,12,'Tienes una montaña de tarea para mañana.',[
  C('Hacerla toda con calma',{inteligencia:2,felicidad:-1},'Terminaste y sentiste orgullo de ti.',()=>{S.studyYr=true}),
  C('Copiarle a un compañero',{inteligencia:-1,felicidad:1},'Terminaste rápido, pero no aprendiste nada.'),
  C('No hacerla',{felicidad:2,inteligencia:-2},'La maestra te regañó al día siguiente.')],{rep:true,cd:8}),
E('merienda',6,11,'Se te olvida el dinero de la merienda.',[
  C('Pedir prestado a un compañero',{felicidad:1},'Un compañero te prestó lo que necesitabas.'),
  C('Aguantar el hambre',{salud:-1,felicidad:-2},'El resto de la mañana se te hizo eterno.')]),
E('nuevo-companero',6,14,'Llega un compañero nuevo a tu clase y nadie le habla.',[
  C('Acercarte y presentarte',{felicidad:3},'',()=>{const f=newFriend();return 'Se hicieron amigos: '+f.name+'.'}),
  C('Dejar que se arregle solo',{felicidad:-1},'No volviste a pensar en ello.')]),
E('pijamada',7,13,'Te invitan a una pijamada.',[
  C('Ir y quedarte despierto toda la noche',{felicidad:7,salud:-1},'Fue divertidísimo.'),
  C('Ir pero volver a casa a dormir',{felicidad:3},'Te lo pasaste bien y dormiste en tu cama.'),
  C('No ir',{felicidad:-2},'Al día siguiente todos hablaban de lo bien que lo pasaron.')]),
E('obra',7,12,'En tu escuela preparan una obra de teatro.',[
  R('Pedir el papel principal',0.4,O({felicidad:9},'¡Te dieron el papel y salió genial!'),O({felicidad:-3},'Te dieron un papel secundario.')),
  C('Ayudar con el vestuario',{felicidad:3,inteligencia:1},'Fue divertido trabajar entre bambalinas.'),
  C('No participar',{},'Viste la obra desde el público.')]),
E('ciencia',8,14,'Hay una feria de ciencias en la escuela.',[
  R('Presentar un experimento propio',0.5,O({inteligencia:4,felicidad:7},'Tu proyecto fue de los más aplaudidos.',()=>{S.studyYr=true}),O({inteligencia:1,felicidad:-3},'El experimento falló justo delante del jurado.')),
  C('Ayudar a un compañero',{inteligencia:2,felicidad:3},'Aprendiste mucho trabajando en equipo.'),
  C('No participar',{},'Pasaste la tarde sin pena ni gloria.')]),
E('cumple',6,16,'Se acerca tu cumpleaños.',[
  C('Fiesta con tus amigos',{felicidad:8,dinero:-100},'Fue una fiesta inolvidable.'),
  C('Cena en familia',{felicidad:5},'Pasaron una noche muy cálida.',()=>{bump(mom(),4);bump(dad(),4)}),
  C('Pedir un videojuego',{felicidad:6,dinero:-60},'Te pasaste el fin de semana jugando.')],{rep:true,cd:4}),
E('brazo',6,14,'Ves un árbol altísimo en el parque y quieres subir.',[
  R('Trepar hasta arriba',0.65,O({felicidad:6},'Las vistas desde arriba valieron la pena.'),O({salud:-12,felicidad:-3},'Te caíste y te rompiste el brazo.')),
  C('Quedarte abajo mirando',{felicidad:1},'Prefirió la prudencia.')]),
E('futbol',7,14,'Te invitan a unirte al equipo deportivo de tu escuela.',[
  C('Unirte al equipo',{salud:5,felicidad:4},'Entrenar te hizo más fuerte y ganaste buenos amigos.'),
  C('Quedarte jugando en casa',{felicidad:1,salud:-1},'Preferiste tus juegos.')]),
E('musica',6,12,'Tus padres te ofrecen clases de música.',[
  C('Aceptar con entusiasmo',{inteligencia:3,felicidad:3,dinero:-100},'Aprendiste tus primeras canciones.'),
  C('Rechazar',{felicidad:1},'Preferiste jugar por las tardes.')]),
E('mentira',5,11,'Rompes algo y tus padres preguntan quién fue.',[
  C('Decir la verdad',{felicidad:-1},'Te regañaron un poco, pero valoraron tu sinceridad.',()=>{bump(mom(),3);bump(dad(),3)}),
  C('Echarle la culpa a otro',{felicidad:-3},'Mentiste y la culpa te persiguió varios días.'),
  C('Decir que no sabes nada',{},'Nadie se enteró, pero la duda quedó en el aire.')]),
E('mudanza',6,14,'Tus padres anuncian que se mudan a otra ciudad.',[
  C('Aceptarlo con buena cara',{felicidad:-3,inteligencia:1},'Te despediste de tus amigos y empezaste de cero.',()=>friendsL().forEach(f=>bump(f,-15))),
  C('Protestar y hacer berrinche',{felicidad:-6},'No sirvió de nada y te despediste de tus amigos.',()=>friendsL().forEach(f=>bump(f,-15)))]),
E('piojos',5,10,'Te mandan a casa porque en la escuela hay piojos.',[
  C('Dejar que tus padres te revisen',{salud:-1,felicidad:-2},'Fue incómodo, pero te los quitaron enseguida.')]),
E('gatito',6,14,'Encuentras un gatito abandonado bajo la lluvia.',[
  C('Llevártelo a casa',{felicidad:7,dinero:-40},'Tus padres aceptaron que se quedara.'),
  C('Dejarlo donde estaba',{felicidad:-4},'Pensaste en él toda la noche.')]),
E('abuela-cocina',9,15,w=>'Tu abuela '+w.name+' te enseña a cocinar su receta secreta.',[
  C('Poner mucha atención',{felicidad:5,inteligencia:1},'Aprendiste un plato que te encantará toda la vida.',e=>bump(e.w,6)),
  C('Distraerte jugando',{felicidad:-1},'Se te quemó todo.',e=>bump(e.w,-2))],{who:()=>pk(live(['Abuela']))}),
E('campamento',8,14,'Tienes la oportunidad de ir a un campamento de verano.',[
  C('Ir al campamento',{felicidad:8,salud:2,dinero:-200},'Aprendiste a acampar y volviste con anécdotas.',()=>{if(Math.random()<0.5)newFriend()}),
  C('Quedarte en casa',{felicidad:-1},'Fue un verano tranquilo.')]),
E('perdido',4,9,'Te pierdes en un centro comercial.',[
  C('Pedir ayuda a un guardia',{felicidad:-1},'Te encontraron en cinco minutos y te llevaron con tus padres.'),
  C('Quedarte llorando',{felicidad:-3},'Alguien se acercó a ayudarte y encontraste a tus padres.')]),
E('vacaciones',5,17,'Tu familia planea unas vacaciones.',[
  C('Elegir la playa',{felicidad:7,salud:1},'Fue una semana de sol y arena.'),
  C('Elegir la montaña',{felicidad:6,salud:3},'Caminaron, vieron paisajes preciosos y volviste con energías.'),
  C('Quedarte en casa con tus amigos',{felicidad:2},'Fue un verano normal.')],{rep:true,cd:5}),
E('ortografia',7,12,'Te apuntan a un concurso de ortografía.',[
  R('Prepararte a fondo',0.55,O({inteligencia:3,felicidad:6},'Ganaste una mención y sentiste mucho orgullo.',()=>{S.studyYr=true}),O({felicidad:-3},'Te equivocaste en una palabra en la final.')),
  C('Improvisar',{felicidad:1},'Quedaste entre los primeros descartados.')]),
E('videojuegos',8,16,'Pasas demasiadas horas jugando videojuegos.',[
  C('Seguir jugando',{felicidad:4,inteligencia:-2,salud:-2},'Tus notas y tu espalda lo notaron.'),
  C('Poner un límite de horas',{felicidad:-1,inteligencia:1,salud:1},'Recuperaste el equilibrio.')]),
E('biblioteca',7,13,'Descubres la biblioteca de tu escuela.',[
  C('Sacar un libro de aventuras',{inteligencia:3,felicidad:3},'Te pasaste la semana devorando páginas.'),
  C('Ignorarla',{},'No te llamó la atención.')]),
E('dibujo',5,10,'Tu maestra elige uno de tus dibujos para exponerlo en el pasillo.',[
  C('Sentir orgullo',{felicidad:6},'Todos pararon a mirar tu dibujo.'),
  C('Pedir que lo quiten',{felicidad:-1},'Te dio vergüenza que lo vieran.')]),
E('matematicas',8,14,'Las matemáticas se te hacen cuesta arriba.',[
  C('Pedir ayuda a tu maestro',{inteligencia:3,felicidad:1},'Con paciencia lo fuiste entendiendo.',()=>{S.studyYr=true}),
  C('Rendirte',{inteligencia:-2,felicidad:-2},'Decidiste que no eran para ti.')]),
E('hermano-pelea',6,17,w=>'Tu '+sw(w)+' '+w.name+' y tú se pelean por algo.',[
  C('Pelear hasta ganar la discusión',{felicidad:-2},'Los dos se fueron enojados a sus cuartos.',e=>bump(e.w,-8)),
  C('Hablarlo con calma',{felicidad:2},'Terminaron riéndose del motivo de la pelea.',e=>bump(e.w,8)),
  C('Pedir ayuda a tus padres',{felicidad:-1},'Tus padres los reconciliaron.')],{who:()=>pk(sibsL().filter(x=>x.age>=4)),rep:true,cd:5}),
E('dulces',5,10,'Pasas frente a una tienda de dulces sin un centavo.',[
  C('Pedirle a tus padres',{felicidad:3},'Te compraron una bolsita.'),
  R('Llevarte uno sin pagar',0.5,O({felicidad:2},'Nadie te vio, pero te sentiste mal.'),O({felicidad:-5},'El dueño te vio y avisó a tus padres.',()=>{bump(mom(),-5);bump(dad(),-5)})),
  C('Irte a casa',{},'Seguiste tu camino.')]),
E('disfraz',5,10,'Se acerca Halloween y toca elegir disfraz.',[
  C('Disfrazarte de monstruo',{felicidad:5},'Conseguiste un montón de dulces.',()=>{S.stats.salud=clamp(S.stats.salud-1)}),
  C('Disfrazarte de tu héroe favorito',{felicidad:5,dinero:-40},'Tu disfraz fue un éxito total.')]),
E('excursion',6,12,'Tu clase va de excursión a un museo.',[
  C('Prestar atención al guía',{inteligencia:3,felicidad:2},'Aprendiste cosas increíbles.'),
  C('Hacer bromas con tus amigos',{felicidad:4,inteligencia:-1},'Te llamaron la atención más de una vez.')]),
E('amigo-cumple',6,14,w=>'Tu '+am(w)+' '+w.name+' celebra su cumpleaños.',[
  C('Llevar un regalo',{felicidad:4,dinero:-30},'Le hizo mucha ilusión.',e=>bump(e.w,8)),
  C('Ir sin regalo',{felicidad:1},'Se alegró de que fueras.',e=>bump(e.w,2)),
  C('No ir',{felicidad:-2},'Le sentó mal.',e=>bump(e.w,-8))],{who:()=>pk(friendsL())}),
E('helado',5,10,'Pasa el camión de helados por tu calle.',[
  C('Comprar un helado',{felicidad:4,dinero:-5},'Estaba delicioso.'),
  C('Ahorrar tu dinero',{inteligencia:1},'Guardaste tus monedas para otra cosa.')]),
E('arbol-escuela',6,10,'En tu escuela organizan un día para plantar árboles.',[
  C('Participar con ganas',{felicidad:4,salud:1},'Plantaste tu primer árbol.'),
  C('Escaparte del trabajo',{felicidad:-1},'Te regañaron un poco.')]),

E('primer-celular',11,14,'Tus padres te regalan tu primer teléfono.',[
  C('Usarlo con moderación',{felicidad:4},'Lo disfrutaste sin pasarte de horas.'),
  C('No soltarlo ni para dormir',{felicidad:5,salud:-2,inteligencia:-1},'Tus ojeras no tardaron en aparecer.')]),
E('acne',12,16,'Te sale acné en plena adolescencia.',[
  C('Ir al dermatólogo',{dinero:-80,belleza:3,felicidad:1},'El tratamiento ayudó bastante.'),
  C('Probar remedios caseros',{belleza:1,felicidad:-1},'Funcionaron a medias.'),
  C('Ignorarlo',{belleza:-3,felicidad:-3},'Tardó años en desaparecer del todo.')]),
E('primer-beso',13,17,'Llega tu primera oportunidad de dar un beso.',[
  R('Dar el paso',0.6,O({felicidad:9},'Fue tu primer beso y lo recordarás siempre.',()=>{if(partner())return;const q=makePartner(55);tl('Empezaste a salir con '+q.name+'.');return 'Fue tu primer beso con '+q.name+' y empezaron a salir.'}),O({felicidad:-5},'La otra persona se apartó y todo fue muy incómodo.')),
  C('Esperar a otro momento',{felicidad:-1},'Dejaste pasar la ocasión.')],{cond:()=>!partner()}),
E('pelea-amigo',12,17,w=>'Discutes fuerte con tu '+am(w)+' '+w.name+'.',[
  C('Pedirle perdón primero',{felicidad:1},'Hicieron las paces y todo volvió a la normalidad.',e=>bump(e.w,10)),
  C('Esperar a que se le pase',{felicidad:-2},'Pasaron semanas sin hablarse.',e=>bump(e.w,-12)),
  C('Dar por terminada la amistad',{felicidad:-5},'',e=>{drop(e.w);return 'Dejaste de hablar con '+e.w.name+' para siempre.'})],{who:()=>pk(friendsL()),rep:true,cd:6}),
E('alcohol',13,17,'En una reunión te ofrecen alcohol.',[
  C('Probar un poco',{felicidad:3,salud:-3},'No te gustó el sabor y al día siguiente te dolió la cabeza.'),
  C('Rechazarlo',{felicidad:1},'Nadie te insistió demasiado.'),
  C('Beber con ganas para impresionar',{felicidad:2,salud:-8},'Terminaste vomitando y pasaste muy mala noche.',()=>{mark('drink')})]),
E('faltar-clase',13,17,'Tus amigos quieren que te escapes de clase con ellos.',[
  R('Irte con ellos',0.5,O({felicidad:6},'Pasaron la mañana en el parque y nadie se enteró.'),O({felicidad:-6,inteligencia:-1},'Los descubrieron y te castigaron.',()=>{bump(mom(),-4);bump(dad(),-4)})),
  C('Quedarte en clase',{inteligencia:1},'Preferiste no meterte en líos.')],{rep:true,cd:5}),
E('delegado',12,17,'Tu clase va a elegir un delegado y te proponen.',[
  R('Presentarte',0.5,O({felicidad:7,inteligencia:1},'¡Ganaste y representarás a tu clase!'),O({felicidad:-4},'Perdiste y todos lo vieron.')),
  C('Rechazar',{},'Dejaste que se presentara otro.')]),
E('tinte',12,18,'Quieres teñirte el pelo de un color llamativo.',[
  C('Teñirlo',{dinero:-40,belleza:2,felicidad:4},'Llamaste la atención en todas partes.'),
  C('Dejarlo como está',{},'Quizás más adelante.'),
  C('Hacerlo a escondidas',{belleza:-2,felicidad:-1},'Te quedó un color distinto al esperado.',()=>{bump(mom(),-3)})]),
E('tatuaje',15,19,'Un amigo te propone hacerte un tatuaje a escondidas.',[
  C('Hacerte uno pequeño',{dinero:-120,felicidad:4,belleza:1},'Te quedó genial, aunque tendrás que explicarlo en casa.',()=>{bump(mom(),-5)}),
  C('Esperar a ser mayor',{felicidad:1},'Lo pensaste con calma.')]),
E('baile-graduacion',16,18,'Se acerca el baile de graduación.',[
  R('Invitar a alguien especial',0.55,O({felicidad:9,dinero:-150},'Fue una noche mágica.'),O({felicidad:-5,dinero:-50},'Te dijeron que no y fuiste con tus amigos.')),
  C('Ir con tus amigos',{felicidad:6,dinero:-80},'Bailaron toda la noche.'),
  C('No ir',{felicidad:-3},'Pasaste la noche en casa viendo series.')]),
E('padres-discusion',13,17,w=>'Discutes con tu '+pw(w)+' por tus horarios.',[
  C('Pedir perdón',{felicidad:-1},'Llegaron a un acuerdo.',e=>bump(e.w,6)),
  C('Encerrarte en tu cuarto',{felicidad:-3},'Pasaron horas sin hablarse.',e=>bump(e.w,-8)),
  C('Gritar y dar un portazo',{felicidad:-4},'Después te arrepentiste.',e=>bump(e.w,-12))],{who:()=>pk(parentsL()),rep:true,cd:5}),
E('ninera',13,17,'Una vecina te pide que cuides a sus hijos.',[
  C('Aceptar',{dinero:300,felicidad:1},'Ganaste un dinerito extra.'),
  C('Rechazar',{felicidad:2},'Tuviste la tarde libre.')]),
E('torneo',12,17,'Hay un torneo deportivo entre escuelas.',[
  R('Participar y darlo todo',0.45,O({felicidad:9,salud:3},'Tu equipo ganó la copa.'),O({felicidad:-2,salud:2},'Perdieron en la final, pero fue una gran experiencia.')),
  C('Animar desde la grada',{felicidad:3},'Disfrutaste el ambiente.')]),
E('banda',14,18,'Unos compañeros te invitan a formar una banda.',[
  C('Unirte y ensayar',{felicidad:7,inteligencia:1},'Tocaron en la fiesta de la escuela.',()=>{if(Math.random()<0.5)newFriend()}),
  C('Declinar',{},'Prefieres otros planes.')]),
E('licencia',16,19,'Llega el momento de sacar la licencia de conducir.',[
  R('Presentar el examen práctico',0.7,O({felicidad:6},'Aprobaste y ya tienes tu licencia.'),O({felicidad:-4,dinero:-60},'Reprobaste y tendrás que volver a intentarlo.')),
  C('Posponerlo',{},'Lo dejaste para otro año.')]),
E('rumor',12,17,'Corre un rumor falso sobre ti en la escuela.',[
  C('Aclararlo en persona',{felicidad:-1},'Algunos lo creyeron y otros no, pero te sentiste mejor.'),
  C('Ignorarlo',{felicidad:-4},'El rumor te acompañó todo el curso.'),
  C('Contárselo a un profesor',{felicidad:1},'El profesor habló con los responsables.')]),
E('ayudar-tarea',11,17,'Un compañero te pide ayuda con la tarea.',[
  C('Ayudarlo con gusto',{felicidad:4,inteligencia:1},'Os hicisteis amigos.',()=>{if(Math.random()<0.4)newFriend()}),
  C('Dejar que se las arregle',{},'Cada uno a lo suyo.')]),
E('vocacional',16,18,'Te hacen un test vocacional en la escuela.',[
  C('Tomártelo en serio',{inteligencia:2,felicidad:2},'Te dio varias ideas para tu futuro.'),
  C('Responder al azar',{felicidad:1},'Te salió que serías astronauta.')]),
E('celular-clase',12,17,'Te pillan usando el teléfono en plena clase.',[
  C('Pedir disculpas',{felicidad:-2},'Te lo quitaron hasta el final de la clase.'),
  C('Negar que era tuyo',{felicidad:-4,inteligencia:-1},'Tuvieron que llamar a tus padres.',()=>{bump(mom(),-3);bump(dad(),-3)})],{cond:()=>!!(S.seen&&S.seen['primer-celular']!==undefined)}),
E('olimpiada',13,17,'Tu profesor te propone participar en una olimpiada de conocimientos.',[
  R('Participar',0.5,O({inteligencia:4,felicidad:7},'Quedaste entre los mejores del distrito.',()=>{S.studyYr=true}),O({inteligencia:2,felicidad:-3},'No pasaste de la primera ronda, pero aprendiste mucho.')),
  C('Rechazar',{},'Dejaste que otro fuera.')]),
E('viaje-fin-curso',16,18,'Tu curso organiza un viaje de fin de curso.',[
  C('Apuntarte',{felicidad:9,dinero:-400},'Fue un viaje que nadie olvidará.'),
  C('No ir por el dinero',{felicidad:-3},'Tus amigos volvieron con mil anécdotas.')]),
E('foto-vergonzosa',12,17,'Alguien publica una foto vergonzosa tuya en redes.',[
  C('Pedir que la borren',{felicidad:-2},'Tardaron un día en hacerlo.'),
  C('Reírte de ti mismo',{felicidad:1},'Al final se olvidó rápido.'),
  C('Contárselo a un adulto',{felicidad:-1},'Hablaron con quien la subió.')]),
E('zapatillas',12,17,'Todos tus compañeros usan zapatillas de marca.',[
  C('Pedirle dinero a tus padres',{felicidad:3,dinero:-80},'Te dieron algo para comprarlas.',()=>bump(mom(),-2)),
  C('Seguir con las tuyas',{felicidad:-1,inteligencia:1},'Aprendiste que no importa tanto.')]),
E('amigo-secreto',12,17,w=>'Tu '+am(w)+' '+w.name+' te confía un secreto.',[
  C('Guardarlo con tu vida',{felicidad:3},'Te lo agradeció mucho.',e=>bump(e.w,12)),
  C('Contárselo a alguien más',{felicidad:-4},'Se enteró y dejó de confiar en ti.',e=>bump(e.w,-20))],{who:()=>pk(friendsL())}),
E('lavar-coches',15,18,'Un vecino te ofrece pagarte por lavar su coche cada semana.',[
  C('Aceptar',{dinero:600,felicidad:-1},'Ahorraste un buen dinerito.'),
  C('Rechazar',{felicidad:2},'Disfrutaste de tus fines de semana.')]),
E('diario',11,17,'Empiezas a escribir un diario personal.',[
  C('Escribir cada noche',{inteligencia:2,felicidad:3},'Te ayudó a ordenar tus ideas.'),
  C('Dejarlo a la semana',{},'Se quedó en el cajón.')]),

E('independizarse',18,26,'Tienes la oportunidad de mudarte por tu cuenta.',[
  C('Alquilar un departamento',{dinero:-1500,felicidad:6},'Empezaste una nueva etapa de independencia.'),
  C('Quedarte con tus padres',{felicidad:-1,dinero:300},'Ahorraste algo de dinero.')]),
E('companero-piso',19,32,'Tu compañero de piso es un desastre.',[
  C('Hablar con él seriamente',{felicidad:1},'Mejoró un poco la convivencia.'),
  C('Mudarte a otro lugar',{dinero:-800,felicidad:2},'Encontraste un sitio más tranquilo.'),
  C('Aguantar en silencio',{felicidad:-4},'Cada vez te molestaba más.')]),
E('tarjeta',18,35,'Un banco te ofrece una tarjeta de crédito.',[
  R('Aceptarla y usarla',0.5,O({felicidad:3,dinero:-300},'Aprendiste a usarla con cabeza.'),O({felicidad:-5,dinero:-2000},'Te endeudaste y los intereses te asfixiaron.')),
  C('Rechazarla',{},'Preferiste no endeudarte.')]),
E('festival',18,38,'Tus amigos te invitan a un festival de música.',[
  C('Ir',{felicidad:10,dinero:-400,salud:-1},'Fue un fin de semana de música y buenas vibras.'),
  C('Quedarte en casa',{felicidad:-2},'Viste las fotos de tus amigos desde el sofá.')]),
E('boda-amigo',22,55,w=>'Tu '+am(w)+' '+w.name+' se casa y te invita a la boda.',[
  C('Ir a la boda',{felicidad:6,dinero:-300},'Fue una celebración preciosa.',e=>bump(e.w,10)),
  C('Excusarte',{felicidad:-2},'Le sentó mal.',e=>bump(e.w,-10))],{who:()=>pk(friendsL()),rep:true,cd:6}),
E('mascota',20,70,'Pasas frente a un refugio de animales y ves un perro que te mira.',[
  C('Adoptarlo',{felicidad:9,dinero:-200},'Desde entonces tu casa tiene un nuevo habitante.'),
  C('Seguir de largo',{felicidad:-1},'Pensaste en él toda la semana.')]),
E('trabajo-otra-ciudad',22,52,'Te ofrecen un puesto en otra ciudad con mejor salario.',[
  C('Aceptar y mudarte',{felicidad:-3,dinero:-1500},'',()=>{if(!S.job)return 'La oferta ya no estaba disponible.';raiseSalary(1.12);friendsL().forEach(f=>bump(f,-10));return 'Te mudaste y ahora ganas '+fmt(S.job.s)+' al año.'}),
  C('Rechazar',{felicidad:1},'Prefieres tu vida actual.')],{cond:()=>S.job}),
E('credito-robado',22,60,'Un compañero se atribuye un trabajo tuyo delante del jefe.',[
  R('Confrontarlo',0.55,O({felicidad:2},'Tu jefe reconoció que el trabajo era tuyo.',()=>perf(8)),O({felicidad:-5},'Tu jefe no te creyó y quedaste mal.',()=>perf(-6))),
  C('Dejarlo pasar',{felicidad:-4},'Te quedaste con la rabia.')],{cond:()=>S.job,rep:true,cd:10}),
E('startup',22,45,'Un conocido te propone unirte a su startup.',[
  R('Unirte al proyecto',0.3,O({dinero:7000,felicidad:8},'La empresa despegó y ganaste mucho dinero.'),O({dinero:-1500,felicidad:-6},'El proyecto fracasó y perdiste tus ahorros.')),
  C('Rechazar',{},'Preferiste la seguridad.')]),
E('cumple-sorpresa',18,105,w=>'Tu '+am(w)+' '+w.name+' te organiza una fiesta sorpresa.',[
  C('Disfrutar la fiesta',{felicidad:9},'Fue un cumpleaños inolvidable.',e=>bump(e.w,8))],{who:()=>pk(friendsL()),rep:true,cd:8}),
E('prestamo',20,70,w=>'Tu '+am(w)+' '+w.name+' te pide dinero prestado.',[
  R('Prestarle $500',0.6,O({felicidad:2},'Te lo devolvió con las gracias.',e=>bump(e.w,12)),O({dinero:-500,felicidad:-5},'Nunca te devolvió el dinero y se alejó de ti.',e=>bump(e.w,-25))),
  C('Negarte',{felicidad:-1},'Le sentó mal.',e=>bump(e.w,-8))],{who:()=>pk(friendsL()),cond:()=>S.money>=700,rep:true,cd:8}),
E('carrera10k',18,50,'Te animas a apuntarte a una carrera de 10 kilómetros.',[
  C('Entrenar y correrla',{salud:7,felicidad:5,belleza:1},'Cruzaste la meta con una sonrisa.'),
  R('Correrla sin entrenar',0.5,O({salud:2,felicidad:4},'Llegaste a duras penas, pero lo lograste.'),O({salud:-6,felicidad:-3},'Te lesionaste a mitad de carrera.')),
  C('No apuntarte',{},'Quizás el año que viene.')]),
E('curso-online',18,62,'Encuentras un curso en línea que te interesa.',[
  C('Hacerlo',{inteligencia:3,dinero:-200,felicidad:1},'Aprendiste cosas nuevas.',()=>perf(3)),
  C('Dejarlo para después',{},'Se quedó en tu lista de pendientes.')],{rep:true,cd:8}),
E('hackeo',18,75,'Notas movimientos extraños en una de tus cuentas.',[
  C('Cambiar todas tus contraseñas',{felicidad:-1},'Cortaste el acceso a tiempo.'),
  R('Ignorarlo',0.5,O({},'Por suerte no pasó nada.'),O({dinero:-700,felicidad:-5},'Vaciaron parte de tu cuenta.'))],{rep:true,cd:10}),
E('multa',18,80,'Te llega una multa de tráfico.',[
  C('Pagarla',{dinero:-200},'Pagaste y te olvidaste del asunto.'),
  R('Impugnarla',0.4,O({felicidad:3},'Te dieron la razón y no pagaste nada.'),O({dinero:-350,felicidad:-3},'Perdiste la apelación y pagaste más.'))],{rep:true,cd:8}),
E('choque-leve',18,80,'Tienes un pequeño choque con el coche.',[
  C('Arreglarlo con el seguro',{dinero:-300,felicidad:-2},'Perdiste tiempo, pero todo quedó en orden.',()=>{mark('crash')}),
  C('Pagar a un taller barato',{dinero:-600,felicidad:-1},'La reparación salió más cara de lo esperado.',()=>{mark('crash')})],{rep:true,cd:8}),
E('reparacion',20,80,'Se te estropea un electrodoméstico importante.',[
  C('Repararlo',{dinero:-250},'Lo dejaron como nuevo.'),
  C('Comprar uno nuevo',{dinero:-900,felicidad:2},'Estrenaste uno mejor.')],{rep:true,cd:7}),
E('reembolso',21,70,'Descubres que te cobraron de más en un servicio.',[
  R('Reclamarlo',0.65,O({dinero:600,felicidad:3},'Te devolvieron el dinero.'),O({felicidad:-3},'Perdiste mucho tiempo y no lograste nada.')),
  C('Dejarlo pasar',{felicidad:-1},'Prefieres no complicarte.')]),
E('ex-mensaje',20,60,'Tu ex te escribe después de mucho tiempo.',[
  C('Responder con curiosidad',{felicidad:1},'Hablaron un rato y cada uno siguió su camino.',()=>{const p=partner();if(p)p.rel=clamp(p.rel-4)}),
  C('Bloquearlo',{felicidad:1},'Cerraste esa puerta para siempre.'),
  C('Dejarlo en visto',{},'No volvió a escribir.')]),
E('app-citas',18,45,'Un amigo te recomienda probar una aplicación de citas.',[
  R('Probarla',0.4,O({felicidad:7},'',()=>{const q=newPartner();return 'Conociste a '+q.name+' y empezaron a salir.'}),O({felicidad:-2},'No encontraste a nadie interesante.')),
  C('Pasar',{},'Prefieres conocer gente de otra manera.')],{cond:()=>!partner()}),
E('mochilero',20,35,'Un amigo te propone viajar con mochila unas semanas.',[
  C('Lanzarte a la aventura',{felicidad:12,dinero:-1800,inteligencia:1},'Conociste lugares y personas increíbles.'),
  C('Quedarte trabajando',{dinero:500,felicidad:-3},'Ahorraste, pero te quedaste con las ganas.')]),
E('idioma',18,70,'Te animas a aprender un nuevo idioma.',[
  C('Apuntarte a clases',{inteligencia:4,dinero:-300,felicidad:2},'Tus primeras frases te llenaron de orgullo.'),
  C('Usar una aplicación',{inteligencia:2,felicidad:1},'Fuiste constante unas semanas.'),
  C('Dejarlo para otro día',{},'Siempre habrá tiempo.')]),
E('libro',20,80,'Se te ocurre una historia y piensas en escribir un libro.',[
  R('Intentar publicarlo',0.3,O({dinero:2500,felicidad:9},'Una editorial lo publicó y tuvo buena acogida.'),O({felicidad:-3,dinero:-200},'Varias editoriales lo rechazaron.')),
  C('Escribirlo solo para ti',{inteligencia:2,felicidad:4},'Disfrutaste el proceso.'),
  C('Olvidar la idea',{},'La historia se quedó en tu cabeza.')]),
E('estafa-llamada',25,100,'Recibes una llamada diciendo que tu banco tiene un problema urgente.',[
  C('Colgar y llamar al banco',{felicidad:1},'Era una estafa y la evitaste.'),
  R('Seguir las instrucciones',0.3,O({},'Resultó ser legítimo.'),O({dinero:-1200,felicidad:-8},'Te estafaron y perdiste dinero.'))],{rep:true,cd:10}),
E('vecino-ruido',20,80,'Tu vecino pone música a todo volumen de madrugada.',[
  C('Hablar con él amablemente',{felicidad:1},'Se disculpó y bajó el volumen.'),
  C('Golpear la pared',{felicidad:-2},'Empeoró la relación con tu vecino.'),
  C('Ponerte tapones',{felicidad:-1,salud:-1},'Dormiste mal varias noches.')],{rep:true,cd:8}),
E('cripto',20,55,'Todos hablan de las criptomonedas.',[
  R('Invertir $1,000',0.4,O({dinero:3500,felicidad:6},'El precio se disparó y vendiste con ganancia.'),O({dinero:-1000,felicidad:-5},'El precio se desplomó y perdiste lo invertido.')),
  C('No arriesgar',{},'Te quedaste mirando desde fuera.')],{cond:()=>S.money>=1000}),
E('bolsa',25,70,'Un conocido te explica cómo invertir en bolsa.',[
  R('Invertir $1,500',0.55,O({dinero:2200,felicidad:4},'Tus acciones subieron y ganaste dinero.'),O({dinero:-1500,felicidad:-5},'El mercado cayó y perdiste lo invertido.')),
  C('Guardar tu dinero',{},'Fuiste prudente.')],{cond:()=>S.money>=1500}),
E('lesion',18,60,'Te lesionas jugando un partido con tus amigos.',[
  C('Ir al médico',{salud:3,dinero:-150,felicidad:-1},'Te recuperaste en un par de semanas.'),
  C('Aguantar el dolor',{salud:-6,felicidad:-2},'Tardaste meses en recuperarte.',()=>{mark('neglect')})],{rep:true,cd:8}),
E('insomnio',25,80,'Llevas varias noches sin poder dormir.',[
  C('Cambiar tus hábitos nocturnos',{salud:3,felicidad:2},'Fuiste recuperando el sueño.'),
  C('Tomar café y aguantar',{salud:-3,felicidad:-3},'El cansancio se acumuló.'),
  C('Consultar al médico',{salud:4,dinero:-100},'Te dieron consejos que funcionaron.')],{rep:true,cd:8}),
E('espalda',28,80,'Te duele la espalda al final del día.',[
  C('Hacer ejercicios de estiramiento',{salud:4,felicidad:1},'Notaste mejoría en pocas semanas.'),
  C('Ir al fisioterapeuta',{salud:6,dinero:-200},'Te ayudó mucho el tratamiento.'),
  C('Ignorarlo',{salud:-4},'El dolor se volvió crónico.')]),
E('gafas',20,60,'Notas que ves borroso de lejos.',[
  C('Ir al oculista y comprar gafas',{dinero:-200,felicidad:2},'Volviste a ver todo nítido.'),
  C('Entrecerrar los ojos',{felicidad:-3,salud:-1},'Los dolores de cabeza no tardaron.')]),
E('muelas',18,80,'Te duele una muela.',[
  C('Ir al dentista',{salud:3,dinero:-150},'Te arreglaron la muela.'),
  C('Aguantar con analgésicos',{salud:-4,felicidad:-3},'Terminó siendo una infección.')],{rep:true,cd:7}),
E('gripe',18,105,'Pillas una gripe fuerte.',[
  C('Quedarte en cama unos días',{salud:2,felicidad:-1},'Te recuperaste sin complicaciones.'),
  C('Seguir con tu rutina',{salud:-5,felicidad:-3},'Te agotaste y tardaste en mejorar.',()=>{mark('neglect',0.5)}),
  C('Ir al médico',{salud:4,dinero:-80},'Te recetaron lo necesario.')],{rep:true,cd:5}),
E('colesterol',35,80,'Tus análisis salen con el colesterol alto.',[
  C('Cambiar tu alimentación',{salud:6,felicidad:-1,belleza:1},'Notaste mejoría en tus siguientes análisis.'),
  C('No hacer nada',{salud:-5},'Tu salud cardiovascular empeoró.',()=>{mark('neglect')})]),
E('presion',45,100,'Te miden la presión y sale elevada.',[
  C('Seguir el tratamiento',{salud:5,dinero:-150},'Lo mantienes bajo control.'),
  C('No darle importancia',{salud:-7},'Con el tiempo empeoró.',()=>{mark('neglect')})]),
E('crisis40',38,52,'Sientes que estás pasando por una crisis de la mediana edad.',[
  C('Comprarte algo caro',{dinero:-2000,felicidad:6},'Disfrutaste, aunque tu cuenta lo notó.'),
  C('Empezar un hobby nuevo',{felicidad:6,inteligencia:1,dinero:-200},'Redescubriste tu entusiasmo.'),
  C('Reflexionar y aceptar',{felicidad:3},'Pensaste en lo que de verdad importa.')]),
E('reunion-exalumnos',25,55,'Te invitan a la reunión de exalumnos de tu escuela.',[
  C('Ir a la reunión',{felicidad:6,dinero:-100},'Revisaste fotos y recordaste viejos tiempos.',()=>{if(Math.random()<0.5)newFriend()}),
  C('No ir',{},'Prefirió quedarse en casa.')]),
E('alquiler-sube',20,60,'Tu casero te avisa de que subirá el alquiler.',[
  C('Aceptarlo',{dinero:-600,felicidad:-1},'Tu presupuesto se resintió.'),
  R('Negociar',0.5,O({dinero:-200,felicidad:2},'Llegaron a un acuerdo.'),O({dinero:-600,felicidad:-2},'No hubo manera y tuviste que aceptarlo.')),
  C('Buscar otro lugar',{dinero:-900,felicidad:-2},'La mudanza te costó tiempo y dinero.')],{cond:()=>!S.retired}),
E('herencia-lejana',30,85,'Un familiar lejano te deja una herencia inesperada.',[
  C('Aceptarla',{dinero:4000,felicidad:3},'Recibiste un dinero que no esperabas.')]),
E('ponerse-en-forma',20,60,'Te propones ponerte en forma.',[
  C('Empezar un plan serio',{salud:6,belleza:3,felicidad:-1,dinero:-100},'A las pocas semanas ya te sentías mejor.'),
  C('Dejarlo para el lunes',{},'Como siempre, el lunes nunca llegó.')],{rep:true,cd:8}),
E('entradas-concierto',18,50,w=>'Tu '+am(w)+' '+w.name+' te regala entradas para un concierto.',[
  C('Ir al concierto',{felicidad:8},'Fue una noche genial.',e=>bump(e.w,10)),
  C('Decir que no puedes',{felicidad:-2},'Fue con otra persona.',e=>bump(e.w,-4))],{who:()=>pk(friendsL())}),
E('viejo-amigo',25,80,'Te encuentras por casualidad con un viejo amigo de la infancia.',[
  C('Ponerte al día con él',{felicidad:6},'',()=>{const f=newFriend();return 'Retomaste la amistad con '+f.name+'.'}),
  C('Saludar y seguir tu camino',{},'Cada uno siguió con lo suyo.')]),
E('amigo-se-muda',20,70,w=>'Tu '+am(w)+' '+w.name+' te cuenta que se muda a otro país.',[
  C('Organizarle una despedida',{felicidad:3,dinero:-100},'',e=>{drop(e.w);return 'Despediste a '+e.w.name+' con una gran fiesta.'}),
  C('Despedirte sin mucho ruido',{felicidad:-2},'',e=>{drop(e.w);return e.w.name+' se fue y perdieron el contacto.'})],{who:()=>pk(friendsL())}),
E('amigo-divorcio',28,70,w=>'Tu '+am(w)+' '+w.name+' está pasando por un divorcio.',[
  C('Apoyar y escuchar',{felicidad:2},'Agradeció que estuvieras a su lado.',e=>bump(e.w,12)),
  C('Mantener distancia',{felicidad:-1},'Notó tu ausencia.',e=>bump(e.w,-10))],{who:()=>pk(friendsL())}),
E('padrino',25,60,w=>'Tu '+am(w)+' '+w.name+' te pide que seas padrino de su hijo.',[
  C('Aceptar con orgullo',{felicidad:6,dinero:-150},'Fue un honor.',e=>bump(e.w,14)),
  C('Declinar',{felicidad:-1},'Prefirió no asumir ese compromiso.',e=>bump(e.w,-6))],{who:()=>pk(friendsL())}),
E('incendio-edificio',20,80,'Suena la alarma de incendio en tu edificio.',[
  R('Salir con calma por las escaleras',0.9,O({felicidad:-1},'Era una falsa alarma, pero salieron todos a salvo.'),O({salud:-12,felicidad:-4},'Hubo humo y terminaste con problemas respiratorios.')),
  C('Quedarte a ver qué pasa',{salud:-6,felicidad:-3},'Respiraste humo y te llevaron a revisarte.',()=>{stamp('smoke')})],{rep:true,cd:12}),
E('tormenta',22,100,'Una tormenta fuerte daña tu casa.',[
  C('Pagar la reparación',{dinero:-1200,felicidad:-2},'Quedó mejor que antes.'),
  C('Arreglarlo tú mismo',{dinero:-300,salud:-2,felicidad:-1},'Te llevó semanas, pero lo lograste.')],{rep:true,cd:12}),
E('perro-perdido',10,80,'Encuentras un perro perdido con collar.',[
  C('Devolverlo a su dueño',{felicidad:6},'El dueño te lo agradeció muchísimo.'),
  C('Quedártelo',{felicidad:3,dinero:-100},'Te encariñaste, aunque nunca supiste si lo buscaban.')]),
E('ayuda-desconocido',14,100,'Un desconocido te pide ayuda en la calle.',[
  R('Ayudarlo',0.8,O({felicidad:5},'Te lo agradeció de corazón.'),O({dinero:-100,felicidad:-3},'Resultó ser una treta para sacarte dinero.')),
  C('Seguir de largo',{felicidad:-1},'Te quedaste dándole vueltas.')],{rep:true,cd:8}),
E('donar-sangre',18,65,'Hay una campaña para donar sangre en tu barrio.',[
  C('Donar sangre',{felicidad:4,salud:-1},'Te sentiste muy útil.'),
  C('No ir',{},'Quizás la próxima vez.')],{rep:true,cd:6}),
E('fiesta-vecinos',18,80,'Tus vecinos organizan una fiesta en el edificio.',[
  C('Ir y conocer gente',{felicidad:5},'Hiciste buenas migas con tus vecinos.',()=>{if(Math.random()<0.3)newFriend()}),
  C('Quedarte en casa',{felicidad:-1},'Oíste la música desde tu salón.')],{rep:true,cd:8}),
E('clases-baile',16,80,'Un amigo te anima a apuntarte a clases de baile.',[
  C('Apuntarte',{felicidad:7,salud:3,belleza:1,dinero:-120},'Terminaste riéndote hasta de tus pasos torpes.'),
  C('Decir que no tienes ritmo',{},'Te quedaste mirando.')]),
E('retiro',25,80,'Te hablan de un retiro de meditación de fin de semana.',[
  C('Ir',{felicidad:8,salud:3,dinero:-500},'Volviste con la cabeza despejada.'),
  C('Quedarte en casa',{},'Prefirió tu rutina.')],{rep:true,cd:10}),
E('fotografia',16,80,'Te regalan una cámara de fotos.',[
  C('Aprender fotografía',{felicidad:5,inteligencia:2},'Descubriste un nuevo pasatiempo.'),
  C('Guardarla en un cajón',{},'Se quedó acumulando polvo.')]),
E('sobremesa',18,100,'Un familiar saca un tema polémico en la sobremesa.',[
  C('Discutir con él',{felicidad:-3},'La cena acabó en un ambiente tenso.',()=>{const p=pk(live());if(p)bump(p,-6)}),
  C('Cambiar de tema',{felicidad:1},'Lograste calmar los ánimos.'),
  C('Levantarte de la mesa',{felicidad:-1},'Prefirió evitar el conflicto.')],{rep:true,cd:8}),
E('paracaidas',18,45,'Un amigo te propone saltar en paracaídas.',[
  R('Saltar',0.9,O({felicidad:11,dinero:-300},'Fue la experiencia más intensa de tu vida.',()=>{mark('extreme')}),O({salud:-12,felicidad:-3,dinero:-300},'El aterrizaje fue duro y terminaste con un esguince.',()=>{mark('extreme')})),
  C('Quedarte en tierra',{felicidad:-1},'Miraste desde abajo.')]),
E('jurado',21,70,'Te citan como jurado en un juicio.',[
  C('Cumplir con tu deber',{felicidad:-1,inteligencia:1},'Fue una experiencia interesante.'),
  C('Buscar una excusa',{},'Lograron eximirte.')]),
E('talento-oculto',10,60,'Descubres que tienes talento para algo inesperado.',[
  C('Practicarlo cada día',{inteligencia:2,felicidad:5},'Mejoraste mucho con el tiempo.'),
  C('Dejarlo como un juego',{felicidad:2},'Lo disfrutaste sin presiones.')]),
E('cambio-look',16,60,'Te apetece cambiar de imagen.',[
  C('Cambiar de peinado y vestuario',{belleza:4,felicidad:4,dinero:-200},'Te sentiste como una persona nueva.'),
  C('Dejarlo como está',{},'Ya te gusta cómo eres.')],{rep:true,cd:10}),
E('alergia',10,80,'La alergia estacional te hace la vida imposible.',[
  C('Ir al médico',{salud:3,dinero:-80},'Te recetaron un tratamiento que ayudó.'),
  C('Aguantar',{salud:-2,felicidad:-3},'Pasaste semanas con los ojos llorosos.')],{rep:true,cd:8}),
E('vecina-ayuda',12,60,'Una vecina mayor te pide ayuda con las bolsas de la compra.',[
  C('Ayudarla con gusto',{felicidad:5},'Te regaló una bolsa de galletas caseras.'),
  C('Decir que tienes prisa',{felicidad:-1},'Te quedó un pequeño remordimiento.')],{rep:true,cd:8}),
E('compra-impulso',18,60,'Ves algo carísimo en oferta que no necesitas.',[
  C('Comprarlo',{dinero:-800,felicidad:5},'Lo disfrutaste unos días y luego dudaste.'),
  C('Dejarlo en la tienda',{felicidad:-1,dinero:0},'Te alegraste de no gastar.')],{rep:true,cd:8}),
E('donacion',20,105,'Una organización benéfica te pide una donación.',[
  C('Donar $100',{dinero:-100,felicidad:5},'Te sentiste bien por colaborar.'),
  C('Declinar',{},'Ahora no puedes.')],{rep:true,cd:8}),
E('impuestos',22,75,'Te llega una notificación de impuestos.',[
  C('Pagar a tiempo',{dinero:-500},'Cumpliste y te olvidaste del asunto.'),
  R('Dejarlo pasar',0.4,O({},'Nadie reclamó.'),O({dinero:-1400,felicidad:-5},'Te pusieron una multa por retraso.'))],{rep:true,cd:10}),
E('decada',30,110,w=>'¡Cumples '+S.age+' años! Una fecha redonda.',[
  C('Celebrar a lo grande',{felicidad:8,dinero:-500},'Fue una fiesta para recordar.'),
  C('Una cena íntima',{felicidad:5,dinero:-100},'Pasaste una noche tranquila con los tuyos.'),
  C('Ignorar la fecha',{felicidad:-2},'Preferiste no pensar en los años.')],{cond:()=>S.age%10===0,wt:6,rep:true,cd:9}),
E('testimonio',18,70,'Te piden ser testigo de un incidente que presenciaste.',[
  C('Declarar lo que viste',{felicidad:-1,inteligencia:1},'Colaboraste con la justicia.'),
  C('Decir que no recuerdas nada',{felicidad:-3},'Te quedó la conciencia pesada.')]),

E('trabajo-cliente-dificil',22,64,'Un cliente muy difícil te complica la jornada.',[
  C('Mantener la calma',{felicidad:-1},'Resolviste el problema con profesionalidad.',()=>perf(4)),
  C('Perder los estribos',{felicidad:3},'Te desahogaste, pero tu jefe se enteró.',()=>perf(-8))],{cond:()=>S.job,rep:true,cd:8}),
E('trabajo-proyecto',24,62,'Te proponen liderar un proyecto importante.',[
  R('Aceptar el reto',0.6,O({felicidad:6,dinero:800},'El proyecto salió bien y te felicitaron.',()=>perf(12)),O({felicidad:-5},'Se complicó y no lograste cumplir los plazos.',()=>perf(-8))),
  C('Dejar que lo lidere otro',{},'Prefirió no asumir la responsabilidad.')],{cond:()=>S.job}),
E('rumores-despidos',25,62,'Corren rumores de despidos en tu empresa.',[
  C('Redoblar esfuerzos',{felicidad:-2,salud:-1},'Demostraste tu valor.',()=>perf(10)),
  R('Hablar con tu jefe',0.6,O({felicidad:2},'Te aseguró que tu puesto está a salvo.',()=>perf(4)),O({felicidad:-3},'Evitó darte respuestas claras.',()=>perf(-3))),
  C('Ignorar los rumores',{},'Seguiste con tu rutina.')],{cond:()=>S.job,rep:true,cd:8}),
E('trabajo-bono',23,64,'Tu empresa reparte bonos por buenos resultados.',[
  C('¡Qué alegría!',{dinero:1000,felicidad:5},'Recibiste un bono extra.')],{cond:()=>S.job&&S.perf>=60,rep:true,cd:6}),
E('trabajo-capacitacion',24,62,'Tu empresa ofrece un curso de capacitación.',[
  C('Hacer el curso',{inteligencia:3,felicidad:-1,dinero:-200},'Aprendiste habilidades útiles.',()=>perf(5)),
  C('Pasar del curso',{felicidad:1},'Preferiste tu tiempo libre.')],{cond:()=>S.job,rep:true,cd:8}),
E('oferta-competencia',24,60,'Una empresa de la competencia te hace una oferta tentadora.',[
  C('Aceptar',{felicidad:3},'',()=>{if(!S.job)return 'La oferta ya no estaba disponible.';raiseSalary(1.1);S.perf=55;S.job.y=0;return 'Cambiaste de empresa y ahora ganas '+fmt(S.job.s)+' al año.'}),
  C('Rechazar',{felicidad:1},'Decidiste ser leal a tu empresa.',()=>perf(4))],{cond:()=>S.job&&S.perf>=60}),
E('trabajo-falsea',25,62,'Descubres que un compañero falsea informes.',[
  R('Informar a tu jefe',0.65,O({felicidad:3},'Tu jefe valoró tu integridad.',()=>perf(6)),O({felicidad:-5},'Tu compañero te hizo la vida imposible.',()=>perf(-5))),
  C('Hacerte el desentendido',{felicidad:-2},'Te quedó la conciencia intranquila.')],{cond:()=>S.job}),
E('nuevo-jefe',24,62,'Llega un jefe nuevo a tu área.',[
  C('Esforzarte en caerle bien',{felicidad:-1},'Lograste buena impresión.',()=>perf(5)),
  C('Mantenerte al margen',{},'Siguió todo igual.')],{cond:()=>S.job,rep:true,cd:10}),
E('fiesta-empresa',22,62,'Tu empresa organiza una fiesta de fin de año.',[
  C('Ir y socializar',{felicidad:4,dinero:-30},'Hiciste buenos contactos.',()=>perf(3)),
  C('Beber de más y hacer el ridículo',{felicidad:-3,salud:-2},'Tus compañeros te lo recordaron durante meses.',()=>perf(-6)),
  C('Quedarte en casa',{felicidad:1},'Descansaste.')],{cond:()=>S.job,rep:true,cd:7}),
E('teletrabajo',24,62,'Te proponen trabajar desde casa algunos días.',[
  C('Aceptar',{felicidad:4,dinero:200},'Ahorraste tiempo y dinero en transporte.'),
  C('Preferir la oficina',{felicidad:1},'Te gusta separar casa y trabajo.',()=>perf(2))],{cond:()=>S.job}),
E('trabajo-error',23,62,'Cometes un error costoso en el trabajo.',[
  C('Admitirlo enseguida',{felicidad:-2},'Tu jefe valoró tu honestidad.',()=>perf(2)),
  R('Intentar ocultarlo',0.5,O({},'Nadie lo notó.'),O({felicidad:-6},'Se descubrió y tu reputación sufrió.',()=>perf(-12)))],{cond:()=>S.job,rep:true,cd:8}),
E('mentoria',30,64,'Un compañero joven te pide que seas su mentor.',[
  C('Aceptar con gusto',{felicidad:5,inteligencia:1},'Disfrutaste enseñándole.',()=>perf(4)),
  C('Decir que no tienes tiempo',{},'Le sugeriste otra persona.')],{cond:()=>S.job}),
E('colega-enfermo',22,64,'Un colega cae enfermo y te piden cubrirlo.',[
  C('Cubrirlo',{felicidad:-2,dinero:300},'Trabajaste mucho, pero te lo agradecieron.',()=>perf(3)),
  C('Decir que no puedes',{felicidad:1},'Otro compañero asumió la carga.')],{cond:()=>S.job,rep:true,cd:8}),
E('recorte',25,62,'Tu empresa anuncia un recorte de personal.',[
  R('Esperar y confiar',0.75,O({},'Tu puesto se salvó.'),O({felicidad:-6},'Estabas en la lista y te despidieron.',()=>dismiss(true))),
  R('Esforzarte para destacar',0.88,O({felicidad:-2,salud:-1},'Tu puesto se salvó gracias a tu esfuerzo.',()=>perf(6)),O({felicidad:-6},'Aun así te despidieron.',()=>dismiss(true)))],{cond:()=>S.job,rep:true,cd:12}),

E('desempleo-temporal',18,64,'Te ofrecen un trabajo temporal por unos meses.',[
  C('Aceptar',{dinero:2500,felicidad:-1},'Ganaste un dinero extra.'),
  C('Rechazar',{felicidad:1},'Prefieres esperar algo mejor.')],{cond:unemployed,rep:true,cd:6}),
E('desempleo-animo',20,64,'Llevas tiempo sin trabajo y te sientes frustrado.',[
  C('Hablar con tu familia',{felicidad:5},'Te dieron ánimos.'),
  C('Dedicar el día a buscar empleo',{felicidad:-1,inteligencia:1},'Enviaste muchos currículos.'),
  C('Salir a despejarte',{felicidad:3,dinero:-50},'Volviste con la cabeza más clara.')],{cond:unemployed,rep:true,cd:6}),
E('desempleo-cv',20,64,'Un amigo se ofrece a revisar tu currículum.',[
  C('Aceptar su ayuda',{felicidad:3,inteligencia:1},'Quedó mucho mejor.'),
  C('Rechazar',{},'Preferiste hacerlo tú mismo.')],{cond:unemployed}),

E('uni-grupo',18,45,'Te toca un trabajo en grupo en la universidad.',[
  C('Liderar al equipo',{inteligencia:3,felicidad:-1},'El trabajo salió muy bien.',()=>{S.studyYr=true}),
  C('Dejar que otros trabajen',{inteligencia:-1,felicidad:1},'Se quejaron de que no ayudaste.')],{cond:()=>S.uni,rep:true,cd:5}),
E('uni-examen',18,45,'Se acerca un examen final muy importante.',[
  C('Estudiar durante semanas',{inteligencia:3,felicidad:-3,salud:-1},'Llegaste con todo bien estudiado.',()=>{S.studyYr=true}),
  C('Estudiar la última noche',{inteligencia:1,felicidad:-4,salud:-3},'Aprobaste, pero a costa de mucho cansancio.'),
  C('Confiar en la suerte',{felicidad:2,inteligencia:-2},'Por poco no aprobaste.')],{cond:()=>S.uni,rep:true,cd:4}),
E('uni-beca',18,45,'Se abre una convocatoria de becas.',[
  R('Postular',0.35,O({dinero:2000,felicidad:7},'Te concedieron una ayuda económica.'),O({felicidad:-2},'No te seleccionaron esta vez.')),
  C('No postular',{},'Pensaste que no tenías opciones.')],{cond:()=>S.uni}),
E('uni-fiesta',18,35,'En la universidad organizan una gran fiesta.',[
  C('Ir y pasarla bien',{felicidad:7,salud:-2,dinero:-60},'Fue una noche genial.',()=>{if(Math.random()<0.3)newFriend()}),
  C('Quedarte estudiando',{inteligencia:2,felicidad:-1},'Aprovechaste la noche.',()=>{S.studyYr=true})],{cond:()=>S.uni,rep:true,cd:4}),
E('uni-practicas',20,45,'Te ofrecen prácticas en una empresa.',[
  C('Aceptar las prácticas',{inteligencia:3,dinero:500,felicidad:-1},'Aprendiste muchísimo.'),
  C('Rechazarlas',{felicidad:2},'Preferiste dedicar el verano a descansar.')],{cond:()=>S.uni}),
E('uni-profesor',18,45,'Un profesor te califica injustamente.',[
  C('Reclamar la nota',{felicidad:-1,inteligencia:1},'Revisó tu examen y te subió algo la nota.'),
  C('Aceptar la nota',{felicidad:-3},'Te quedaste con la rabia.')],{cond:()=>S.uni}),
E('uni-apuntes',18,45,'Un compañero te pide tus apuntes.',[
  C('Prestárselos',{felicidad:3},'',()=>{const f=newFriend();return 'Te lo agradeció y se hizo amigo tuyo: '+f.name+'.'}),
  C('Negarte',{felicidad:-1},'Prefieres no compartir tu esfuerzo.')],{cond:()=>S.uni}),

E('pareja-mudarse',20,50,w=>w.name+' te propone vivir juntos.',[
  C('Aceptar',{felicidad:6,dinero:-800},'Empezaron a compartir hogar.',e=>bump(e.w,10)),
  C('Esperar un poco más',{felicidad:-1},'Prefieres ir más despacio.',e=>bump(e.w,-4))],{who:()=>{const p=ptn();return p&&p.role==='Pareja'?p:null}}),
E('pareja-discusion',20,80,w=>'Tienes una fuerte discusión con '+w.name+'.',[
  C('Pedir perdón primero',{felicidad:-1},'Hicieron las paces.',e=>bump(e.w,8)),
  C('Esperar a que se calme todo',{felicidad:-3},'Pasaron días sin hablarse.',e=>bump(e.w,-8)),
  C('Salir un rato a pensar',{felicidad:-1},'Al volver pudieron hablar tranquilamente.',e=>bump(e.w,4))],{who:ptn,rep:true,cd:6}),
E('pareja-viaje',22,75,w=>w.name+' te propone un viaje juntos.',[
  C('Ir a la playa',{felicidad:9,dinero:-1200},'Fue un viaje precioso.',e=>bump(e.w,12)),
  C('Una escapada rural',{felicidad:7,dinero:-500},'Descansaron mucho.',e=>bump(e.w,8)),
  C('Decir que no es buen momento',{felicidad:-2},'Se quedó con las ganas.',e=>bump(e.w,-6))],{who:ptn,rep:true,cd:8}),
E('pareja-trabajo',22,65,w=>w.name+' pasa por un mal momento en el trabajo.',[
  C('Apoyar en todo',{felicidad:2},'Notó que podía contar contigo.',e=>bump(e.w,10)),
  C('No meterte',{felicidad:-1},'Notó tu ausencia.',e=>bump(e.w,-6))],{who:ptn,rep:true,cd:8}),
E('pareja-sospecha',24,70,w=>'Empiezas a sospechar que '+w.name+' te oculta algo.',[
  R('Hablarlo con calma',0.5,O({felicidad:2},'Era un malentendido y hablaron con sinceridad.',e=>bump(e.w,8)),O({felicidad:-10},'Tenías razón. La relación quedó muy dañada.',e=>bump(e.w,-30))),
  C('Confiar y no decir nada',{felicidad:-1},'Prefieres confiar.')],{who:ptn,rep:true,cd:10}),
E('pareja-propuesta',20,48,w=>w.name+' te propone matrimonio.',[
  C('Aceptar',{felicidad:12,dinero:-1500},'',e=>{e.w.role=e.w.g==='f'?'Esposa':'Esposo';return 'Te casaste con '+e.w.name+'.'}),
  C('Pedir más tiempo',{felicidad:-3},'Le pediste más tiempo y la conversación quedó en el aire.',e=>bump(e.w,-10))],{who:()=>{const p=ptn();return p&&p.role==='Pareja'&&p.rel>=70?p:null}}),
E('pareja-hijos',24,42,w=>'Tú y '+w.name+' hablan de tener hijos.',[
  R('Intentar tener un hijo',0.55,O({felicidad:10,dinero:-1500},'',()=>{const c=newChild();return 'Nació '+c.name+'. Su llegada llenó la casa de alegría.'}),O({felicidad:-2},'No lo lograron este año, pero siguen intentándolo.')),
  C('Esperar un poco más',{},'Decidieron esperar a estar más preparados.')],{who:()=>{const p=ptn();return p&&p.rel>=55&&p.age<=44&&S.age<=48&&kidCount()<MAX_KIDS?p:null}}),
E('pareja-coqueteo',22,60,'Alguien te coquetea abiertamente.',[
  C('Rechazarlo con amabilidad',{felicidad:2},'Seguiste tu camino tranquilamente.',e=>bump(e.w,3)),
  R('Corresponder el coqueteo',0.5,O({felicidad:1},'Nadie se enteró, pero la conciencia te pesó.',e=>bump(e.w,-5)),O({felicidad:-8},'Tu pareja se enteró y la relación se resintió.',e=>bump(e.w,-30)))],{who:ptn,rep:true,cd:10}),
E('pareja-sorpresa',22,80,w=>w.name+' te prepara una sorpresa.',[
  C('Disfrutar el momento',{felicidad:7},'Fue un detalle precioso.',e=>bump(e.w,10))],{who:ptn,rep:true,cd:6}),
E('pareja-enferma',50,105,w=>w.name+(w.g==='f'?' cae enferma.':' cae enfermo.'),[
  R('Cuidar cada día',0.88,
    O({felicidad:-2,salud:-1},'Se recuperó gracias a tus cuidados.',e=>bump(e.w,12)),
    O({salud:-1},'',e=>{const t=partnerDies(e.w);return 'A pesar de tus cuidados, '+e.w.name+' no logró recuperarse y falleció.'+t})),
  R('Contratar ayuda',0.93,
    O({dinero:-800,felicidad:-1},'Recibió buena atención.',e=>bump(e.w,3)),
    O({dinero:-800},'',e=>{const t=partnerDies(e.w);return 'La atención médica no fue suficiente y '+e.w.name+' falleció.'+t})),
  R('Dejar que se recupere por su cuenta',0.65,
    O({felicidad:-3},'Se recuperó, pero no olvidó que no estuviste a su lado.',e=>bump(e.w,-20)),
    O({felicidad:-3},'',e=>{const t=partnerDies(e.w);return e.w.name+' empeoró sin que nadie lo atendiera y falleció.'+t}))],{who:ptn,rep:true,cd:10}),
E('pareja-padres',20,45,w=>'Conoces a los padres de '+w.name+'.',[
  C('Ir con buena actitud',{felicidad:3},'Les caíste muy bien.',e=>bump(e.w,8)),
  C('Mostrarte tímido',{felicidad:-2},'Fue una comida un poco incómoda.',e=>bump(e.w,-2))],{who:()=>{const p=ptn();return p&&p.role==='Pareja'?p:null}}),

E('navidad',5,110,'Se acerca la Navidad.',[
  C('Reunir a toda la familia',{felicidad:7,dinero:-200},'Fue una noche muy especial.',()=>famL().forEach(p=>bump(p,5))),
  C('Viajar a otro lugar',{felicidad:6,dinero:-600},'Fue una Navidad diferente.'),
  C('Pasarla en casa tranquilamente',{felicidad:3},'Descansaste y comiste muy bien.')],{rep:true,cd:7}),
E('hermano-ayuda',20,80,w=>'Tu '+sw(w)+' '+w.name+' necesita ayuda económica.',[
  C('Ayudarlo con $500',{dinero:-500,felicidad:3},'Te lo agradeció de corazón.',e=>bump(e.w,12)),
  C('No poder ayudar',{felicidad:-2},'Se quedó triste.',e=>bump(e.w,-8))],{who:()=>pk(sibsL()),cond:()=>S.money>=500,rep:true,cd:8}),
E('padre-enfermo',30,85,w=>'Tu '+pw(w)+' se enferma.',[
  C('Acompañarlo al médico',{felicidad:-1,dinero:-100},'Se recuperó con los cuidados.',e=>bump(e.w,10)),
  C('Llamarlo por teléfono',{felicidad:-2},'Notó tu ausencia.',e=>bump(e.w,-4))],{who:()=>{const l=parentsL().filter(p=>p.age>=60);return pk(l)},rep:true,cd:8}),
E('padres-dinero',28,70,w=>'Tu '+pw(w)+' necesita ayuda económica.',[
  C('Ayudarlo con dinero',{dinero:-1000,felicidad:3},'Lo agradeció mucho.',e=>bump(e.w,12)),
  C('No poder ayudar',{felicidad:-3},'Sentiste culpa durante semanas.',e=>bump(e.w,-8))],{who:()=>{const l=parentsL().filter(p=>p.age>=62);return pk(l)},cond:()=>S.money>=1000,rep:true,cd:10}),
E('reunion-familiar',18,105,'Hay una reunión familiar en casa de tus tíos.',[
  C('Ir con ganas',{felicidad:6},'Pasaste una tarde estupenda.',()=>famL().forEach(p=>bump(p,3))),
  C('Excusarte',{felicidad:-2},'Te lo echaron en cara.')],{rep:true,cd:8}),

E('hijo-escuela',18,90,w=>'Hoy es el primer día de escuela de tu '+kw(w)+' '+w.name+'.',[
  C('Acompañarlo hasta la puerta',{felicidad:5},'Se despidió con una sonrisa.',e=>bump(e.w,6)),
  C('Pedirle a otra persona que lo lleve',{felicidad:-1},'Te quedaste con un nudo en la garganta.')],{who:()=>pk(kidsL(3,6).filter(x=>x.age===3||x.age===6))}),
E('hijo-notas',18,90,w=>'Tu '+kw(w)+' '+w.name+' trae malas notas a casa.',[
  C('Ayudarlo a estudiar',{felicidad:-1},'Mejoró en los siguientes exámenes.',e=>bump(e.w,8)),
  C('Regañarlo',{felicidad:-3},'Se sintió mal y se enfadó contigo.',e=>bump(e.w,-8)),
  C('Contratar un profesor particular',{dinero:-500},'Sus notas mejoraron mucho.',e=>bump(e.w,5))],{who:()=>pk(kidsL(8,17)),rep:true,cd:6}),
E('hijo-fiesta',18,90,w=>'Tu '+kw(w)+' '+w.name+' te pide permiso para ir a una fiesta.',[
  C('Dejarlo ir',{felicidad:1},'Volvió a su hora y feliz.',e=>bump(e.w,8)),
  C('Prohibírselo',{felicidad:-2},'Se enfadó contigo durante días.',e=>bump(e.w,-10)),
  C('Ir a recogerlo tú',{felicidad:1},'Se avergonzó un poco, pero lo agradeció.',e=>bump(e.w,2))],{who:()=>pk(kidsL(14,17)),rep:true,cd:6}),
E('hijo-enfermo',18,90,w=>w.name+' tiene fiebre alta.',[
  C('Llevarlo al médico',{dinero:-100,felicidad:-1},'Se recuperó enseguida.',e=>bump(e.w,6)),
  C('Cuidarlo en casa',{felicidad:-2},'Pasaste la noche en vela, pero se curó.',e=>bump(e.w,8))],{who:()=>pk(kidsL(1,9)),rep:true,cd:5}),
E('hijo-brazo',18,90,w=>w.name+' se cae y se rompe un brazo.',[
  C('Llevarlo al hospital',{dinero:-300,felicidad:-3},'Le pusieron un yeso y todos le firmaron.',e=>bump(e.w,6))],{who:()=>pk(kidsL(5,13))}),
E('hijo-mascota',18,90,w=>w.name+' te pide una mascota.',[
  C('Regalarle un cachorro',{dinero:-200,felicidad:6},'Estaba feliz.',e=>bump(e.w,12)),
  C('Decirle que no',{felicidad:-1},'Hizo pucheros unos días.',e=>bump(e.w,-6))],{who:()=>pk(kidsL(5,12))}),
E('hijo-logro',18,90,w=>w.name+' gana un premio en la escuela.',[
  C('Ir a verlo recibirlo',{felicidad:8},'Sentiste mucho orgullo.',e=>bump(e.w,8)),
  C('Celebrarlo con una cena',{felicidad:6,dinero:-100},'Fue una noche preciosa.',e=>bump(e.w,6))],{who:()=>pk(kidsL(7,17)),rep:true,cd:6}),
E('hijo-pareja',18,90,w=>w.name+' te presenta a su pareja.',[
  C('Recibirlos con cariño',{felicidad:5},'Todos se llevaron muy bien.',e=>bump(e.w,8)),
  C('Mostrarte reservado',{felicidad:-2},'La tarde fue algo tensa.',e=>bump(e.w,-6))],{who:()=>pk(kidsL(18,35))}),
E('hijo-mudanza',18,90,w=>w.name+' se va a vivir por su cuenta.',[
  C('Apoyarlo con dinero',{dinero:-600,felicidad:-2},'Se fue agradecido.',e=>bump(e.w,10)),
  C('Despedirte con un abrazo',{felicidad:-3},'Echaste de menos tener la casa llena.',e=>bump(e.w,3))],{who:()=>pk(kidsL(18,28))}),
E('hijo-mintio',18,90,w=>'Descubres que tu '+kw(w)+' '+w.name+' te ha mentido.',[
  C('Hablar con calma',{felicidad:-1},'Entendió su error.',e=>bump(e.w,6)),
  C('Castigarlo',{felicidad:-3},'Se enfadó contigo.',e=>bump(e.w,-8)),
  C('Dejarlo pasar',{},'Seguramente aprenderá solo.')],{who:()=>pk(kidsL(9,16)),rep:true,cd:6}),
E('hijo-acoso',18,90,w=>'Tu '+kw(w)+' '+w.name+' sufre acoso en la escuela.',[
  C('Hablar con la escuela',{felicidad:-2},'La escuela tomó medidas y el problema paró.',e=>bump(e.w,10)),
  C('Enseñarle a defenderse',{felicidad:-1},'Le dio más seguridad en sí mismo.',e=>bump(e.w,6)),
  C('Decirle que lo ignore',{felicidad:-3},'No sirvió de mucho.',e=>bump(e.w,-8))],{who:()=>pk(kidsL(7,14))}),
E('hijo-cumple',18,90,w=>'Se acerca el cumpleaños de tu '+kw(w)+' '+w.name+'.',[
  C('Hacerle una gran fiesta',{dinero:-300,felicidad:6},'Fue un día inolvidable.',e=>bump(e.w,10)),
  C('Celebrarlo en casa',{dinero:-60,felicidad:4},'Soplaron las velas en familia.',e=>bump(e.w,6))],{who:()=>pk(kidsL(1,12)),rep:true,cd:3}),
E('hijo-rebelde',18,90,w=>'Tu '+kw(w)+' '+w.name+' se pone rebelde.',[
  C('Poner límites firmes',{felicidad:-2},'Costó, pero se calmó.',e=>bump(e.w,-2)),
  C('Escucharlo y dialogar',{felicidad:1},'Mejoró la relación.',e=>bump(e.w,8)),
  C('Ceder en todo',{felicidad:-1},'Las cosas siguieron igual.',e=>bump(e.w,2))],{who:()=>pk(kidsL(13,17)),rep:true,cd:6}),

E('antecedentes',20,65,'Tu historial te cierra una puerta que parecía abierta.',[
  R('Contratar a un abogado',0.5,O({dinero:-1500,felicidad:5},'Lograste limpiar tu historial.',()=>{S.criminal=false}),O({dinero:-1500,felicidad:-5},'No lograron cambiar nada.')),
  C('Aceptarlo',{felicidad:-3},'Seguiste adelante con lo que tenías.')],{cond:()=>S.criminal&&!S.jail,cd:12,rep:true}),

E('residencia',75,105,'Tu familia sugiere que te mudes a una residencia.',[
  C('Aceptar',{felicidad:1,salud:2,dinero:-1500},'Encontraste compañía y cuidados.'),
  C('Rechazar',{felicidad:3},'Prefieres tu casa de toda la vida.')]),
E('tecnologia-mayor',60,105,'Alguien te enseña a hacer videollamadas.',[
  C('Aprender con ganas',{felicidad:5,inteligencia:2},'Ahora hablas con tu familia a diario.'),
  C('Rechazar la tecnología',{felicidad:-1},'Prefirió el teléfono de siempre.')]),
E('amigo-fallece',60,105,w=>'Tu viejo '+am(w)+' '+w.name+' falleció.',[
  C('Ir al funeral',{felicidad:-8},'',e=>{e.w.alive=false;return 'Despediste a '+e.w.name+' en su funeral.'}),
  C('Recordarlo en privado',{felicidad:-6},'',e=>{e.w.alive=false;return 'Recordaste a '+e.w.name+' en silencio.'})],{who:()=>pk(friendsL().filter(p=>p.age>=60)),rep:true,cd:6}),
E('caida-casa',70,110,'Tropiezas en casa y te caes.',[
  R('Levantarte despacio',0.7,O({salud:-3,felicidad:-1},'Solo te llevaste un buen susto.'),O({salud:-14,felicidad:-4},'Te lesionaste y tuvieron que ingresarte.')),
  C('Pedir ayuda a gritos',{salud:-5,felicidad:-1},'Vinieron enseguida a ayudarte.')],{rep:true,cd:5}),
E('huerto',60,105,'Te animas a montar un pequeño huerto.',[
  C('Cultivar tus propias verduras',{felicidad:6,salud:3},'Te sentaron de maravilla las tardes al aire libre.'),
  C('Dejarlo para otro año',{},'Se quedó en proyecto.')]),
E('memorias',65,105,'Te animas a escribir tus memorias.',[
  C('Escribir cada tarde',{felicidad:5,inteligencia:2},'Revivir tu vida te llenó de gratitud.'),
  C('Contarlas en voz alta a tus seres queridos',{felicidad:4},'Se rieron mucho con tus anécdotas.',()=>live().forEach(p=>bump(p,2)))]),
E('viaje-jubilado',62,85,'Con la jubilación te apetece hacer un viaje.',[
  C('Un gran viaje',{felicidad:9,dinero:-2500,salud:-1},'Fue la aventura de tu vida.'),
  C('Una escapada cercana',{felicidad:5,dinero:-500},'Disfrutaste sin cansarte demasiado.'),
  C('Quedarte en casa',{felicidad:-1},'No te apeteció moverte.')],{cond:()=>S.retired,rep:true,cd:8}),
E('pension-corta',66,105,'Tu pensión no te alcanza este año.',[
  C('Buscar un trabajo pequeño',{dinero:3000,salud:-2,felicidad:-1},'Aliviaste tu economía, aunque acabaste con cansancio.'),
  C('Recortar gastos',{felicidad:-3},'Apretaste el cinturón.'),
  C('Pedir ayuda a tu familia',{dinero:1500,felicidad:-1},'Te ayudaron, aunque preferirías no depender.')],{cond:()=>S.retired&&S.money<5000,rep:true,cd:6}),
E('testamento',60,105,'Piensas en hacer testamento.',[
  C('Hacerlo con un notario',{dinero:-300,felicidad:2},'Te quedó la mente más tranquila.'),
  C('Dejarlo para más adelante',{},'Mejor no pensarlo todavía.')]),
E('cataratas',62,105,'Tu vista empeora notablemente.',[
  C('Operarte',{dinero:-2500,salud:4,felicidad:3},'Recuperaste la visión.'),
  C('Vivir así',{felicidad:-5,salud:-2},'Todo se volvió más difícil.')]),
E('rodilla',58,105,'Te duele mucho la rodilla.',[
  C('Operarte',{dinero:-3000,salud:5},'Volviste a caminar sin dolor.'),
  C('Usar bastón',{felicidad:-2,salud:-1},'Te adaptaste como pudiste.')]),
E('cuentacuentos',65,105,'La escuela del barrio te invita a contar historias a los niños.',[
  C('Aceptar',{felicidad:8},'Los niños te escucharon fascinados.'),
  C('Declinar',{},'Prefieres tu tranquilidad.')]),
E('ajedrez',60,105,'En el parque ves a unos señores jugando al ajedrez.',[
  C('Pedir unirte a la partida',{felicidad:5,inteligencia:2},'Te ganaron, pero lo pasaste muy bien.',()=>{if(Math.random()<0.5)newFriend()}),
  C('Mirar desde un banco',{felicidad:2},'Disfrutaste del ambiente.')],{rep:true,cd:10}),
E('amigo-visita',60,105,w=>'Tu '+am(w)+' '+w.name+' te visita sin avisar.',[
  C('Pasar la tarde charlando',{felicidad:6},'Se rieron como en los viejos tiempos.',e=>bump(e.w,10))],{who:()=>pk(friendsL()),rep:true,cd:6}),
E('paseo-matutino',60,105,'Un vecino te propone dar un paseo cada mañana.',[
  C('Aceptar',{salud:5,felicidad:4},'Se convirtió en tu rutina favorita.'),
  C('Rechazar',{},'Prefieres quedarte en casa.')]),
E('telefono-estafa',65,105,'Alguien llama diciendo ser tu nieto en apuros.',[
  C('Colgar y avisar a tu familia',{felicidad:1},'Evitaste una estafa.'),
  R('Mandarle dinero',0.2,O({},'Por suerte era un familiar real.'),O({dinero:-1500,felicidad:-8},'Era una estafa y perdiste dinero.'))],{rep:true,cd:10}),

E('primer-cumple',1,1,'Celebran tu primer cumpleaños con una tarta.',[
  C('Meter la mano en la tarta',{felicidad:5},'Terminaste cubierto de crema y todos se rieron.'),
  C('Soplar la vela con ayuda',{felicidad:4},'Todos aplaudieron.')]),
E('dientes',1,2,'Te están saliendo los primeros dientes.',[
  C('Morder un mordedor frío',{felicidad:1,salud:1},'El mordedor calmó un poco la molestia.'),
  C('Llorar toda la noche',{felicidad:-3},'Tus padres no durmieron nada.',()=>{bump(mom(),-1)})]),
E('gateo',1,1,'Empiezas a gatear por toda la casa.',[
  R('Explorar la cocina',0.7,O({felicidad:4},'Descubriste mil rincones nuevos.'),O({salud:-2,felicidad:-2},'Te golpeaste la cabeza con una puerta.')),
  C('Quedarte en la alfombra',{felicidad:2},'Jugaste tranquilo con tus juguetes.')]),
E('vacunas',1,3,'Te toca ir al pediatra a ponerte las vacunas.',[
  C('Llorar y aguantar',{salud:3,felicidad:-1},'Dolió un momento, pero quedaste protegido.'),
  C('Distraerte con un muñeco',{salud:3},'Casi ni lo notaste.')]),
E('verduras',1,4,'No quieres comer las verduras del plato.',[
  C('Escupirlas',{felicidad:1,salud:-1},'Tus padres suspiraron y lo dejaron para mañana.'),
  C('Comerlas cuando llega el avioncito',{salud:2},'Terminaste el plato entre risas.')],{rep:true,cd:3}),
E('peluche',1,4,'Te encariñas con un peluche que no sueltas nunca.',[
  C('Llevarlo a todas partes',{felicidad:3},'Se convirtió en tu mejor compañero.'),
  C('Dejar que lo laven',{felicidad:-2,salud:1},'Lo extrañaste todo el día, pero quedó limpio.')]),
E('bano-bebe',1,4,'Es hora del baño y no quieres salir del agua.',[
  C('Jugar con los patitos',{felicidad:4},'Salpicaste a todos y te divertiste muchísimo.'),
  C('Dejar que te saquen',{felicidad:-1,salud:1},'Terminaste envuelto en una toalla calentita.')],{rep:true,cd:3}),
E('siesta',1,3,'Te niegas a hacer la siesta.',[
  C('Llorar hasta que te cantan una nana',{felicidad:2},'Te dormiste en brazos de tus padres.'),
  C('Seguir jugando',{felicidad:2,salud:-1},'Terminaste agotado y de mal humor.')],{rep:true,cd:3}),
E('musica-bebe',1,3,'Tus padres ponen música y empiezas a mover los pies.',[
  C('Bailar sin parar',{felicidad:5},'Todos te grabaron bailando.'),
  C('Taparte los oídos',{felicidad:-1},'Era demasiado ruido para ti.')],{rep:true,cd:3}),
E('perro-vecino',1,5,'El perro de un vecino se acerca a olerte.',[
  C('Acariciarlo',{felicidad:4},'Te lamió la cara y te hizo reír.'),
  C('Esconderte detrás de tus padres',{felicidad:-1},'Te quedaste mirándolo desde lejos.')]),
E('panal',2,3,'Tus padres intentan quitarte el pañal.',[
  C('Usar el orinal con orgullo',{felicidad:4},'Todos celebraron tu gran logro.'),
  C('Negarte rotundamente',{felicidad:-2},'Hubo que esperar unos meses más.')]),
E('primera-frase',2,3,'Dices tu primera frase completa.',[
  C('Pedir galletas',{felicidad:4},'Tus padres no podían creer lo claro que hablaste.'),
  C('Llamar a tu mascota',{felicidad:3},'La mascota vino corriendo.')]),
E('charco',2,5,'Después de la lluvia ves un charco enorme.',[
  C('Saltar con las botas puestas',{felicidad:5,salud:-1},'Terminaste empapado y feliz.'),
  C('Mirarlo desde lejos',{felicidad:1},'Prefirió no mojarte los pies.')],{rep:true,cd:3}),
E('pared-dibujo',2,4,'Encuentras un lápiz de colores y la pared blanca del salón.',[
  C('Dibujar en la pared',{felicidad:4},'Fue una obra de arte, pero tu madre no opinó lo mismo.',()=>{bump(mom(),-3)}),
  C('Dibujar en un papel',{felicidad:2,inteligencia:1},'Tu dibujo terminó pegado en la nevera.')]),
E('columpio',2,5,'En el parque te suben a un columpio.',[
  C('Pedir que te empujen más alto',{felicidad:5},'Sentiste que volabas.'),
  C('Pedir que te bajen',{felicidad:-1},'Era demasiado alto para ti.')],{rep:true,cd:3}),
E('cama-propia',3,5,'Tus padres quieren que duermas en tu propia cama.',[
  C('Aceptar con tu peluche',{felicidad:2},'Te dormiste abrazado a tu peluche.'),
  C('Colarte en la cama de tus padres',{felicidad:3,salud:-1},'Durmieron todos apretados.')]),
E('doctor-juguete',3,5,'Juegas a ser médico con tus muñecos.',[
  C('Curar a todos tus muñecos',{felicidad:4,inteligencia:1},'Los dejaste como nuevos.'),
  C('Ponerles una inyección imaginaria',{felicidad:3},'Tus muñecos se portaron muy valientes.')]),
E('fiesta-infantil',3,5,'Te invitan a la fiesta de cumpleaños de un niño del barrio.',[
  C('Jugar con los demás niños',{felicidad:6},'Te llevaste una bolsa de dulces a casa.',()=>{if(Math.random()<0.4)newFriend()}),
  C('Quedarte pegado a tus padres',{felicidad:1},'Te sentiste más seguro a su lado.')]),

E('bisnieto',80,110,'Te presentan a tu bisnieto recién nacido.',[
  C('Tenerlo en brazos',{felicidad:9},'Se te llenaron los ojos de lágrimas.'),
  C('Mirarlo desde tu sillón',{felicidad:4},'Sonreíste al verlo dormir.')],{cond:()=>kidsL(30,100).length>0}),
E('cumple-longevo',90,110,w=>'Cumples '+S.age+' años y la prensa local quiere entrevistarte.',[
  C('Contar tu secreto de longevidad',{felicidad:6},'Los periodistas anotaron cada palabra.'),
  C('Rechazar la entrevista',{felicidad:1},'Preferiste celebrar en privado.')],{rep:true,cd:5}),
E('cuidador',82,110,'Te cuesta valerte solo y te ofrecen un cuidador a domicilio.',[
  C('Contratarlo',{dinero:-1500,salud:4,felicidad:2},'Te sientes más seguro y acompañado.'),
  C('Seguir viviendo solo',{salud:-3,felicidad:1},'Te las arreglas como puedes.')],{rep:true,cd:6}),
E('pastillero',80,110,'Se te mezclan las dosis de tus medicinas.',[
  C('Organizarlas en un pastillero',{salud:3},'Ahora sabes qué tomar cada día.'),
  R('Confiar en tu memoria',0.7,O({},'Todo salió bien esta vez.'),O({salud:-8,felicidad:-3},'Te equivocaste de dosis y te sentiste muy mal.'))],{rep:true,cd:6}),
E('audifono',80,110,'Casi no oyes y tu familia insiste en que uses un audífono.',[
  C('Probarlo',{dinero:-800,felicidad:4},'Volviste a oír las conversaciones con claridad.'),
  C('Negarte',{felicidad:-3,salud:-1},'Cada vez te cuesta más seguir a los demás.')]),
E('fotos-viejas',80,110,'Encuentras una caja con fotos de tu juventud.',[
  C('Pasar la tarde recordando',{felicidad:6},'Reíste y lloraste con cada imagen.'),
  C('Guardarla otra vez',{felicidad:-1},'Prefieres no remover el pasado.')],{rep:true,cd:8}),
E('carta-pasado',80,110,'Recibes una carta de alguien de tu pasado.',[
  C('Responderla',{felicidad:5},'Volvieron a escribirse con cariño.',()=>{if(Math.random()<0.5)newFriend()}),
  C('Dejarla sin abrir',{felicidad:-2},'Te quedó la duda de qué decía.')]),
E('caida-bano',82,110,'Resbalas en el baño.',[
  R('Levantarte con calma',0.7,O({salud:-2},'Solo fue un susto.'),O({salud:-12,felicidad:-4},'Te lesionaste la cadera y te ingresaron.')),
  C('Llamar a gritos a un vecino',{salud:-4,felicidad:-1},'Vinieron a ayudarte enseguida.')],{rep:true,cd:4}),
E('radio-viejos',80,110,'En la radio suena una canción de tu juventud.',[
  C('Cantarla a todo pulmón',{felicidad:6},'Por un momento volviste a tener veinte años.'),
  C('Escucharla en silencio',{felicidad:3},'Cerraste los ojos y recordaste otros tiempos.')],{rep:true,cd:6}),
E('chequeo-mayor',80,110,'Tu médico quiere hacerte un chequeo completo.',[
  C('Hacértelo',{dinero:-200,salud:5},'Te encontraron algunos detalles a tiempo.'),
  C('Posponerlo',{salud:-3},'Los años no perdonan los descuidos.')],{rep:true,cd:5}),
E('cena-honor',80,110,'Tu familia organiza una cena en tu honor.',[
  C('Disfrutar la noche',{felicidad:8},'Estuvieron todos juntos como hace mucho no pasaba.',()=>live(['Hijo','Hija']).forEach(p=>bump(p,5))),
  C('Pedir que sea algo sencillo',{felicidad:4},'Fue una velada tranquila y cálida.')],{cond:()=>kidsL(30,100).length>0,rep:true,cd:8}),
E('vecinos-jovenes',80,110,'Unos vecinos jóvenes se ofrecen a ayudarte con las compras.',[
  C('Aceptar con gusto',{felicidad:4},'Te hicieron compañía mientras andaban.',()=>{if(Math.random()<0.3)newFriend()}),
  C('Insistir en hacerlo tú',{salud:-2,felicidad:1},'Volviste cansado, pero orgulloso.')],{rep:true,cd:6}),
E('silla-ruedas',86,110,'Te sugieren usar una silla de ruedas para salir a la calle.',[
  C('Aceptar',{felicidad:2,salud:2},'Volviste a salir a pasear sin cansarte.'),
  C('Rechazarla',{felicidad:-2,salud:-3},'Terminaste saliendo cada vez menos.')]),
E('historiadora',85,110,'Una joven historiadora quiere grabar tus recuerdos.',[
  C('Contarle tu vida',{felicidad:8,inteligencia:1},'Hablaste durante horas y te sentiste escuchado.'),
  C('Declinar',{},'Prefieres guardarte tus recuerdos.')]),
E('sueno-juventud',85,110,'Sueñas con tu juventud y despiertas con nostalgia.',[
  C('Escribir lo que recuerdas',{felicidad:4,inteligencia:1},'Llenaste varias hojas de recuerdos.'),
  C('Volver a dormir',{felicidad:1},'Intentaste retomar el sueño.')],{rep:true,cd:6}),
E('generacion',90,110,'Te das cuenta de que casi nadie de tu generación sigue con vida.',[
  C('Recordarlos con una vela',{felicidad:-3},'Los extrañas, pero los llevas contigo.'),
  C('Escribir sus nombres en un cuaderno',{felicidad:2,inteligencia:1},'Quisiste que nadie los olvidara.')],{rep:true,cd:8}),
E('cien-anios',100,100,'Cumples 100 años y el alcalde viene a visitarte.',[
  C('Recibir la placa de honor',{felicidad:10},'Saliste en todos los periódicos de la ciudad.'),
  C('Pedir que te dejen en paz',{felicidad:2},'Soplaste las velas con tus seres queridos.')],{cond:()=>S.age===100}),
E('baston-nuevo',80,110,'Te regalan un bastón nuevo.',[
  C('Usarlo todos los días',{salud:2,felicidad:1},'Caminas con más seguridad.'),
  C('Dejarlo en el armario',{salud:-1},'Dices que todavía no lo necesitas.')]),
E('cartas-vecinos',80,110,'Tus vecinos te invitan a jugar a las cartas.',[
  C('Jugar toda la tarde',{felicidad:5,inteligencia:1},'Ganaste varias partidas y te sentiste de maravilla.'),
  C('Quedarte en casa',{felicidad:-1},'Te quedaste mirando por la ventana.')],{rep:true,cd:6}),
E('sol-ventana',82,110,'Una mañana soleada ves el jardín desde la ventana.',[
  C('Salir a tomar el sol',{salud:2,felicidad:3},'El calor te sentó de maravilla.'),
  C('Seguir en tu sillón',{felicidad:1},'Disfrutaste de la vista desde dentro.')],{rep:true,cd:6}),
E('receta-vieja',80,110,'Quieres cocinar tu receta de siempre.',[
  C('Cocinar para tus visitas',{felicidad:5,dinero:-60},'El aroma llenó toda la casa.'),
  C('Pedir comida hecha',{dinero:-80,felicidad:1},'Hoy no tenías ganas de cocinar.')],{rep:true,cd:6}),
E('videollamada-mayor',80,110,'Te llaman por videollamada y no sabes cómo contestar.',[
  C('Pedir ayuda a un vecino',{felicidad:3},'Pudiste ver la cara de tus seres queridos.'),
  C('Ignorarla',{felicidad:-3},'Te quedaste con las ganas de hablarles.')],{rep:true,cd:6}),
E('articulaciones',80,110,'Las articulaciones te duelen más con el frío.',[
  C('Pedir un tratamiento',{dinero:-250,salud:3},'Notaste un gran alivio.'),
  C('Aguantar el dolor',{salud:-3,felicidad:-2},'Los días de frío se hicieron eternos.')],{rep:true,cd:5}),
E('visita-hijo-mayor',80,110,w=>'Tu '+kw(w)+' '+w.name+' viene a verte.',[
  C('Pasar la tarde conversando',{felicidad:6},'Hablaron de todo un poco.',e=>bump(e.w,8)),
  C('Pedirle que siga con lo suyo',{felicidad:-2},'No quisiste ser una carga.',e=>bump(e.w,-4))],{who:()=>pk(kidsL(40,95)),rep:true,cd:5}),
E('hijo-vivir-juntos',82,110,w=>w.name+' te propone que te mudes a su casa.',[
  C('Aceptar',{felicidad:3,salud:2},'Te sentiste cuidado y acompañado.',e=>bump(e.w,6)),
  C('Seguir en la tuya',{felicidad:1,salud:-1},'Prefieres tu independencia.')],{who:()=>pk(kidsL(40,95)),rep:true,cd:8}),
E('balance-vida',90,110,'Piensas en lo que más te importó en la vida.',[
  C('Escribir cartas a tu familia',{felicidad:5},'Dejaste palabras que tus seres queridos guardarán.'),
  C('Guardarlo para ti',{felicidad:1},'Fue un pensamiento tranquilo.')],{rep:true,cd:8}),
E('apagon',80,110,'Se va la luz en tu zona durante toda la noche.',[
  C('Encender velas y esperar',{felicidad:-1},'Fue una noche larga y silenciosa.'),
  C('Ir a casa de un vecino',{felicidad:2},'Pasaron la noche conversando.')],{rep:true,cd:8}),
E('gato-mayor',80,110,'Un vecino te regala un gato.',[
  C('Quedártelo',{felicidad:6,dinero:-100},'Ahora tienes compañía en casa.'),
  C('Rechazarlo',{},'No quieres más responsabilidades.')]),
E('acto-mayores',80,110,'Te invitan a un acto comunitario para personas mayores.',[
  C('Ir',{felicidad:5},'Conociste a gente muy agradable.',()=>{if(Math.random()<0.3)newFriend()}),
  C('Quedarte en casa',{felicidad:-1},'Te quedaste viendo la tele.')],{rep:true,cd:6}),
E('vacuna-gripe',80,110,'Llega la campaña de vacunación contra la gripe.',[
  C('Vacunarte',{salud:3},'Pasaste el invierno sin contratiempos.'),
  C('Saltártela',{salud:-2},'Pasaste unos días con algo de fiebre.')],{rep:true,cd:3}),
E('olor-gas',80,110,'Notas olor a gas en la cocina.',[
  C('Avisar de inmediato',{felicidad:-1},'Un técnico revisó la instalación y todo quedó seguro.'),
  R('Ignorarlo',0.8,O({},'No era nada grave.'),O({salud:-10,felicidad:-3},'Respiraste gas y terminaste en el hospital.'))],{rep:true,cd:8})

];

EVENTS.push.apply(EVENTS,L);
})();
