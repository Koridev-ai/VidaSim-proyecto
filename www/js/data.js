const NM=['Santiago','Mateo','Diego','Lucas','Daniel','Andrés','Javier','Sebastián','Nicolás','Gabriel','Emiliano','Tomás','Carlos','Miguel','Pablo','Álvaro','Iván','Hugo','Adrián','Rafael'];
const NF=['Sofía','Valentina','Camila','Lucía','Isabella','Mariana','Paula','Daniela','Andrea','Carolina','Elena','Martina','Julia','Natalia','Ximena','Renata','Alba','Laura','Gabriela','Fernanda'];
const SURN=['García','Rodríguez','Martínez','López','Hernández','González','Pérez','Sánchez','Ramírez','Torres','Flores','Rivera','Gómez','Díaz','Cruz','Morales','Reyes','Ortiz','Vargas','Castillo'];

const COUNTRIES=[
  {id:'mx',n:'México',f:'🇲🇽',nm:NM,nf:NF,sn:SURN},
  {id:'es',n:'España',f:'🇪🇸',nm:['Pablo','Álvaro','Hugo','Adrián','Javier','Sergio','Marcos','Iker','Jorge','Alejandro','Raúl','Óscar'],nf:['Lucía','Paula','Carmen','Marta','Irene','Noelia','Alba','Claudia','Sara','Elena','Nerea','Laura'],sn:['García','Fernández','González','Rodríguez','López','Martínez','Sánchez','Pérez','Gómez','Ruiz','Navarro','Molina']},
  {id:'ar',n:'Argentina',f:'🇦🇷',nm:['Matías','Facundo','Santiago','Lautaro','Franco','Joaquín','Nicolás','Agustín','Bautista','Tomás','Lisandro','Ezequiel'],nf:['Camila','Valentina','Agustina','Julieta','Milagros','Florencia','Candela','Martina','Micaela','Rocío','Lourdes','Abril'],sn:['Fernández','González','Rodríguez','López','Gómez','Díaz','Romero','Acosta','Benítez','Medina','Suárez','Ledesma']},
  {id:'co',n:'Colombia',f:'🇨🇴',nm:['Juan','Santiago','Sebastián','Camilo','Andrés','Felipe','Esteban','Mateo','Julián','Alejandro','Johan','Cristian'],nf:['Valentina','Mariana','Daniela','Juliana','Laura','Sofía','Manuela','Isabella','Catalina','Natalia','Karen','Paola'],sn:['Rodríguez','Gómez','Martínez','López','Hernández','Ramírez','Castro','Vargas','Moreno','Ospina','Restrepo','Cardona']},
  {id:'cl',n:'Chile',f:'🇨🇱',nm:['Benjamín','Vicente','Matías','Cristóbal','Diego','Felipe','Gonzalo','Ignacio','Maximiliano','Joaquín','Sebastián','Rodrigo'],nf:['Antonia','Fernanda','Constanza','Catalina','Javiera','Francisca','Camila','Isidora','Valentina','Florencia','Macarena','Josefa'],sn:['González','Muñoz','Rojas','Díaz','Pérez','Soto','Contreras','Silva','Martínez','Sepúlveda','Morales','Fuentes']},
  {id:'pe',n:'Perú',f:'🇵🇪',nm:['Luis','Jesús','Diego','Piero','Renzo','Fabrizio','Alonso','Gustavo','Miguel','César','Mauricio','Jhon'],nf:['Camila','Fabiola','Rosa','Milagros','Valeria','Lucero','Mayra','Gabriela','Brenda','Karla','Alejandra','Pamela'],sn:['Quispe','Flores','Rojas','Huamán','Chávez','Mamani','Vásquez','Torres','Rodríguez','Ramos','Díaz','Mendoza']},
  {id:'ve',n:'Venezuela',f:'🇻🇪',nm:['Luis','José','Carlos','Wilmer','Gabriel','Ángel','Jesús','Yohan','Eduardo','Rafael','Daniel','Ender'],nf:['María','Yuleisy','Andreína','Daniela','Génesis','Valentina','Karla','Carolina','Mariángel','Oriana','Yasmín','Gabriela'],sn:['Rodríguez','González','Pérez','Hernández','Díaz','Ramírez','Marcano','Rivas','Sifontes','Colmenares','Bolívar','Zambrano']},
  {id:'us',n:'Estados Unidos',f:'🇺🇸',nm:['Liam','Noah','Ethan','Mason','Logan','Jacob','Aiden','Caleb','Tyler','Ryan','Jackson','Dylan'],nf:['Emma','Olivia','Ava','Emily','Madison','Hannah','Abigail','Chloe','Ella','Grace','Lily','Zoe'],sn:['Smith','Johnson','Williams','Brown','Miller','Davis','Wilson','Anderson','Taylor','Moore','Clark','Walker']},
  {id:'br',n:'Brasil',f:'🇧🇷',nm:['Gabriel','Lucas','Pedro','Rafael','Mateus','Guilherme','Thiago','Bruno','Felipe','Enzo','Henrique','Caio'],nf:['Ana','Beatriz','Larissa','Juliana','Mariana','Camila','Luana','Fernanda','Isabela','Letícia','Bianca','Amanda'],sn:['Silva','Santos','Oliveira','Souza','Lima','Pereira','Costa','Ferreira','Rodrigues','Almeida','Carvalho','Ribeiro']},
  {id:'fr',n:'Francia',f:'🇫🇷',nm:['Lucas','Louis','Hugo','Jules','Nathan','Théo','Maxime','Antoine','Gabriel','Mathis','Clément','Romain'],nf:['Léa','Manon','Chloé','Amélie','Emma','Inès','Jade','Louise','Sarah','Juliette','Océane','Margaux'],sn:['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent']},
  {id:'it',n:'Italia',f:'🇮🇹',nm:['Leonardo','Francesco','Alessandro','Lorenzo','Matteo','Stefano','Gabriele','Riccardo','Tommaso','Edoardo','Davide','Marco'],nf:['Sofia','Giulia','Aurora','Alice','Martina','Chiara','Giorgia','Beatrice','Francesca','Elisa','Greta','Sara'],sn:['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo']},
  {id:'de',n:'Alemania',f:'🇩🇪',nm:['Lukas','Leon','Finn','Jonas','Felix','Maximilian','Paul','Elias','Noah','Tim','Jan','Moritz'],nf:['Emma','Mia','Hannah','Lena','Lea','Anna','Marie','Sophie','Laura','Lina','Clara','Johanna'],sn:['Müller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Schulz','Hoffmann','Koch','Richter']},
  {id:'gb',n:'Reino Unido',f:'🇬🇧',nm:['Oliver','George','Harry','Jack','Edward','Oscar','Alfie','Thomas','Henry','Archie','Freddie','Callum'],nf:['Olivia','Amelia','Isla','Ava','Poppy','Florence','Ivy','Freya','Lily','Evie','Daisy','Grace'],sn:['Smith','Jones','Taylor','Brown','Williams','Wilson','Evans','Thomas','Roberts','Walker','Wright','Hughes']},
  {id:'jp',n:'Japón',f:'🇯🇵',nm:['Haruto','Yuto','Sota','Riku','Hiroshi','Kenji','Takumi','Naoki','Daiki','Shota','Kaito','Ryota'],nf:['Yui','Hina','Sakura','Ayaka','Mio','Riko','Haruna','Emi','Yuna','Akari','Misaki','Nanami'],sn:['Sato','Suzuki','Takahashi','Tanaka','Watanabe','Ito','Yamamoto','Nakamura','Kobayashi','Kato','Yoshida','Matsumoto']},
  {id:'cn',n:'China',f:'🇨🇳',nm:['Wei','Hao','Ming','Lei','Jie','Tao','Bo','Kai','Feng','Gang','Liang','Zhiwei'],nf:['Mei','Lan','Fang','Ling','Hua','Xiaoli','Meiling','Xiuying','Yanyan','Jiahui','Xinyi','Yuting'],sn:['Wang','Li','Zhang','Liu','Chen','Yang','Huang','Zhao','Wu','Zhou','Xu','Sun']},
  {id:'ru',n:'Rusia',f:'🇷🇺',nm:['Ivan','Dmitri','Alexei','Sergei','Nikolai','Andrei','Mikhail','Pavel','Vladimir','Maxim','Artem','Yegor'],nf:['Anastasia','Olga','Natasha','Svetlana','Irina','Tatiana','Ekaterina','Marina','Anna','Polina','Daria','Vera'],sn:['Kovalenko','Bondarenko','Shevchenko','Kravchenko','Lysenko','Tkachenko','Savchenko','Melnik','Petrenko','Moroz','Boyko','Marchenko']},
  {id:'in',n:'India',f:'🇮🇳',nm:['Aarav','Vihaan','Arjun','Rohan','Rahul','Aditya','Karan','Vikram','Sanjay','Amit','Rajesh','Ravi'],nf:['Priya','Ananya','Diya','Neha','Pooja','Kavya','Sneha','Anjali','Meera','Divya','Lakshmi','Riya'],sn:['Sharma','Patel','Singh','Kumar','Gupta','Reddy','Iyer','Mehta','Joshi','Nair','Verma','Rao']},
  {id:'kr',n:'Corea del Sur',f:'🇰🇷',nm:['Minjun','Seojun','Jihoon','Hyunwoo','Joon','Dongwook','Sungmin','Taehyun','Jaehyun','Woojin','Seungho','Junho'],nf:['Seoyeon','Sooyoung','Soyeon','Hayoung','Jiyeon','Eunji','Suji','Chaewon','Narae','Haeun','Yerin','Dahyun'],sn:['Kim','Lee','Park','Choi','Jung','Kang','Cho','Yoon','Jang','Lim','Han','Oh']},
  {id:'tr',n:'Turquía',f:'🇹🇷',nm:['Mehmet','Mustafa','Ahmet','Emre','Burak','Kemal','Hakan','Murat','Yusuf','Ömer','Eren','Cem'],nf:['Elif','Zeynep','Ayşe','Fatma','Merve','Esra','Selin','Büşra','Ceren','Gül','Aylin','Yasemin'],sn:['Yılmaz','Kaya','Demir','Şahin','Çelik','Yıldız','Aydın','Özdemir','Arslan','Doğan','Kılıç','Aksoy']},
  {id:'eg',n:'Egipto',f:'🇪🇬',nm:['Ahmed','Mohamed','Mahmoud','Omar','Youssef','Karim','Hassan','Mostafa','Khaled','Tarek','Amr','Ibrahim'],nf:['Fatma','Mariam','Salma','Aya','Hana','Laila','Yasmin','Rania','Dina','Heba','Amira','Farida'],sn:['Saleh','Mansour','Fahmy','Nasser','Khalil','Soliman','Abdallah','Farouk','Zaki','Sayed','Badawi','Gamal']},
  {id:'ng',n:'Nigeria',f:'🇳🇬',nm:['Chinedu','Emeka','Tunde','Ikenna','Obinna','Segun','Chidi','Yusuf','Femi','Babatunde','Kunle','Chukwuemeka'],nf:['Chioma','Ngozi','Amara','Folake','Adaeze','Funmilayo','Aisha','Blessing','Yetunde','Ifeoma','Zainab','Bukola'],sn:['Okafor','Adeyemi','Okonkwo','Balogun','Eze','Nwosu','Abubakar','Ogunleye','Olawale','Musa','Obi','Bello']},
  {id:'za',n:'Sudáfrica',f:'🇿🇦',nm:['Thabo','Sipho','Johan','Pieter','Jacques','Bongani','Themba','Mandla','Willem','Siyabonga','Ruan','Dewald'],nf:['Thandi','Naledi','Zanele','Lerato','Nomsa','Annelie','Marlene','Lindiwe','Palesa','Elmarie','Busisiwe','Anika'],sn:['Nkosi','Dlamini','Mokoena','Naidoo','van der Merwe','Botha','Pretorius','Khumalo','Venter','Zulu','Mahlangu','du Plessis']},
  {id:'id',n:'Indonesia',f:'🇮🇩',nm:['Budi','Agus','Andi','Rizky','Dimas','Fajar','Bagas','Rama','Hendra','Eko','Arief','Yoga'],nf:['Siti','Putri','Dewi','Sari','Ayu','Rina','Wulan','Indah','Nurul','Fitri','Lestari','Maya'],sn:['Wijaya','Santoso','Saputra','Pratama','Hidayat','Kusuma','Setiawan','Nugroho','Purnomo','Siregar','Hartono','Susanto']},
  {id:'ph',n:'Filipinas',f:'🇵🇭',nm:['Juan','Jose','Miguel','Carlo','Rafael','Joshua','Jericho','Angelo','Mark','Paolo','Renato','Ramon'],nf:['Maria','Angelica','Jasmine','Katrina','Bea','Isabel','Mercedes','Liza','Grace','Rhea','Joy','Patricia'],sn:['Santos','Reyes','Cruz','Bautista','Garcia','Mendoza','Torres','Flores','Ramos','Aquino','Villanueva','Castillo']},
  {id:'pl',n:'Polonia',f:'🇵🇱',nm:['Jakub','Kacper','Mateusz','Szymon','Piotr','Marek','Tomasz','Michał','Krzysztof','Bartosz','Wojciech','Paweł'],nf:['Zuzanna','Maja','Julia','Katarzyna','Magdalena','Agnieszka','Natalia','Ewa','Aleksandra','Joanna','Weronika','Monika'],sn:['Nowak','Kowal','Wójcik','Kaczmarek','Mazur','Krawczyk','Zając','Król','Wieczorek','Pawlak','Michalak','Sikora']},
  {id:'ua',n:'Ucrania',f:'🇺🇦',nm:['Oleksandr','Taras','Bohdan','Andriy','Ihor','Mykola','Volodymyr','Dmytro','Yaroslav','Oleh','Vitaliy','Yuriy'],nf:['Oksana','Olena','Iryna','Kateryna','Svitlana','Mariia','Yulia','Halyna','Liudmyla','Sofiia','Daryna','Larysa'],sn:['Kovalenko','Bondarenko','Shevchenko','Kravchenko','Boyko','Tkachenko','Kovalchuk','Melnyk','Savchenko','Lysenko','Marchenko','Moroz']},
  {id:'nl',n:'Países Bajos',f:'🇳🇱',nm:['Daan','Sem','Milan','Bram','Jeroen','Pieter','Thijs','Ruben','Stijn','Joost','Wouter','Gijs'],nf:['Sanne','Lotte','Fleur','Anouk','Eva','Femke','Lieke','Roos','Iris','Marloes','Saskia','Noor'],sn:['de Jong','Jansen','de Vries','van den Berg','van Dijk','Bakker','Visser','Smit','Meijer','de Boer','Mulder','Bos']},
  {id:'se',n:'Suecia',f:'🇸🇪',nm:['Lars','Erik','Oskar','Anders','Johan','Axel','Gustav','Nils','Viktor','Henrik','Magnus','Sven'],nf:['Elsa','Astrid','Ingrid','Freja','Linnea','Elin','Saga','Karin','Annika','Agnes','Signe','Ebba'],sn:['Andersson','Johansson','Karlsson','Nilsson','Eriksson','Larsson','Olsson','Persson','Svensson','Gustafsson','Lindberg','Berg']},
  {id:'pt',n:'Portugal',f:'🇵🇹',nm:['João','Tiago','Rui','Diogo','Duarte','Bernardo','Rodrigo','Pedro','André','Gonçalo','Afonso','Francisco'],nf:['Inês','Beatriz','Matilde','Leonor','Carolina','Rita','Joana','Ana','Sofia','Catarina','Teresa','Margarida'],sn:['Silva','Santos','Ferreira','Pereira','Oliveira','Costa','Rodrigues','Martins','Sousa','Fernandes','Gonçalves','Lopes']},
  {id:'ca',n:'Canadá',f:'🇨🇦',nm:['Liam','Noah','Owen','Connor','Nathan','Carter','Hunter','Brayden','Wyatt','Gavin','Landon','Dawson'],nf:['Charlotte','Hailey','Sophie','Mia','Brooke','Madeleine','Julia','Paige','Chloe','Maeve','Nora','Lucie'],sn:['Tremblay','Roy','Gagnon','Smith','Martin','Wilson','MacDonald','Campbell','Anderson','Lavoie','Fraser','Murray']},
  {id:'au',n:'Australia',f:'🇦🇺',nm:['Jack','William','Lachlan','Mitchell','Brody','Cooper','Hudson','Harrison','Flynn','Mason','Archer','Tyson'],nf:['Isla','Matilda','Ruby','Georgia','Willow','Sienna','Lucy','Imogen','Evie','Tahlia','Indiana','Poppy'],sn:['Smith','Jones','Williams','Brown','Wilson','Taylor','Anderson','Thompson','Walker','White','Harris','Clarke']},
  {id:'ma',n:'Marruecos',f:'🇲🇦',nm:['Youssef','Mehdi','Amine','Hamza','Anas','Ayoub','Karim','Omar','Reda','Zakaria','Soufiane','Hicham'],nf:['Fatima','Khadija','Salma','Sara','Imane','Amina','Meryem','Zineb','Hajar','Houda','Asmae','Ghita'],sn:['Benali','El Idrissi','Alaoui','Bennani','Tazi','Amrani','Chraibi','Berrada','Fassi','Lahlou','Mansouri','Ouazzani']},
];

const PROMO_YEARS=[4,6,9];
const PROMO_VACANCY=[0.4,0.25,0.15];
const PROMO_RIVAL=[[45,80],[55,88],[62,95]];

const JOBS=[
  {n:'Repartidor',e:1,i:0,r:[['Repartidor novato',15000],['Repartidor',17500],['Repartidor senior',20500],['Supervisor de reparto',25000]]},
  {n:'Cajero',e:1,i:0,r:[['Cajero novato',15500],['Cajero',18000],['Cajero senior',21000],['Supervisor de tienda',26000]]},
  {n:'Cocinero',e:1,i:20,r:[['Ayudante de cocina',16000],['Cocinero',20000],['Jefe de partida',25000],['Chef ejecutivo',32000]]},
  {n:'Obrero',e:1,i:0,r:[['Peón',16500],['Obrero',20000],['Capataz',25000],['Supervisor de obra',31000]]},
  {n:'Vendedor',e:2,i:30,r:[['Vendedor junior',22000],['Vendedor',27000],['Vendedor senior',33000],['Gerente de ventas',42000]]},
  {n:'Oficinista',e:2,i:40,r:[['Auxiliar administrativo',24000],['Oficinista',30000],['Analista',37000],['Supervisor de oficina',46000]]},
  {n:'Electricista',e:2,i:45,r:[['Ayudante de electricista',24000],['Electricista',31000],['Electricista maestro',39000],['Supervisor de obras eléctricas',48000]]},
  {n:'Policía',e:2,i:40,clean:true,r:[['Cadete',25000],['Oficial',31000],['Sargento',38000],['Comisario',47000]]},
  {n:'Profesor',e:3,i:55,c:'edu',clean:true,r:[['Profesor suplente',32000],['Profesor',40000],['Profesor titular',49000],['Director de escuela',60000]]},
  {n:'Enfermero',e:3,i:55,c:'enf',clean:true,r:[['Enfermero auxiliar',34000],['Enfermero',42000],['Enfermero jefe',52000],['Supervisor de enfermería',63000]]},
  {n:'Programador',e:3,i:65,c:'inf',r:[['Programador junior',38000],['Programador',52000],['Programador senior',70000],['Líder técnico',90000]]},
  {n:'Ingeniero',e:3,i:70,c:'ing',r:[['Ingeniero junior',40000],['Ingeniero',55000],['Ingeniero senior',73000],['Jefe de ingeniería',95000]]},
  {n:'Abogado',e:3,i:75,c:'der',clean:true,r:[['Abogado asociado',38000],['Abogado',55000],['Abogado senior',78000],['Socio del bufete',110000]]},
  {n:'Médico',e:3,i:85,c:'med',clean:true,r:[['Médico residente',36000],['Médico general',60000],['Médico especialista',95000],['Jefe de servicio',130000]]}
];

const J=(n,e,i,c,names,sal,clean)=>{
  const o={n:n,e:e,i:i,r:names.map((x,k)=>[x,sal[k]])};
  if(c)o.c=c;
  if(clean)o.clean=true;
  return o;
};

JOBS.push(
  J('Mesero',1,0,null,['Ayudante de salón','Mesero','Mesero senior','Jefe de sala'],[15000,17500,20500,26000],false),
  J('Guardia de seguridad',1,10,null,['Guardia','Guardia senior','Jefe de turno','Jefe de seguridad'],[16000,19000,23000,29000],false),
  J('Jardinero',1,0,null,['Ayudante de jardinería','Jardinero','Jardinero experto','Encargado de parques'],[15000,17000,20000,25000],false),
  J('Mecánico',2,35,null,['Ayudante de taller','Mecánico','Mecánico experto','Jefe de taller'],[23000,29000,36000,44000],false),
  J('Técnico informático',2,45,null,['Soporte técnico','Técnico informático','Técnico senior','Jefe de soporte'],[24000,31000,39000,48000],false),
  J('Recepcionista',2,30,null,['Recepcionista','Recepcionista senior','Coordinador de atención','Jefe de atención al cliente'],[22000,26000,32000,40000],false),
  J('Bombero',2,40,null,['Bombero aspirante','Bombero','Sargento de bomberos','Jefe de bomberos'],[25000,32000,39000,48000],true),
  J('Carpintero',2,30,null,['Ayudante de carpintero','Carpintero','Carpintero maestro','Dueño de taller'],[22000,28000,35000,43000],false),
  J('Chofer profesional',2,25,null,['Chofer','Chofer de larga distancia','Chofer senior','Jefe de flota'],[23000,28000,34000,42000],false),
  J('Ingeniero civil',3,65,'ing',['Ingeniero civil junior','Ingeniero civil','Ingeniero civil senior','Director de obras'],[38000,53000,70000,92000],false),
  J('Ingeniero industrial',3,60,'ing',['Ingeniero industrial junior','Ingeniero industrial','Ingeniero industrial senior','Gerente de planta'],[38000,52000,69000,90000],false),
  J('Analista de datos',3,60,'inf',['Analista de datos junior','Analista de datos','Científico de datos','Jefe de datos'],[38000,52000,70000,92000],false),
  J('Administrador de redes',3,55,'inf',['Técnico de redes','Administrador de redes','Arquitecto de redes','Jefe de infraestructura'],[36000,48000,62000,80000],false),
  J('Fiscal',3,70,'der',['Fiscal auxiliar','Fiscal','Fiscal jefe','Fiscal general'],[38000,52000,70000,92000],true),
  J('Juez',3,80,'der',['Secretario judicial','Juez de paz','Juez','Juez de la corte suprema'],[37000,54000,76000,100000],true),
  J('Dentista',3,75,'med',['Dentista asociado','Dentista','Dentista especialista','Director de clínica dental'],[38000,55000,80000,105000],false),
  J('Cirujano',3,90,'med',['Cirujano residente','Cirujano','Cirujano senior','Jefe de cirugía'],[40000,70000,105000,140000],false),
  J('Fisioterapeuta',3,50,'enf',['Fisioterapeuta junior','Fisioterapeuta','Fisioterapeuta senior','Director de rehabilitación'],[33000,41000,51000,62000],false),
  J('Farmacéutico',3,60,'enf',['Farmacéutico asistente','Farmacéutico','Farmacéutico senior','Director de farmacia'],[36000,48000,60000,75000],false),
  J('Maestro de primaria',3,45,'edu',['Maestro suplente','Maestro de primaria','Maestro titular','Director de primaria'],[30000,37000,45000,56000],true),
  J('Orientador escolar',3,50,'edu',['Orientador junior','Orientador escolar','Orientador senior','Jefe de orientación'],[31000,38000,47000,58000],false),
  J('Analista financiero',3,60,'adm',['Analista financiero junior','Analista financiero','Analista financiero senior','Director financiero'],[38000,52000,72000,100000],false),
  J('Especialista de recursos humanos',3,50,'adm',['Asistente de RR.HH.','Especialista de RR.HH.','Gerente de RR.HH.','Director de RR.HH.'],[32000,41000,55000,76000],false),
  J('Consultor de negocios',3,65,'adm',['Consultor junior','Consultor','Consultor senior','Socio consultor'],[36000,52000,76000,110000],false),
  J('Contador',3,50,'con',['Auxiliar contable','Contador','Contador senior','Director contable'],[32000,41000,53000,68000],false),
  J('Auditor',3,60,'con',['Auditor junior','Auditor','Auditor senior','Socio auditor'],[35000,47000,63000,85000],false),
  J('Arquitecto',3,65,'arq',['Arquitecto junior','Arquitecto','Arquitecto senior','Socio de estudio'],[36000,49000,66000,90000],false),
  J('Diseñador de interiores',3,45,'arq',['Asistente de diseño','Diseñador de interiores','Diseñador senior','Director creativo de interiores'],[30000,38000,48000,62000],false),
  J('Psicólogo',3,55,'psi',['Psicólogo junior','Psicólogo','Psicólogo senior','Director de clínica'],[31000,40000,52000,68000],false),
  J('Psicólogo organizacional',3,60,'psi',['Asistente organizacional','Psicólogo organizacional','Consultor organizacional','Director de talento'],[33000,43000,58000,78000],false),
  J('Diseñador gráfico',3,40,'dis',['Diseñador junior','Diseñador gráfico','Diseñador senior','Director de arte'],[28000,35000,44000,58000],false),
  J('Periodista',3,50,'dis',['Reportero','Periodista','Periodista senior','Editor jefe'],[28000,36000,46000,62000],false),
  J('Publicista',3,50,'dis',['Asistente de publicidad','Publicista','Director de cuentas','Director de agencia'],[29000,38000,50000,70000],false),
  J('Biólogo',3,55,'cie',['Asistente de laboratorio','Biólogo','Biólogo senior','Director de investigación'],[30000,39000,50000,66000],false),
  J('Químico',3,60,'cie',['Químico junior','Químico','Químico senior','Director de laboratorio'],[33000,44000,58000,76000],false),
  J('Investigador científico',3,75,'cie',['Investigador junior','Investigador','Investigador senior','Director de instituto'],[34000,48000,66000,92000],false)
);

const CARRERAS=[
  {id:'ing',n:'Ingeniería',req:62,y:5,x:500},
  {id:'inf',n:'Informática',req:58,y:4,x:0},
  {id:'der',n:'Derecho',req:62,y:5,x:0},
  {id:'med',n:'Medicina',req:72,y:6,x:1000},
  {id:'enf',n:'Enfermería y salud',req:55,y:4,x:0},
  {id:'edu',n:'Educación',req:52,y:4,x:0},
  {id:'adm',n:'Administración',req:55,y:4,x:0},
  {id:'con',n:'Contabilidad',req:55,y:4,x:0},
  {id:'arq',n:'Arquitectura',req:62,y:5,x:500},
  {id:'psi',n:'Psicología',req:56,y:5,x:0},
  {id:'dis',n:'Diseño y comunicación',req:52,y:4,x:0},
  {id:'cie',n:'Ciencias',req:60,y:4,x:0}
];

const PUBLIC_JOBS=['Cajero','Vendedor','Mesero','Recepcionista','Modelo'];
JOBS.push({n:'Modelo',e:1,i:0,b:70,r:[['Modelo novel',18000],['Modelo de pasarela',26000],['Modelo profesional',38000],['Imagen de marca',55000]]});

const hasJob=n=>!!S.job&&JOBS[S.job.k].n===n;
const friendN=()=>S.people.filter(p=>p.alive&&p.role==='Amigo').length;
const ACH=[
  {id:'age80',n:'Larga vida',d:'Llega a los 80 años.',f:()=>S.age>=80,p:()=>[S.age,80]},
  {id:'age100',n:'Centenario',d:'Llega a los 100 años.',f:()=>S.age>=100,p:()=>[S.age,100]},
  {id:'firstjob',n:'Primer empleo',d:'Consigue tu primer trabajo.',f:()=>!!S.job||(S.jobYears||0)>0},
  {id:'top',n:'En la cima',d:'Llega al puesto más alto de una carrera.',f:()=>(S.topRank||0)>=3},
  {id:'judge',n:'Su señoría',d:'Llega a ser juez.',f:()=>hasJob('Juez')&&S.job.r>=2},
  {id:'surgeon',n:'Manos de oro',d:'Trabaja como cirujano.',f:()=>hasJob('Cirujano')},
  {id:'model',n:'Bajo los reflectores',d:'Trabaja como modelo.',f:()=>hasJob('Modelo')},
  {id:'degree',n:'Universitario',d:'Gradúate de una carrera.',f:()=>!!S.deg&&Object.keys(S.deg).length>=1},
  {id:'degree2',n:'Doble título',d:'Gradúate de dos carreras.',f:()=>!!S.deg&&Object.keys(S.deg).length>=2,p:()=>[S.deg?Object.keys(S.deg).length:0,2]},
  {id:'save100k',n:'Ahorrador',d:'Junta $100,000.',f:()=>S.money>=100000,p:()=>[Math.max(0,S.money),100000]},
  {id:'millionaire',n:'Millonario',d:'Junta $1,000,000.',f:()=>S.money>=1000000,p:()=>[Math.max(0,S.money),1000000]},
  {id:'married',n:'Hasta que la muerte...',d:'Cásate.',f:()=>S.people.some(p=>p.alive&&(p.role==='Esposo'||p.role==='Esposa'))},
  {id:'kids3',n:'Casa llena',d:'Ten tres hijos.',f:()=>kidCount()>=3,p:()=>[kidCount(),3]},
  {id:'kids5',n:'Familia numerosa',d:'Ten cinco hijos.',f:()=>kidCount()>=5,p:()=>[kidCount(),5]},
  {id:'friends5',n:'Alma social',d:'Ten cinco amigos a la vez.',f:()=>friendN()>=5,p:()=>[friendN(),5]},
  {id:'retire',n:'Merecido descanso',d:'Jubílate.',f:()=>!!S.retired},
  {id:'mind90',n:'Mente brillante',d:'Llega a 90 de Mente.',f:()=>S.stats.inteligencia>=90,p:()=>[S.stats.inteligencia,90]},
  {id:'beauty90',n:'Belleza legendaria',d:'Llega a 90 de Belleza.',f:()=>S.stats.belleza>=90,p:()=>[S.stats.belleza,90]},
  {id:'happy',n:'Pleno',d:'Llega a 95 de Felicidad.',f:()=>S.stats.felicidad>=95,p:()=>[S.stats.felicidad,95]},
  {id:'burnout',n:'Quemado',d:'Sufre agotamiento por exceso de trabajo.',f:()=>(S.burnouts||0)>=1},
  {id:'recovered',n:'Volver a la luz',d:'Sal de una depresión.',f:()=>!!S.recovered}
];

const CRIMES={
  steal:{n:'robo en una tienda',sev:1,loot:[50,400],catch:0.5},
  car:{n:'robo de un auto',sev:2,loot:[800,3000],catch:0.45},
  scam:{n:'estafa',sev:2,loot:[500,4000],catch:0.35},
  deal:{n:'tráfico de mercancía ilegal',sev:3,loot:[2000,9000],catch:0.4},
  bank:{n:'asalto a un banco',sev:4,loot:[15000,60000],catch:0.7}
};
const actN=k=>(S.acts&&S.acts[k])||0;

const ACTS=[
  {id:'gym',n:'Ir al gimnasio',c:20,min:10,run:()=>({fx:{salud:rnd(4,9),belleza:rnd(1,4),felicidad:2},msg:'Entrenaste en el gimnasio y te sientes con más energía.'})},
  {id:'study',n:'Estudiar por tu cuenta',c:0,min:6,show:()=>S.age<=18||S.repeat||S.uni||(S.edu===2&&S.age<=40),run:()=>{S.studyYr=true;return {fx:{inteligencia:rnd(3,7),felicidad:-1},msg:'Pasaste horas estudiando y aprendiste mucho.'}}},
  {id:'doctor',n:'Visitar al médico',c:100,min:0,run:()=>({fx:{salud:rnd(8,18)},msg:'El médico te hizo un chequeo completo.'})},
  {id:'meditate',n:'Meditar',c:0,min:8,run:()=>({fx:{felicidad:rnd(3,7),salud:rnd(1,3)},msg:'Meditaste y te sientes en calma.'})},
  {id:'therapy',n:'Ir a terapia',c:300,min:12,run:()=>{
    if(S.depr&&Math.random()<0.6){S.depr=false;S.recovered=true;return {fx:{felicidad:rnd(8,14)},msg:'La terapia te ayudó a salir de la depresión.'}}
    return {fx:{felicidad:rnd(5,10)},msg:'Fuiste a terapia y te sientes mejor.'};
  }},
  {id:'party',n:'Salir de fiesta',c:30,min:14,run:()=>({fx:{felicidad:rnd(6,12),salud:-rnd(1,4)},msg:'Te lo pasaste genial con tus amigos.'})},
  {id:'allow',n:'Pedir dinero a tus padres',c:0,min:6,max:17,run:()=>{const m=rnd(20,120);return {fx:{dinero:m,felicidad:2},msg:'Tus padres te dieron '+fmt(m)+'.'}}},
  {id:'volun',n:'Hacer voluntariado',c:0,min:14,run:()=>({fx:{felicidad:rnd(4,9),inteligencia:1},msg:'Ayudaste a tu comunidad y te sentiste útil.'})},
  {id:'lottery',n:'Comprar lotería',c:10,min:18,run:()=>Math.random()<0.0004?{fx:{dinero:20000,felicidad:15},msg:'¡Ganaste la lotería! Recibes $20,000.'}:{fx:{},msg:'No ganaste nada esta vez.'}},
  {id:'casino',n:'Ir al casino',c:100,min:18,run:()=>Math.random()<0.42?{fx:{dinero:200,felicidad:6},msg:'¡Ganaste $200 en el casino!'}:{fx:{felicidad:-4},msg:'Perdiste tu apuesta en el casino.'}},
  {id:'surgery',n:'Cirugía estética',c:2500,min:18,run:()=>{
    if(Math.random()<0.88)return {fx:{belleza:rnd(8,18),felicidad:4},msg:'La cirugía salió bien y te ves mejor.'};
    stamp('surgbad');
    return {fx:{belleza:-rnd(8,15),salud:-5,felicidad:-8},msg:'La cirugía salió mal.'};
  }},
  {id:'steal',n:'Robar en una tienda',c:0,min:14,show:()=>S.age<18||S.money<1000,run:()=>commitCrime('steal')},
  {id:'car',n:'Robar un auto',c:0,min:16,show:()=>actN('steal')>=1&&S.money<10000,run:()=>commitCrime('car')},
  {id:'scam',n:'Estafar a un desconocido',c:0,min:18,show:()=>(actN('steal')>=1||actN('car')>=1)&&S.money<10000,run:()=>commitCrime('scam')},
  {id:'deal',n:'Traficar mercancía ilegal',c:0,min:18,show:()=>(actN('car')>=1||actN('scam')>=1)&&S.money<20000,run:()=>commitCrime('deal')},
  {id:'bank',n:'Asaltar un banco',c:0,min:20,show:()=>actN('deal')>=1,run:()=>commitCrime('bank')},
  {id:'jstudy',n:'Estudiar en la biblioteca de la prisión',c:0,min:0,jail:true,run:()=>{S.jail.beh++;return {fx:{inteligencia:rnd(3,6),felicidad:1},msg:'Pasaste el año leyendo y estudiando en la biblioteca.'}}},
  {id:'jwork',n:'Trabajar en el taller de la prisión',c:0,min:0,jail:true,run:()=>{S.jail.beh++;return {fx:{dinero:rnd(100,400),salud:-1},msg:'Trabajaste en el taller y ganaste algo de dinero.'}}},
  {id:'jgym',n:'Hacer ejercicio en el patio',c:0,min:0,jail:true,run:()=>({fx:{salud:rnd(3,6),felicidad:1},msg:'Entrenaste en el patio y te sientes más fuerte.'})},
  {id:'jsupport',n:'Asistir al grupo de apoyo',c:0,min:0,jail:true,run:()=>{S.jail.beh++;return {fx:{felicidad:rnd(3,7)},msg:'Compartiste tu historia en el grupo de apoyo y te sentiste escuchado.'}}},
  {id:'jtrouble',n:'Meterte en problemas',c:0,min:0,jail:true,run:()=>{
    if(Math.random()<0.5){S.jail.left++;S.jail.beh-=2;return {fx:{salud:-6,felicidad:-3},msg:'Te metiste en una pelea y te añadieron un año a la condena.'}}
    return {fx:{felicidad:2},msg:'Armaste problemas, pero nadie te delató.'};
  }}
];

const EVENTS=[];
                               
