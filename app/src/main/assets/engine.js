(function initAtomicGrid(root){'use strict';
const VERSION=6,SIZE=10, START=240000, KEYS=['ore','material','certified','components','fuel','used','stored','tailings'];
const C={mine:{name:'Mina',icon:'⛏',cost:14000,days:2,color:'#bc935a',crew:2},plant:{name:'Tratamiento',icon:'▤',cost:18000,days:2,color:'#a2c9a2',crew:2},cert:{name:'Certificación',icon:'◇',cost:16000,days:2,color:'#d4b8ff',crew:1},factory:{name:'Fabricación virtual',icon:'▣',cost:24000,days:3,color:'#a1b6fa',crew:2},depot:{name:'Centro logístico',icon:'▧',cost:8000,days:1,color:'#c7b09c',crew:1},reactor:{name:'Central ficticia',icon:'ϟ',cost:52000,days:4,color:'#6de1c9',crew:3},waste:{name:'Custodia de materiales',icon:'◈',cost:14000,days:2,color:'#ffca85',crew:1},lab:{name:'Laboratorio',icon:'✦',cost:18000,days:2,color:'#b5acff',crew:1}};
Object.assign(C,{solar:{name:'Parque solar',icon:'☀',cost:19000,days:2,color:'#eec875',crew:1},wind:{name:'Parque eólico',icon:'✣',cost:26000,days:3,color:'#93c8e8',crew:1},battery:{name:'Almacén eléctrico',icon:'▰',cost:16000,days:2,color:'#9be2a9',crew:1},recycle:{name:'Reciclaje general',icon:'♻',cost:11000,days:2,color:'#bad39a',crew:1}});
Object.assign(C,{
 campus:{name:'Campus científico',icon:'◉',cost:29000,days:4,color:'#a8a0ed',crew:2,requires:'academic',desc:'Genera puntos de investigación general.'},
 weather:{name:'Estación meteorológica',icon:'⌁',cost:12500,days:2,color:'#8ec9e9',crew:1,requires:'climate',desc:'Investigación meteorológica ficticia.'},
 office:{name:'Oficina administrativa',icon:'▥',cost:15000,days:2,color:'#90b8cf',crew:1,requires:'digitalOffice',desc:'Servicios administrativos virtuales para la región.'},
 park:{name:'Parque ambiental',icon:'♧',cost:9000,days:2,color:'#8bd29b',crew:1,requires:'wellbeingInfrastructure',desc:'Mejora la moral del personal.'}
});
Object.assign(C,{
 terminal:{name:'Terminal intermodal',icon:'▧',cost:23000,days:3,color:'#c8ae83',crew:2,requires:'intermodal',desc:'Amplía el almacén en 200 u por nivel y permite expedir mercancías.'},
 clinic:{name:'Centro sanitario',icon:'✚',cost:18000,days:3,color:'#e6b7b7',crew:2,requires:'publicServices',desc:'Servicios de bienestar virtuales; +3 de moral por nivel cuando opera.'},
 housing:{name:'Residencias del personal',icon:'⌂',cost:16000,days:3,color:'#dcc5a2',crew:1,requires:'urbanPlanning',desc:'+1 de moral por nivel y servicios residenciales virtuales.'},
 computing:{name:'Centro de datos',icon:'▦',cost:32000,days:4,color:'#a0b7dc',crew:2,requires:'computingResearch',desc:'Genera puntos de investigación informática general.'},
 waterworks:{name:'Servicios de agua',icon:'≈',cost:19000,days:3,color:'#89c7cf',crew:1,requires:'waterServices',desc:'Ingresos por servicios municipales ficticios.'},
 workshop:{name:'Taller mecánico',icon:'⚙',cost:17000,days:2,color:'#bcad91',crew:1,requires:'serviceIndustry',desc:'Servicios de mantenimiento comercial; ingresos y puntos de investigación.'}
});
Object.assign(C,{
 port:{name:'Puerto comercial',icon:'⚓',cost:36000,days:4,color:'#8fb9ce',crew:2,requires:'maritimeTrade',desc:'Exportación marítima virtual. Requiere una parcela junto al agua.'},
 airport:{name:'Aeropuerto de carga',icon:'✈',cost:48000,days:5,color:'#b2c2d0',crew:3,requires:'airFreight',desc:'Exportaciones aéreas virtuales de pequeña capacidad.'},
 mall:{name:'Centro comercial',icon:'▤',cost:22000,days:3,color:'#d5b993',crew:2,requires:'retailServices',desc:'Ingresos por servicios comerciales y bienestar del personal.'},
 robotics:{name:'Laboratorio de robótica',icon:'⚙',cost:34000,days:4,color:'#abb4e5',crew:2,requires:'roboticsResearch',desc:'Investigación general de robótica e informática.'}
});
Object.assign(C,{
 academy:{name:'Academia técnica',icon:'▣',cost:24000,days:3,color:'#a6bba1',crew:2,requires:'technicalEducation',desc:'Investigación general y descuento en cursos del personal.'},
 telecom:{name:'Centro de telecomunicaciones',icon:'⌁',cost:27000,days:3,color:'#8aaec9',crew:1,requires:'digitalNetworks',desc:'Ingresos por servicios digitales e investigación general.'}
});
const EXPANSION18={"quarry":{"name":"Cantera de áridos","group":"industry","icon":"▧","cost":17500,"days":3,"crew":2,"color":"#bca183","requires":"civilMaterials","daily":{"expense":95,"income":170,"research":0,"morale":0},"desc":"Coste 95 €/día · 170 €/día de ingresos por nivel"},"assembly":{"name":"Planta de ensamblaje civil","group":"industry","icon":"▧","cost":31000,"days":4,"crew":2,"color":"#91a5b8","requires":"advancedManufacturing","daily":{"expense":170,"income":320,"research":1,"morale":0},"desc":"Coste 170 €/día · 320 €/día de ingresos por nivel · 1 pt/día por nivel"},"foundry":{"name":"Fundición artística","group":"industry","icon":"▧","cost":29000,"days":4,"crew":2,"color":"#b28b76","requires":"civilMaterials","daily":{"expense":160,"income":280,"research":1,"morale":0},"desc":"Coste 160 €/día · 280 €/día de ingresos por nivel · 1 pt/día por nivel"},"materials":{"name":"Centro de materiales civiles","group":"industry","icon":"▧","cost":28000,"days":3,"crew":2,"color":"#a4b9ae","requires":"advancedManufacturing","daily":{"expense":180,"income":250,"research":2,"morale":0},"desc":"Coste 180 €/día · 250 €/día de ingresos por nivel · 2 pt/día por nivel"},"solarField":{"name":"Campo fotovoltaico","group":"energy","icon":"ϟ","cost":36000,"days":4,"crew":2,"color":"#d4b16a","requires":"renewableExpansion","daily":{"expense":120,"income":0,"research":0,"morale":0},"desc":"Generación renovable virtual ampliada."},"windField":{"name":"Complejo eólico","group":"energy","icon":"ϟ","cost":46000,"days":5,"crew":2,"color":"#a6c5dc","requires":"renewableExpansion","daily":{"expense":155,"income":0,"research":0,"morale":0},"desc":"Generación renovable virtual ampliada."},"substation":{"name":"Subestación virtual","group":"energy","icon":"ϟ","cost":23000,"days":3,"crew":1,"color":"#a3b5ac","requires":"gridServices","daily":{"expense":85,"income":130,"research":0,"morale":0},"desc":"Coste 85 €/día · 130 €/día de ingresos por nivel"},"energyControl":{"name":"Centro de servicios energéticos","group":"energy","icon":"ϟ","cost":27500,"days":3,"crew":2,"color":"#84bbc7","requires":"gridServices","daily":{"expense":150,"income":210,"research":2,"morale":0},"desc":"Coste 150 €/día · 210 €/día de ingresos por nivel · 2 pt/día por nivel"},"warehouse":{"name":"Almacén de mercancías","group":"logistics","icon":"▤","cost":18000,"days":2,"crew":1,"color":"#c0ab8e","requires":"regionalDistribution","daily":{"expense":55,"income":0,"research":0,"morale":0},"desc":"Almacenamiento +200 u por nivel y expediciones generales. Coste 55 €/día"},"railYard":{"name":"Terminal ferroviaria","group":"logistics","icon":"▤","cost":34500,"days":4,"crew":2,"color":"#a7a5bf","requires":"regionalDistribution","daily":{"expense":100,"income":170,"research":0,"morale":0},"desc":"Almacenamiento +200 u por nivel y expediciones generales. Coste 100 €/día · 170 €/día de ingresos por nivel"},"truckHub":{"name":"Estación de camiones","group":"logistics","icon":"▤","cost":21000,"days":3,"crew":1,"color":"#d2b185","requires":"regionalDistribution","daily":{"expense":75,"income":125,"research":0,"morale":0},"desc":"Almacenamiento +200 u por nivel y expediciones generales. Coste 75 €/día · 125 €/día de ingresos por nivel"},"customs":{"name":"Aduana comercial ficticia","group":"logistics","icon":"▤","cost":22500,"days":3,"crew":1,"color":"#94b4c9","requires":"tradeServices","daily":{"expense":110,"income":190,"research":0,"morale":0},"desc":"Coste 110 €/día · 190 €/día de ingresos por nivel"},"heliport":{"name":"Helipuerto de servicios","group":"logistics","icon":"▤","cost":26000,"days":3,"crew":2,"color":"#b5bbc1","requires":"tradeServices","daily":{"expense":135,"income":220,"research":0,"morale":0},"desc":"Coste 135 €/día · 220 €/día de ingresos por nivel"},"innovation":{"name":"Centro de innovación","group":"science","icon":"✦","cost":37000,"days":4,"crew":2,"color":"#a7b0df","requires":"innovationNetwork","daily":{"expense":280,"income":0,"research":5,"morale":0},"desc":"Coste 280 €/día · 5 pt/día por nivel"},"electronics":{"name":"Laboratorio de electrónica","group":"science","icon":"✦","cost":29500,"days":3,"crew":2,"color":"#93b7b2","requires":"innovationNetwork","daily":{"expense":210,"income":0,"research":4,"morale":0},"desc":"Coste 210 €/día · 4 pt/día por nivel"},"headquarters":{"name":"Sede corporativa","group":"science","icon":"✦","cost":38000,"days":4,"crew":2,"color":"#a4b9cf","requires":"corporateServices","daily":{"expense":170,"income":340,"research":1,"morale":0},"desc":"Coste 170 €/día · 340 €/día de ingresos por nivel · 1 pt/día por nivel"},"library":{"name":"Biblioteca técnica","group":"science","icon":"✦","cost":19500,"days":2,"crew":1,"color":"#bfb0c6","requires":"communityCulture","daily":{"expense":95,"income":0,"research":3,"morale":1},"desc":"Coste 95 €/día · 3 pt/día por nivel · 1 de moral por nivel"},"hospital":{"name":"Hospital regional ficticio","group":"urban","icon":"⌂","cost":42000,"days":5,"crew":3,"color":"#d7c6c2","requires":"regionalHealth","daily":{"expense":280,"income":0,"research":0,"morale":5},"desc":"Coste 280 €/día · 5 de moral por nivel"},"apartments":{"name":"Bloque de apartamentos","group":"urban","icon":"⌂","cost":28500,"days":4,"crew":2,"color":"#d4bea0","requires":"denseHousing","daily":{"expense":150,"income":280,"research":0,"morale":2},"desc":"Coste 150 €/día · 280 €/día de ingresos por nivel · 2 de moral por nivel"},"marketHall":{"name":"Mercado municipal","group":"urban","icon":"⌂","cost":19000,"days":2,"crew":1,"color":"#d0ac83","requires":"communityCulture","daily":{"expense":90,"income":175,"research":0,"morale":1},"desc":"Coste 90 €/día · 175 €/día de ingresos por nivel · 1 de moral por nivel"},"civic":{"name":"Centro cívico","group":"urban","icon":"⌂","cost":24000,"days":3,"crew":2,"color":"#b5bcc1","requires":"corporateServices","daily":{"expense":130,"income":200,"research":1,"morale":2},"desc":"Coste 130 €/día · 200 €/día de ingresos por nivel · 1 pt/día por nivel · 2 de moral por nivel"},"sports":{"name":"Complejo deportivo","group":"urban","icon":"⌂","cost":22500,"days":3,"crew":1,"color":"#9ebd9b","requires":"denseHousing","daily":{"expense":110,"income":165,"research":0,"morale":2},"desc":"Coste 110 €/día · 165 €/día de ingresos por nivel · 2 de moral por nivel"}};
Object.assign(C,EXPANSION18);
const TECH={automation:{name:'Automatización',cost:12,cash:6500,desc:'Aumenta la capacidad de las plantas de juego.'},durability:{name:'Mantenimiento predictivo',cost:16,cash:8500,desc:'Reduce el desgaste de los activos.'},market:{name:'Gestión comercial',cost:20,cash:10000,desc:'Mejora el valor comercial de las ventas.'}};
Object.assign(TECH,{renewables:{name:'Energías renovables',cost:14,cash:7500,desc:'Mejora un 15% la producción solar y eólica de juego.'},training:{name:'Formación técnica',cost:10,cash:5000,desc:'Reduce el desgaste de los equipos.'},storage:{name:'Almacenamiento avanzado',cost:18,cash:9000,desc:'Aumenta la capacidad de cada almacén eléctrico a 240 MWh.'}});
Object.assign(TECH,{
 dataAnalysis:{name:'Análisis de datos',cost:12,cash:4500,branch:'Ciencia',requires:[],desc:'+1 punto diario por laboratorio activo.'},
 academic:{name:'Cooperación universitaria',cost:24,cash:11000,branch:'Ciencia',requires:['dataAnalysis'],desc:'Desbloquea el campus científico.'},
 climate:{name:'Observación climática',cost:16,cash:6500,branch:'Energías limpias',requires:['renewables'],desc:'Desbloquea la estación meteorológica.'},
 cleanMaintenance:{name:'Materiales renovables duraderos',cost:22,cash:9500,branch:'Energías limpias',requires:['climate','durability'],desc:'Reduce un 25% el desgaste de parques solares y eólicos.'},
 logisticsPlan:{name:'Planificación de mercancías',cost:14,cash:5500,branch:'Logística',requires:['market'],desc:'Reduce un 20% el coste de expediciones ordinarias.'},
 digitalOffice:{name:'Administración digital',cost:18,cash:7000,branch:'Empresa',requires:['dataAnalysis'],desc:'Desbloquea oficinas de servicios regionales.'},
 greenDesign:{name:'Diseño ambiental',cost:12,cash:5500,branch:'Medio ambiente',requires:[],desc:'Reduce la restauración de suelo a 14 €/unidad.'},
 wellbeingInfrastructure:{name:'Infraestructura social',cost:16,cash:6500,branch:'Medio ambiente',requires:['greenDesign','training'],desc:'Desbloquea parques ambientales que aumentan la moral.'}
});
Object.assign(TECH,{
 intermodal:{name:'Transporte intermodal',cost:25,cash:11000,branch:'Logística',requires:['logisticsPlan'],desc:'Desbloquea terminales intermodales.'},
 urbanPlanning:{name:'Urbanismo sostenible',cost:20,cash:8500,branch:'Urbanismo',requires:['wellbeingInfrastructure'],desc:'Desbloquea residencias para el personal.'},
 publicServices:{name:'Servicios comunitarios',cost:24,cash:10000,branch:'Urbanismo',requires:['urbanPlanning'],desc:'Desbloquea centros sanitarios ficticios.'},
 computingResearch:{name:'Computación científica',cost:28,cash:12000,branch:'Ciencia',requires:['academic','digitalOffice'],desc:'Desbloquea centros de datos.'},
 waterServices:{name:'Gestión municipal del agua',cost:18,cash:7500,branch:'Medio ambiente',requires:['greenDesign'],desc:'Desbloquea servicios municipales de agua.'},
 serviceIndustry:{name:'Servicios mecánicos',cost:20,cash:8500,branch:'Empresa',requires:['durability','training'],desc:'Desbloquea talleres mecánicos comerciales.'},
 efficientServices:{name:'Digitalización de servicios',cost:30,cash:14000,branch:'Empresa',requires:['computingResearch','serviceIndustry'],desc:'Reduce un 15% los costes diarios de oficina, residencias, agua y taller.'},
 communityPlanning:{name:'Red comunitaria',cost:26,cash:11500,branch:'Urbanismo',requires:['publicServices','waterServices'],desc:'Los centros sanitarios y parques aportan 1 punto adicional de moral diario.'}
});
Object.assign(TECH,{
 maritimeTrade:{name:'Comercio marítimo',cost:26,cash:12000,branch:'Logística',requires:['intermodal'],desc:'Desbloquea puertos comerciales y expediciones marítimas.'},
 airFreight:{name:'Logística aérea',cost:32,cash:15000,branch:'Logística',requires:['intermodal','digitalOffice'],desc:'Desbloquea aeropuertos de carga y transporte aéreo.'},
 retailServices:{name:'Economía de servicios',cost:22,cash:9000,branch:'Empresa',requires:['urbanPlanning','digitalOffice'],desc:'Desbloquea centros comerciales.'},
 roboticsResearch:{name:'Robótica general',cost:30,cash:13000,branch:'Ciencia',requires:['computingResearch','serviceIndustry'],desc:'Desbloquea laboratorios de robótica.'},
 freightDigital:{name:'Gestión digital de flotas',cost:30,cash:14000,branch:'Logística',requires:['maritimeTrade','airFreight'],desc:'Reduce un 10% las tasas de exportación marítima y aérea.'},
 serviceDesign:{name:'Diseño de servicios urbanos',cost:24,cash:10500,branch:'Urbanismo',requires:['retailServices','communityPlanning'],desc:'Reduce un 10% el coste diario de centros comerciales.'}
});
Object.assign(TECH,{
 technicalEducation:{name:'Formación técnica avanzada',cost:22,cash:9500,branch:'Ciencia',requires:['academic','training'],desc:'Desbloquea la academia técnica.'},
 digitalNetworks:{name:'Redes digitales',cost:26,cash:11000,branch:'Ciencia',requires:['computingResearch'],desc:'Desbloquea el centro de telecomunicaciones.'},
 predictiveService:{name:'Gestión predictiva de activos',cost:28,cash:12500,branch:'Empresa',requires:['serviceIndustry','dataAnalysis'],desc:'Reduce un 15% el coste general de reparaciones.'},
 digitalLearning:{name:'Aprendizaje digital',cost:30,cash:14000,branch:'Ciencia',requires:['technicalEducation','digitalNetworks'],desc:'Los cursos virtuales requieren dos días en lugar de tres.'}
});
function repairCost(s,b){return Math.ceil((100-b.condition)*45*(s.tech.includes('predictiveService')?.85:1))}
function maintenanceQuote(s,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>30||new Set(ids).size!==ids.length||!ids.every(id=>boundedInt(id)&&id>0))return null;
 let byId=new Map(s.buildings.map(b=>[b.id,b])),buildings=ids.map(id=>byId.get(id));
 if(buildings.some(b=>!b||!ready(b)||b.condition>=100))return null;
 let total=buildings.reduce((n,b)=>n+repairCost(s,b),0);
 return {total,count:buildings.length};
}
function repairBatch(s,ids){
 let quote=maintenanceQuote(s,ids);
 if(!quote)return 'Lote de mantenimiento inválido';
 if(s.cash<quote.total)return 'Capital insuficiente para el lote completo';
 let byId=new Map(s.buildings.map(b=>[b.id,b]));
 for(let id of ids){let b=byId.get(id),cost=repairCost(s,b);if(!debit(s,cost))throw Error('Presupuesto de mantenimiento inconsistente');insuredRepair(s,b,cost);b.condition=100}
 log(s,'Mantenimiento de '+quote.count+' instalaciones');
 return null;
}
function courseCost(s){return s.buildings.some(b=>b.kind==='academy'&&active(b))?1800:2500}
function assetStatus(b){return b.closed?'closed':b.remaining?'construction':b.condition<20?'critical':!b.enabled?'paused':b.condition<35?'repair':'active'}
function coastal(s,i){let n=s.world.size;if(!isint(i)||!s.tiles[i]||s.tiles[i].terrain==='water')return false;return [i-n,i+n,i-1,i+1].some(j=>adjacent(i,j,n)&&s.tiles[j]?.terrain==='water')}
function serviceCost(s,cost){return Math.ceil(cost*(s.tech.includes('efficientServices')?.85:1))}
function logisticsKind(kind){return ['depot','terminal','warehouse','railYard','truckHub'].includes(kind)}
Object.assign(TECH,{"civilMaterials":{"name":"Materiales de construcción civiles","requires":["serviceIndustry"],"branch":"Industria","cost":20,"cash":8500,"desc":"Desbloquea Cantera de áridos, Fundición artística"},"advancedManufacturing":{"name":"Manufactura civil avanzada","requires":["civilMaterials","roboticsResearch"],"branch":"Industria","cost":28,"cash":12000,"desc":"Desbloquea Planta de ensamblaje civil, Centro de materiales civiles"},"renewableExpansion":{"name":"Parques renovables ampliados","requires":["cleanMaintenance"],"branch":"Energías limpias","cost":26,"cash":11000,"desc":"Desbloquea Campo fotovoltaico, Complejo eólico"},"gridServices":{"name":"Servicios de red energética","requires":["renewableExpansion","digitalOffice"],"branch":"Energías limpias","cost":24,"cash":10500,"desc":"Desbloquea Subestación virtual, Centro de servicios energéticos"},"regionalDistribution":{"name":"Distribución regional","requires":["intermodal"],"branch":"Logística","cost":24,"cash":10000,"desc":"Desbloquea Almacén de mercancías, Terminal ferroviaria, Estación de camiones"},"tradeServices":{"name":"Servicios de comercio exterior","requires":["regionalDistribution","freightDigital"],"branch":"Logística","cost":28,"cash":12500,"desc":"Desbloquea Aduana comercial ficticia, Helipuerto de servicios"},"innovationNetwork":{"name":"Red de innovación civil","requires":["roboticsResearch","digitalNetworks"],"branch":"Ciencia","cost":30,"cash":13000,"desc":"Desbloquea Centro de innovación, Laboratorio de electrónica"},"corporateServices":{"name":"Servicios corporativos","requires":["efficientServices"],"branch":"Empresa","cost":22,"cash":9500,"desc":"Desbloquea Sede corporativa, Centro cívico"},"communityCulture":{"name":"Equipamientos culturales","requires":["communityPlanning"],"branch":"Urbanismo","cost":18,"cash":8000,"desc":"Desbloquea Biblioteca técnica, Mercado municipal"},"denseHousing":{"name":"Distritos residenciales","requires":["urbanPlanning","communityCulture"],"branch":"Urbanismo","cost":24,"cash":10000,"desc":"Desbloquea Bloque de apartamentos, Complejo deportivo"},"regionalHealth":{"name":"Servicios regionales de salud","requires":["publicServices","denseHousing"],"branch":"Urbanismo","cost":30,"cash":13000,"desc":"Desbloquea Hospital regional ficticio"}});
Object.assign(TECH,{
 mobilityPlanning:{name:'Movilidad regional',requires:['urbanPlanning','logisticsPlan'],branch:'Urbanismo',cost:24,cash:10000,desc:'Desbloquea autobuses interurbanos.'},
 passengerRail:{name:'Ferrocarril de pasajeros',requires:['mobilityPlanning','regionalDistribution'],branch:'Logística',cost:30,cash:14000,desc:'Desbloquea servicios ferroviarios de pasajeros.'},
 smartTransit:{name:'Movilidad inteligente',requires:['passengerRail','digitalNetworks'],branch:'Logística',cost:32,cash:15000,desc:'Reduce un 15% los costes operativos del transporte público.'}
});
Object.assign(TECH,{
 stationArchitecture:{name:'Arquitectura de recintos energéticos',requires:['civilMaterials'],branch:'Centrales ficticias',cost:22,cash:8500,desc:'Desbloquea estilos exteriores decorativos de centrales ficticias.'},
 stationTransparency:{name:'Transparencia institucional',requires:['digitalOffice'],branch:'Centrales ficticias',cost:18,cash:7500,desc:'Desbloquea memoria pública y diálogo comunitario.'},
 stationGovernance:{name:'Gobernanza de instalaciones',requires:['stationTransparency'],branch:'Centrales ficticias',cost:24,cash:10000,desc:'Desbloquea revisión contable y archivo histórico.'},
 stationOutreach:{name:'Divulgación energética',requires:['stationGovernance','academic'],branch:'Centrales ficticias',cost:28,cash:12000,desc:'Desbloquea una exposición educativa no técnica.'}
});
function techReady(s,key){return Object.hasOwn(TECH,key)&&(TECH[key].requires||[]).every(k=>s.tech.includes(k))}
function restorationRate(s){return s.tech.includes('greenDesign')?14:18}
function shipmentFee(s,n){return Math.ceil((150+n*5)*(s.tech.includes('logisticsPlan')?.8:1))}
const NETWORK={road:{name:'Carretera',cost:900,capacity:40},rail:{name:'Ferrocarril',cost:2200,capacity:100},grid:{name:'Línea eléctrica',cost:1400,capacity:80}};
const MISSIONS={firstMine:{name:'Primer mineral',reward:2500,done:s=>s.extracted>=10},firstEnergy:{name:'Energía para la región',reward:5000,done:s=>s.totalSold>=100},logistics:{name:'Red comercial',reward:4500,done:s=>s.routeDeliveries>=1},regional:{name:'Conectar una ciudad',reward:6000,done:s=>s.regionalSold>=100},research:{name:'Innovación',reward:3500,done:s=>s.tech.length>=1},contracts:{name:'Socio de confianza',reward:5000,done:s=>s.contractsDone>=2},custody:{name:'Responsabilidad industrial',reward:4000,done:s=>s.inventory.stored>=5}};
Object.assign(MISSIONS,{cleanPower:{name:'Diversificación energética',reward:4000,done:s=>s.expansion.renewable>=150},battery:{name:'Reserva estratégica',reward:3000,done:s=>s.expansion.discharged>=40},recycle:{name:'Economía circular',reward:2500,done:s=>s.expansion.recycled>=20},upgrade:{name:'Industria moderna',reward:3500,done:s=>Object.values(s.expansion.levels).some(n=>n>=2)}});
Object.assign(MISSIONS,{
 scienceCampus:{name:'Distrito del conocimiento',reward:6500,done:s=>s.buildings.some(b=>b.kind==='campus'&&ready(b))},
 climateNetwork:{name:'Observatorio regional',reward:3000,done:s=>s.buildings.some(b=>b.kind==='weather'&&ready(b))},
 greenRegion:{name:'Región habitable',reward:4000,done:s=>s.buildings.some(b=>b.kind==='park'&&ready(b))&&s.management.morale>=85},
 advancedScience:{name:'Investigación avanzada',reward:7000,done:s=>s.tech.length>=10}
});
Object.assign(MISSIONS,{
 intermodalHub:{name:'Centro de distribución',reward:6000,done:s=>s.buildings.some(b=>b.kind==='terminal'&&ready(b))&&s.routeDeliveries>=1},
 community:{name:'Comunidad industrial',reward:5000,done:s=>['housing','clinic','waterworks'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))},
 digitalCampus:{name:'Distrito digital',reward:7000,done:s=>s.buildings.some(b=>b.kind==='computing'&&ready(b))&&s.tech.includes('efficientServices')},
 services:{name:'Economía diversificada',reward:4500,done:s=>['office','workshop','waterworks'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))}
});
Object.assign(MISSIONS,{
 maritimeHub:{name:'Puerta al océano',reward:6500,done:s=>s.buildings.some(b=>b.kind==='port'&&ready(b))},
 airHub:{name:'Conexiones aéreas',reward:7500,done:s=>s.buildings.some(b=>b.kind==='airport'&&ready(b))},
 innovationDistrict:{name:'Distrito de innovación',reward:7500,done:s=>s.buildings.some(b=>b.kind==='robotics'&&ready(b))&&s.tech.includes('roboticsResearch')},
 urbanTrade:{name:'Comercio urbano',reward:4500,done:s=>s.buildings.some(b=>b.kind==='mall'&&ready(b))}
});
Object.assign(MISSIONS,{
 educationHub:{name:'Capital humano',reward:5500,done:s=>s.buildings.some(b=>b.kind==='academy'&&ready(b))&&s.management.skill>=1},
 connectedRegion:{name:'Región conectada',reward:6500,done:s=>s.buildings.some(b=>b.kind==='telecom'&&ready(b))&&s.tech.includes('digitalLearning')}
});
Object.assign(MISSIONS,{
 civilDistrict:{name:'Industria civil diversificada',reward:6500,done:s=>['quarry','assembly','materials'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))},
 cleanDistrict:{name:'Distrito renovable',reward:7500,done:s=>['solarField','windField'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))},
 regionalLogistics:{name:'Corredor regional',reward:6500,done:s=>['warehouse','railYard','truckHub'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))},
 researchDistrict:{name:'Ciudad de la ciencia',reward:7500,done:s=>['innovation','electronics','library'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))},
 regionalCommunity:{name:'Servicios para todos',reward:7000,done:s=>['hospital','apartments','sports','civic'].every(k=>s.buildings.some(b=>b.kind===k&&ready(b)))}
});
Object.assign(MISSIONS,{
 firstPassengers:{name:'Primeros viajeros',reward:4000,done:s=>(s.world.transit?.passengers||0)>=100},
 regionalMobility:{name:'Región en movimiento',reward:6500,done:s=>(s.world.transit?.lines.filter(x=>x.last.status==='operating').length||0)>=2},
 mobilityNetwork:{name:'Movilidad sostenible',reward:9000,done:s=>(s.world.transit?.passengers||0)>=1000&&s.tech.includes('smartTransit')}
});
Object.assign(MISSIONS,{
 stationPublicRecord:{name:'Memoria pública',reward:2500,done:s=>stationCount(s,'report')>=1},
 stationCommunity:{name:'Compromiso comunitario',reward:4000,done:s=>stationCount(s,'dialogue')>=2},
 stationArchive:{name:'Historia de la energía',reward:4500,done:s=>stationCount(s,'archive')>=1&&stationCount(s,'exhibit')>=1},
 stationPortfolio:{name:'Cultura institucional',reward:6000,done:s=>(s.world.stationRecords||[]).some(r=>r.done.length===5)}
});
const GOODS={ore:'Mineral',material:'Material tratado',certified:'Lotes certificados',components:'Componentes virtuales',fuel:'Créditos de combustible',used:'Material usado',stored:'Custodia',tailings:'Subproductos'};
const MAX_DAY=10000000, MAX_COUNT=1000000000, MAX_MONEY=1000000000000, MAX_SHIPMENTS=2048, MAX_BUILDINGS=20000, MAX_SAVE=8*1024*1024;
const isint=(x)=>Number.isSafeInteger(x)&&x>=0;
const boundedInt=(x,max=MAX_COUNT)=>isint(x)&&x<=max;
const boundedMoney=x=>Number.isFinite(x)&&Math.abs(x)<=MAX_MONEY;
const money=n=>{let cents=Math.round(n*100);if(!Number.isSafeInteger(cents))throw Error('Importe fuera de rango');return cents/100;};
function plain(x){return x!==null&&typeof x==='object'&&!Array.isArray(x);}
function parseSave(raw){
 if(typeof raw!=='string'||raw.length>MAX_SAVE)throw Error('Partida demasiado grande o inválida');
 let depth=0,quoted=false,escaped=false;
 for(let i=0;i<raw.length;i++){
  const c=raw[i];if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;else if(c==='{'||c==='['){if(++depth>32)throw Error('Partida demasiado profunda');}else if(c==='}'||c===']'){if(--depth<0)throw Error('Partida inválida');}
 }
 if(quoted||depth!==0)throw Error('Partida inválida');
 return JSON.parse(raw,(key,value)=>{if(['__proto__','constructor','prototype'].includes(key))throw Error('Clave no permitida');return value;});
}
function shapeLimits(s){
 return plain(s)&&Array.isArray(s.tiles)&&s.tiles.length<=10000&&Array.isArray(s.buildings)&&s.buildings.length<=MAX_BUILDINGS&&Array.isArray(s.shipments)&&s.shipments.length<=MAX_SHIPMENTS&&Array.isArray(s.events)&&s.events.length<=120&&Array.isArray(s.history)&&s.history.length<=90&&(!s.network||(Array.isArray(s.network)&&s.network.length<=60000))&&(!s.tech||(Array.isArray(s.tech)&&s.tech.length<=Object.keys(TECH).length));
} const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function rand(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}function log(s,msg,type='info'){s.events.unshift({day:s.day,msg,type});s.events=s.events.slice(0,120)}
function create(seed=42,mode='normal'){if(!isint(seed)||seed>4294967295||!['normal','sandbox','challenge'].includes(mode))throw Error('Configuración inválida');let start=mode==='sandbox'?600000:mode==='challenge'?170000:START;let s={version:VERSION,seed,rng:seed,mode,day:0,start,cash:start,revenue:0,expense:0,debt:0,loanIn:0,loanOut:0,tiles:[],buildings:[],nextId:1,inventory:Object.fromEntries(KEYS.map(k=>[k,0])),ledger:Object.fromEntries(KEYS.map(k=>[k,0])),shipments:[],staff:12,research:0,tech:[],reputation:80,weather:'Despejado',market:{price:78,demand:140,material:230},contract:null,contractsDone:0,totalEnergy:0,totalSold:0,extracted:0,last:{generated:0,sold:0,net:0,curtailed:0},history:[],events:[],auto:false};for(let i=0;i<SIZE*SIZE;i++){let r=rand(s),terrain=r<.12?'water':r<.37?'hill':'land',reserve=terrain==='water'?0:Math.floor(rand(s)*260);s.tiles.push({terrain,reserve,initial:reserve})}for(let i of [22,23,24,32,33,34,42,43,44,52,53,54])s.tiles[i]={terrain:'land',reserve:0,initial:0};s.tiles[22]={terrain:'hill',reserve:360,initial:360};initExpansion(s);initV4(s);initV5(s);initV6(s);log(s,'Empresa fundada. Construye una mina en la parcela 23.');return s}
function initExpansion(s){s.network=[];s.cities=[];const candidates=[9,90,99,0,89,80,19,10,...s.tiles.map((_,i)=>i)];for(const tile of candidates){if(s.cities.length===3)break;if(s.tiles[tile]?.terrain!=='water'&&!s.buildings.some(b=>b.tile===tile&&!b.closed)&&!s.cities.some(c=>c.tile===tile)){let i=s.cities.length;s.cities.push({id:i+1,tile,name:['Puerto Alba','Valle Norte','Ciudad Atlas'][i],demand:55+25*i,sold:0})}}s.regionalSold=0;s.routeDeliveries=0;s.claimed=[];s.competitors=[{name:'Helio Energy',share:32},{name:'Terra Industrial',share:24}];s.last.regional=0;}
function initV4(s){s.expansion={charge:{},levels:{},renewable:0,charged:0,discharged:0,loss:0,recycled:0,last:{renewable:0,charged:0,discharged:0,loss:0},rivals:[{name:'Helio Energy',cash:150000,capacity:65,sold:0,revenue:0,expense:0},{name:'Terra Industrial',cash:120000,capacity:50,sold:0,revenue:0,expense:0}]};}
// V5: management only; no specialized nuclear process parameters.
function initV5(s){s.management={skill:0,training:0,courses:0,policy:'standard',morale:75,restored:{},restoration:0,history:[],orders:[],completed:0,nextOrder:1};}
const POLICY={standard:{name:'Estándar',cost:0},wellbeing:{name:'Bienestar',cost:15},economy:{name:'Ahorro',cost:-10}};
function landImpact(s){return Object.fromEntries(s.tiles.map((t,i)=>[i,Math.max(0,t.initial-t.reserve-(s.management.restored[i]||0))]));}
function impact(s){return s.extracted-s.management.restoration;}
function forecast(s){let h=s.history.slice(-14);if(!h.length)return {average:0,days:null,projected:s.cash,observations:0};let average=money(h.reduce((n,x)=>n+x.net,0)/h.length);return {average,days:average<0?Math.floor(s.cash/-average):null,projected:money(s.cash+average*30),observations:h.length};}
function managementTick(s,revenue,expense,paid){let m=s.management;if(m.training>0&&--m.training===0){m.skill++;m.courses++;log(s,'Curso general de gestión completado','success')}m.morale=clamp(m.morale+(!paid&&s.staff>0?-4:m.policy==='wellbeing'?2:m.policy==='economy'?-2:0)-(crewUsed(s)>s.staff?2:0),0,100);for(let o of m.orders.filter(o=>o.due<=s.day)){let b=get(s,o.building);if(b&&ready(b)&&!b.closed){let cost=repairCost(s,b);if(debit(s,cost)){b.condition=100;m.completed++;log(s,'Orden de mantenimiento completada #'+o.id,'success')}else log(s,'Orden sin fondos #'+o.id,'warning')} }m.orders=m.orders.filter(o=>o.due>s.day);m.history.push({day:s.day,income:money(s.revenue-revenue),expense:money(s.expense-expense),cash:s.cash,morale:m.morale,impact:impact(s)});m.history=m.history.slice(-90);}
function mechanics(m,v){if(![m,v].every(Number.isFinite)||m<0||v<0)throw Error('Valores inválidos');let energy=.5*m*v*v,momentum=m*v;if(!Number.isFinite(energy)||!Number.isFinite(momentum))throw Error('Resultado fuera de rango');return {energy,momentum};}
function statistics(xs){if(!Array.isArray(xs)||xs.length<1||xs.length>1000||!xs.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e100))throw Error('Introduce entre 1 y 1000 valores finitos');let mean=xs.reduce((a,b)=>a+b,0)/xs.length,sd=Math.sqrt(xs.reduce((a,b)=>a+(b-mean)**2,0)/xs.length),sorted=[...xs].sort((a,b)=>a-b),mid=Math.floor(xs.length/2);return {mean,sd,median:xs.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2,min:sorted[0],max:sorted.at(-1)};}
function level(s,b){return s.expansion.levels[b.id]||1}
function batteryLimit(s,b){return (s.tech.includes('storage')?240:160)*level(s,b)}
function batteryStock(s){return money(Object.values(s.expansion.charge).reduce((a,b)=>a+b,0))}
function batteryCapacity(s){return s.buildings.filter(b=>b.kind==='battery'&&ready(b)).reduce((n,b)=>n+batteryLimit(s,b),0)}
function rivalTick(s){for(let [i,r] of s.expansion.rivals.entries()){let cost=180+r.capacity*3;if(r.cash<cost){r.sold=0;continue}r.sold=money(Math.min(r.capacity,s.market.demand*(.18+i*.06)));let revenue=money(r.sold*s.market.price*.75);r.cash=money(r.cash+revenue-cost);r.revenue=money(r.revenue+revenue);r.expense=money(r.expense+cost);if(s.day%15===0&&r.cash>=22000&&r.capacity<160){r.capacity=Math.min(160,r.capacity+10);r.cash-=12000;r.expense+=12000;log(s,r.name+' amplía su capacidad comercial')}}}
function adjacent(a,b,size=SIZE){return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<size*size&&b<size*size&&Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1}
function edgeKey(a,b,kind){return kind+':'+Math.min(a,b)+':'+Math.max(a,b)}
function path(s,a,b,kind,available){if(!isint(a)||!isint(b)||a>=s.tiles.length||b>=s.tiles.length||!Object.hasOwn(NETWORK,kind))return null;if(a===b)return [a];let graph=new Map();for(let e of s.network){if(e.kind!==kind||(available&&!(available.get(edgeKey(e.a,e.b,e.kind))>0)))continue;for(let [u,v] of [[e.a,e.b],[e.b,e.a]]){if(!graph.has(u))graph.set(u,[]);graph.get(u).push(v)}}let q=[a],prev=new Map([[a,null]]);for(let i=0;i<q.length;i++){for(let v of (graph.get(q[i])||[]).sort((a,b)=>a-b)){if(prev.has(v))continue;prev.set(v,q[i]);if(v===b){let route=[v];while(prev.get(v)!==null){v=prev.get(v);route.push(v)}return route.reverse()}q.push(v)}}return null}
function edgeCapacity(s,kind){return new Map(s.network.filter(e=>e.kind===kind).map(e=>[edgeKey(e.a,e.b,kind),NETWORK[kind].capacity]))}
function routeCapacity(route,kind,available){let limit=Infinity;for(let i=1;i<route.length;i++)limit=Math.min(limit,available.get(edgeKey(route[i-1],route[i],kind))||0);return limit}
function useRoute(route,kind,available,n){for(let i=1;i<route.length;i++){let k=edgeKey(route[i-1],route[i],kind);available.set(k,available.get(k)-n)}}
function freightQuote(s,depot,city,kind){
 if(!['road','rail'].includes(kind))return null;
 let d=get(s,depot),c=s.cities.find(c=>c.id===city);
 if(!d||!c||!logisticsKind(d.kind)||!active(d))return null;
 let route=path(s,d.tile,c.tile,kind);if(!route||route.length<2)return null;
 let distance=route.length-1;return {depot:d.id,city:c.id,kind,distance,days:Math.max(1,Math.ceil(distance/(kind==='rail'?6:3))),capacity:NETWORK[kind].capacity};
}
function freightOptions(s){
 let depots=s.buildings.filter(b=>logisticsKind(b.kind)&&active(b));if(!depots.length)return [];
 let graphs={road:new Map(),rail:new Map()};
 for(let e of s.network){let graph=graphs[e.kind];if(!graph)continue;for(let [u,v] of [[e.a,e.b],[e.b,e.a]]){if(!graph.has(u))graph.set(u,[]);graph.get(u).push(v)}}
 let distances=new Map();
 for(let c of s.cities)for(let kind of ['road','rail']){
  let dist=new Int32Array(s.tiles.length);dist.fill(-1);dist[c.tile]=0;let q=[c.tile],graph=graphs[kind];
  for(let i=0;i<q.length;i++){let u=q[i];for(let v of graph.get(u)||[]){if(dist[v]>=0)continue;dist[v]=dist[u]+1;q.push(v)}}
  distances.set(c.id+':'+kind,dist);
 }
 let out=[];for(let d of depots)for(let c of s.cities)for(let kind of ['road','rail']){
  let distance=distances.get(c.id+':'+kind)[d.tile];
  if(distance>0)out.push({depot:d.id,city:c.id,kind,distance,days:Math.max(1,Math.ceil(distance/(kind==='rail'?6:3))),capacity:NETWORK[kind].capacity});
 }return out;
}
function distribute(s,sources,remaining){let sold=0,available=edgeCapacity(s,'grid');for(let c of s.cities){c.sold=0;for(let source of sources){while(source.amount>0&&c.sold<c.demand&&sold<remaining){let route=path(s,source.tile,c.tile,'grid',available);if(!route||route.length<2)break;let n=money(Math.min(source.amount,c.demand-c.sold,remaining-sold,routeCapacity(route,'grid',available)));if(n<=0)break;useRoute(route,'grid',available,n);source.amount=money(source.amount-n);c.sold=money(c.sold+n);sold=money(sold+n)}}}return sold}
function missionProgress(s){return Object.entries(MISSIONS).map(([key,m])=>({key,name:m.name,reward:m.reward,done:m.done(s),claimed:s.claimed.includes(key)}))}
function debit(s,n){if(!Number.isFinite(n)||n<0||!Number.isSafeInteger(Math.round(n*100)))return false;n=money(n);if(s.cash<n||!Number.isSafeInteger(Math.round((s.expense+n)*100)))return false;let cash=money(s.cash-n),expense=money(s.expense+n);s.cash=cash;s.expense=expense;return true}function credit(s,n){n=money(n);if(n<0)throw Error('Ingreso inválido');let cash=money(s.cash+n),revenue=money(s.revenue+n);s.cash=cash;s.revenue=revenue}
function add(s,k,n){if(!KEYS.includes(k)||!Number.isSafeInteger(n))throw Error('Movimiento inválido');let inventory=s.inventory[k]+n,ledger=s.ledger[k]+n;if(!isint(inventory)||!isint(ledger))throw Error('Movimiento fuera de rango');s.inventory[k]=inventory;s.ledger[k]=ledger}
function ready(b){return b.remaining===0&&!b.closed}function active(b){return ready(b)&&b.enabled&&b.condition>=20}function has(s,k){return s.buildings.some(b=>(b.kind===k||k==='depot'&&logisticsKind(b.kind))&&ready(b))}function get(s,id){return s.buildings.find(b=>b.id===id)}function crewUsed(s){return s.buildings.filter(b=>active(b)).reduce((n,b)=>n+C[b.kind].crew,0)}function capacity(s){return 240+200*s.buildings.filter(b=>logisticsKind(b.kind)&&active(b)).reduce((n,b)=>n+level(s,b),0)}function stock(s){return KEYS.reduce((n,k)=>n+s.inventory[k],0)+s.shipments.reduce((n,x)=>n+x.amount,0)}

const REGIONS={north:{name:'Mercado Boreal',days:4,fee:6,mult:1.15},east:{name:'Mercado Oriental',days:6,fee:9,mult:1.32},south:{name:'Mercado Austral',days:8,fee:12,mult:1.45}};
const TRADE_GOODS={ore:110,material:280};
const FIRMS=Object.freeze({
 freight:Object.freeze({name:'Atlas Logística',cost:24000,income:450,expense:260}),
 digital:Object.freeze({name:'Nexo Digital',cost:32000,income:620,expense:380}),
 services:Object.freeze({name:'Verde Servicios',cost:18000,income:330,expense:180})
});
function groupState(s){return s.world.group||null}
function urbanPopulation(s,c){return s.world.population?.[c.id]??(1000+c.id*500)}
const CIVIC_SERVICES=Object.freeze({
 health:{name:'Atención sanitaria',kinds:['clinic','hospital'],units:2,days:10,reward:8400},
 housing:{name:'Vivienda y comunidad',kinds:['housing','apartments'],units:2,days:12,reward:7200},
 education:{name:'Educación regional',kinds:['academy','library','campus'],units:2,days:10,reward:8000},
 publicSpace:{name:'Espacios públicos',kinds:['park','sports','civic'],units:2,days:12,reward:6800},
 digital:{name:'Servicios digitales',kinds:['telecom','computing','energyControl'],units:2,days:10,reward:9200},
 water:{name:'Servicios municipales de agua',kinds:['waterworks'],units:1,days:12,reward:6200}
});
function cityDistance(s,tile,city){return Math.abs(tile%s.world.size-city.tile%s.world.size)+Math.abs(Math.floor(tile/s.world.size)-Math.floor(city.tile/s.world.size))}
function tenderOffers(s){
 let t=s.world.tenders,period=Math.floor(s.day/30),offers=[];
 for(let city of s.cities)for(let [key,d] of Object.entries(CIVIC_SERVICES)){
  let units=s.buildings.filter(b=>active(b)&&d.kinds.includes(b.kind)&&cityDistance(s,b.tile,city)<=4).reduce((n,b)=>n+level(s,b),0);
  offers.push({city:city.id,cityName:city.name,key,name:d.name,units,required:d.units,days:d.days,reward:d.reward,available:s.day%30<=10&&!t?.active.some(x=>x.city===city.id)&&t?.last[city.id]!==period&&s.day<=MAX_DAY-20});
 }return offers;
}
function tenderAccept(s,a){
 if(!isint(a.city)||!Object.hasOwn(CIVIC_SERVICES,a.key))return 'Licitación no válida';
 let offer=tenderOffers(s).find(o=>o.city===a.city&&o.key===a.key);
 if(!offer?.available)return 'Licitación cerrada o municipio ya comprometido';
 let t=s.world.tenders||(s.world.tenders={active:[],last:{},completed:0,failed:0,earned:0,history:[]});
 t.last[a.city]=Math.floor(s.day/30);t.active.push({city:a.city,key:a.key,start:s.day,deadline:s.day+20,days:0,lastUnits:0});
 log(s,'Contrato municipal adjudicado: '+offer.name+' · '+offer.cityName);return null;
}
function tenderTick(s,operated){
 let t=s.world.tenders;if(!t||!t.active.length)return;let pending=[];
 for(let x of t.active){
  let d=CIVIC_SERVICES[x.key],city=s.cities.find(c=>c.id===x.city);
  x.lastUnits=operated.filter(b=>d.kinds.includes(b.kind)&&cityDistance(s,b.tile,city)<=4).reduce((n,b)=>n+level(s,b),0);
  if(x.lastUnits>=d.units)x.days++;
  if(x.days>=d.days){credit(s,d.reward);t.earned=money(t.earned+d.reward);t.completed++;s.reputation=clamp(s.reputation+2,0,100);t.history.unshift({city:x.city,key:x.key,day:s.day,success:true});log(s,'Contrato municipal completado: '+d.name,'success')}
  else if(s.day>=x.deadline){t.failed++;s.reputation=clamp(s.reputation-3,0,100);t.history.unshift({city:x.city,key:x.key,day:s.day,success:false});log(s,'Contrato municipal vencido: '+d.name,'warning')}
  else pending.push(x);
 }t.active=pending;t.history=t.history.slice(0,30);
}
function validateTenders(s){
 let t=s.world.tenders;if(t===undefined)return true;
 if(!plain(t)||!plain(t.last)||!Array.isArray(t.active)||t.active.length>3||!Array.isArray(t.history)||t.history.length>30||!boundedInt(t.completed,MAX_DAY)||!boundedInt(t.failed,MAX_DAY)||!boundedMoney(t.earned)||t.earned<0||t.earned>t.completed*9200||t.earned<t.completed*6200||t.earned>s.revenue)return false;
 let ids=new Set(s.cities.map(c=>c.id)),seen=new Set();
 if(!Object.entries(t.last).every(([id,p])=>ids.has(Number(id))&&String(Number(id))===id&&boundedInt(p,Math.floor(s.day/30))))return false;
 for(let x of t.active){
  if(!plain(x)||!ids.has(x.city)||seen.has(x.city)||!Object.hasOwn(CIVIC_SERVICES,x.key)||!boundedInt(x.start,s.day)||x.start%30>10||x.deadline!==x.start+20||x.deadline<=s.day||t.last[x.city]!==Math.floor(x.start/30)||!boundedInt(x.days,Math.min(s.day-x.start,CIVIC_SERVICES[x.key].days-1))||!boundedInt(x.lastUnits,30000))return false;
  seen.add(x.city);
 }return t.history.every(x=>plain(x)&&ids.has(x.city)&&Object.hasOwn(CIVIC_SERVICES,x.key)&&boundedInt(x.day,s.day)&&typeof x.success==='boolean');
}
const PASSENGER_MODES=Object.freeze({
 road:Object.freeze({name:'Autobús interurbano',tech:'mobilityPlanning',setup:6500,crew:1,capacity:40,fare:4,base:35,perEdge:3}),
 rail:Object.freeze({name:'Tren regional',tech:'passengerRail',setup:14000,crew:2,capacity:100,fare:5,base:80,perEdge:5})
});
function transitKey(a,b,mode){return Math.min(a,b)+':'+Math.max(a,b)+':'+mode}
function passengerQuote(s,a,b,mode){
 if(!isint(a)||!isint(b)||a===b||!Object.hasOwn(PASSENGER_MODES,mode))return null;
 let from=s.cities.find(c=>c.id===a),to=s.cities.find(c=>c.id===b);if(!from||!to)return null;
 let m=PASSENGER_MODES[mode],route=path(s,from.tile,to.tile,mode),distance=route?route.length-1:0;
 let cost=distance?Math.ceil((m.base+m.perEdge*distance)*(s.tech.includes('smartTransit')?.85:1)):0;
 let demand=Math.min(300,Math.floor((urbanPopulation(s,from)+urbanPopulation(s,to))/65));
 return {key:transitKey(a,b,mode),a:Math.min(a,b),b:Math.max(a,b),mode,route,distance,cost,demand,capacity:m.capacity,fare:m.fare,unlocked:s.tech.includes(m.tech),setup:m.setup};
}
function transitOffers(s){let out=[];for(let i=0;i<s.cities.length;i++)for(let j=i+1;j<s.cities.length;j++)for(let mode of Object.keys(PASSENGER_MODES))out.push(passengerQuote(s,s.cities[i].id,s.cities[j].id,mode));return out}
function transitAction(s,a){
 if(a.type==='transitStart'){
  let q=passengerQuote(s,a.a,a.b,a.mode),t=s.world.transit;
  if(!q||!q.unlocked||!q.route||q.distance<1||t?.lines.some(x=>x.key===q.key))return 'Línea no disponible: requiere investigación y conexión';
  if(!debit(s,q.setup))return 'Capital insuficiente';
  t=s.world.transit||(s.world.transit={lines:[],passengers:0,revenue:0,expense:0});
  t.lines.push({key:q.key,a:q.a,b:q.b,mode:q.mode,enabled:true,passengers:0,revenue:0,expense:0,last:{day:s.day,status:'new',distance:0,passengers:0,revenue:0,cost:0}});
  log(s,'Nueva línea de pasajeros: '+PASSENGER_MODES[q.mode].name);return null;
 }
 let line=s.world.transit?.lines.find(x=>x.key===a.key);
 if(!line||typeof a.enabled!=='boolean'||line.enabled===a.enabled)return 'Línea no disponible';
 line.enabled=a.enabled;return null;
}
function transitTick(s,staff){
 let t=s.world.transit;if(!t)return;
 // These capacities are shared by passenger lines only; freight uses its existing independent virtual system.
 let remaining={road:edgeCapacity(s,'road'),rail:edgeCapacity(s,'rail')};
 for(let line of t.lines){
  let mode=PASSENGER_MODES[line.mode],q=passengerQuote(s,line.a,line.b,line.mode);
  let last={day:s.day,status:'paused',distance:q.distance,passengers:0,revenue:0,cost:0};
  if(line.enabled){
   if(!q.route)last.status='disconnected';
   else if(staff<mode.crew)last.status='staff';
   else {
    let n=Math.max(0,Math.floor(Math.min(q.demand,mode.capacity,routeCapacity(q.route,line.mode,remaining[line.mode]))));
    if(!n)last.status='capacity';
    else if(!debit(s,q.cost))last.status='funds';
    else {
     staff-=mode.crew;useRoute(q.route,line.mode,remaining[line.mode],n);
     let income=n*mode.fare;credit(s,income);
     line.passengers+=n;line.revenue=money(line.revenue+income);line.expense=money(line.expense+q.cost);
     t.passengers+=n;t.revenue=money(t.revenue+income);t.expense=money(t.expense+q.cost);
     last={day:s.day,status:'operating',distance:q.distance,passengers:n,revenue:income,cost:q.cost};
    }
   }
  }line.last=last;
 }
}
function validateTransit(s){
 let t=s.world.transit;if(t===undefined)return true;
 if(!plain(t)||!Array.isArray(t.lines)||t.lines.length>6||!boundedInt(t.passengers,MAX_DAY*600)||!boundedMoney(t.revenue)||t.revenue<0||t.revenue>s.revenue||!boundedMoney(t.expense)||t.expense<0||t.expense>s.expense)return false;
 let ids=new Set(s.cities.map(c=>c.id)),seen=new Set(),p=0,r=0,cost=0;
 for(let x of t.lines){
  if(!plain(x)||!ids.has(x.a)||!ids.has(x.b)||x.a>=x.b||!Object.hasOwn(PASSENGER_MODES,x.mode)||x.key!==transitKey(x.a,x.b,x.mode)||seen.has(x.key)||typeof x.enabled!=='boolean'||!s.tech.includes(PASSENGER_MODES[x.mode].tech))return false;
  let m=PASSENGER_MODES[x.mode],l=x.last;
  if(!boundedInt(x.passengers,s.day*m.capacity)||!boundedMoney(x.revenue)||x.revenue!==x.passengers*m.fare||!boundedMoney(x.expense)||x.expense<0||!plain(l)||!boundedInt(l.day,s.day)||!['new','paused','disconnected','staff','funds','capacity','operating'].includes(l.status)||!boundedInt(l.distance,9999)||!boundedInt(l.passengers,m.capacity)||l.passengers>x.passengers||l.revenue!==l.passengers*m.fare||!boundedInt(l.cost,50100)||l.cost>x.expense)return false;
  if(l.status==='operating'?(l.passengers<1||l.distance<1||l.cost<1):(l.passengers!==0||l.cost!==0))return false;
  seen.add(x.key);p+=x.passengers;r+=x.revenue;cost+=x.expense;
 }
 return p===t.passengers&&r===t.revenue&&cost===t.expense;
}
function urbanDashboard(s){
 return s.cities.map(city=>({id:city.id,name:city.name,tile:city.tile,population:urbanPopulation(s,city),demand:city.demand,sold:city.sold,services:Object.entries(CIVIC_SERVICES).map(([key,d])=>({key,name:d.name,units:s.buildings.filter(b=>active(b)&&d.kinds.includes(b.kind)&&cityDistance(s,b.tile,city)<=4).reduce((n,b)=>n+level(s,b),0),target:d.units})),passengers:(s.world.transit?.lines||[]).filter(l=>l.a===city.id||l.b===city.id).reduce((n,l)=>n+l.last.passengers,0)}))
}
// Exterior appearance and administrative projects only. No technical operating parameters.
const STATION_THEMES=Object.freeze({
 classic:Object.freeze({name:'Horizonte',cost:0}),
 coastal:Object.freeze({name:'Litoral',cost:2500}),
 civic:Object.freeze({name:'Campus cívico',cost:2500}),
 modern:Object.freeze({name:'Órbita',cost:2500})
});
const STATION_PROJECTS=Object.freeze({
 report:Object.freeze({name:'Memoria pública de actividad',tech:'stationTransparency',days:4,cost:2200,prestige:2}),
 dialogue:Object.freeze({name:'Foro de diálogo comunitario',tech:'stationTransparency',days:5,cost:3400,prestige:3}),
 accounts:Object.freeze({name:'Revisión contable independiente',tech:'stationGovernance',days:6,cost:4600,prestige:3}),
 archive:Object.freeze({name:'Archivo histórico de la instalación',tech:'stationGovernance',days:5,cost:3000,prestige:2}),
 exhibit:Object.freeze({name:'Exposición educativa no técnica',tech:'stationOutreach',days:7,cost:5600,prestige:4})
});
function stationRecord(s,id){return (s.world.stationRecords||[]).find(r=>r.id===id)||null}
function stationTheme(s,id){return stationRecord(s,id)?.theme||'classic'}
function stationCount(s,key){return (s.world.stationRecords||[]).filter(r=>r.done.includes(key)).length}
function stationAction(s,a){
 let b=get(s,a.id);
 if(!b||b.kind!=='reactor'||!ready(b))return 'Central ficticia no disponible';
 let r=stationRecord(s,b.id);
 if(!r&&(s.world.stationRecords?.length||0)>=256)return 'Límite de expedientes de centrales';
 if(a.type==='stationTheme'){
  if(!Object.hasOwn(STATION_THEMES,a.key)||!s.tech.includes('stationArchitecture')||stationTheme(s,b.id)===a.key)return 'Estilo exterior no disponible';
  if(!debit(s,STATION_THEMES[a.key].cost))return 'Capital insuficiente';
 }else if(a.type==='stationProject'){
  if(!Object.hasOwn(STATION_PROJECTS,a.key))return 'Programa desconocido';
  let p=STATION_PROJECTS[a.key];
  if(!s.tech.includes(p.tech)||r?.project||r?.done.includes(a.key)||s.day>MAX_DAY-p.days)return 'Programa no disponible';
  if(!debit(s,p.cost))return 'Capital insuficiente';
 }else return 'Acción desconocida';
 if(!r){r={id:b.id,theme:'classic',done:[],project:null};(s.world.stationRecords||(s.world.stationRecords=[])).push(r)}
 if(a.type==='stationTheme'){r.theme=a.key;log(s,'Estilo exterior actualizado: '+STATION_THEMES[a.key].name)}
 else{let p=STATION_PROJECTS[a.key];r.project={key:a.key,start:s.day,due:s.day+p.days};log(s,'Programa institucional iniciado: '+p.name)}
 return null;
}
function stationTick(s){
 let records=s.world.stationRecords;if(!records?.length)return;
 let sites=new Map(s.buildings.filter(b=>b.kind==='reactor').map(b=>[b.id,b]));
 for(let r of records){
  if(!r.project)continue;
  if(!ready(sites.get(r.id))){r.project=null;continue}
  if(s.day>=r.project.due){let key=r.project.key,p=STATION_PROJECTS[key];r.done.push(key);r.project=null;s.reputation=clamp(s.reputation+p.prestige,0,100);log(s,'Programa institucional completado: '+p.name,'success')}
 }
}
function validateStations(s){
 let rows=s.world.stationRecords;if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>256)return false;
 let sites=new Map(s.buildings.filter(b=>b.kind==='reactor').map(b=>[b.id,b])),seen=new Set();
 for(let r of rows){
  if(!plain(r)||!boundedInt(r.id)||!sites.has(r.id)||seen.has(r.id)||!Object.hasOwn(STATION_THEMES,r.theme)||r.theme!=='classic'&&!s.tech.includes('stationArchitecture')||!Array.isArray(r.done)||r.done.length>5||new Set(r.done).size!==r.done.length||!r.done.every(k=>Object.hasOwn(STATION_PROJECTS,k)&&s.tech.includes(STATION_PROJECTS[k].tech)))return false;
  seen.add(r.id);let p=r.project;
  if(p!==null&&(!plain(p)||!ready(sites.get(r.id))||!Object.hasOwn(STATION_PROJECTS,p.key)||!s.tech.includes(STATION_PROJECTS[p.key].tech)||r.done.includes(p.key)||!boundedInt(p.start,s.day)||p.due!==p.start+STATION_PROJECTS[p.key].days||p.due<=s.day||p.due>MAX_DAY))return false;
 }
 return true;
}
function stationDashboard(s){
 let byId=new Map((s.world.stationRecords||[]).map(r=>[r.id,r]));
 return s.buildings.filter(b=>b.kind==='reactor').map(b=>{let r=byId.get(b.id);return {id:b.id,tile:b.tile,level:level(s,b),status:assetStatus(b),condition:b.condition,theme:r?.theme||'classic',done:r?.done||[],project:r?.project||null,ready:ready(b)}})
}
function urbanTick(s){
 if(s.day%7!==0)return;
 let pop={};
 for(let c of s.cities){
  let nearby=s.buildings.filter(b=>active(b)&&['housing','clinic','mall','park','waterworks','academy','hospital','apartments','marketHall','civic','sports','library'].includes(b.kind)&&Math.abs(b.tile%s.world.size-c.tile%s.world.size)+Math.abs(Math.floor(b.tile/s.world.size)-Math.floor(c.tile/s.world.size))<=4).length;
  let p=urbanPopulation(s,c),growth=Math.min(60,nearby*8+(c.sold>=c.demand*.75?12:0));
  pop[c.id]=Math.min(50000,p+growth);
 }
 s.world.population=pop;
}
function groupAction(s,a){
 let g=groupState(s);
 if(a.type==='groupStart'){if(g)return 'Grupo ya constituido';if(!debit(s,5000))return 'Capital insuficiente';s.world.group={firms:[],insured:false,premiums:0,claims:0,taxPaid:0,taxDue:0,periodProfit:0,term:0,nextDue:0};return null}
 if(!g)return 'Constituye primero el grupo';
 if(a.type==='subsidiary'){if(!Object.hasOwn(FIRMS,a.key)||g.firms.includes(a.key))return 'Filial no disponible';if(!debit(s,FIRMS[a.key].cost))return 'Capital insuficiente';g.firms.push(a.key);return null}
 if(a.type==='insurance'){if(typeof a.enabled!=='boolean'||g.insured===a.enabled)return 'Póliza no disponible';g.insured=a.enabled;return null}
 if(a.type==='taxPay'){if(!g.taxDue||!debit(s,g.taxDue))return 'Pago fiscal no disponible';g.taxPaid=money(g.taxPaid+g.taxDue);g.taxDue=0;return null}
 if(a.type==='termLoan'){let n=a.amount;if(!isint(n)||n<10000||n>50000||g.term||s.debt+n>150000||s.day>MAX_DAY-30)return 'Crédito a plazo no disponible';s.debt+=n;s.loanIn+=n;s.cash=money(s.cash+n);g.term=n;g.nextDue=s.day+30;return null}
 return 'Acción desconocida';
}
function groupTick(s,rev,exp){
 let g=groupState(s);if(!g)return;
 for(let key of g.firms){let f=FIRMS[key];if(debit(s,f.expense))credit(s,f.income)}
 if(g.insured){if(debit(s,90))g.premiums=money(g.premiums+90);else{g.insured=false;log(s,'Póliza de servicios suspendida','warning')}}
 g.periodProfit=money(g.periodProfit+(s.revenue-rev)-(s.expense-exp));
 if(s.day%30===0){g.taxDue=money(g.taxDue+Math.max(0,Math.round(g.periodProfit*.12*100)/100));g.periodProfit=0;if(g.taxDue&&debit(s,g.taxDue)){g.taxPaid=money(g.taxPaid+g.taxDue);g.taxDue=0}}
 if(g.term&&s.day>=g.nextDue){let n=Math.min(5000,g.term);if(s.cash>=n){s.cash=money(s.cash-n);s.debt-=n;s.loanOut+=n;g.term-=n;g.nextDue=g.term?s.day+30:0;}else g.nextDue=s.day+1;}
}
function insuredRepair(s,b,cost){
 let g=groupState(s);
 if(g?.insured&&g.premiums>0&&['office','housing','mall','clinic','academy','telecom','workshop','computing','waterworks','park'].includes(b.kind)&&b.condition<35){
  let refund=Math.min(Math.floor(cost*.25),Math.max(0,Math.floor(g.premiums-g.claims)));
  if(refund){credit(s,refund);g.claims=money(g.claims+refund)}
 }
}
function validateGroup(s){
 let g=s.world.group,p=s.world.population;
 if(p!==undefined&&(!plain(p)||Object.keys(p).length!==3||!s.cities.every(c=>boundedInt(p[c.id],50000)&&p[c.id]>=1000)))return false;
 if(g===undefined)return true;
 return plain(g)&&Array.isArray(g.firms)&&g.firms.length<=3&&new Set(g.firms).size===g.firms.length&&g.firms.every(k=>Object.hasOwn(FIRMS,k))&&typeof g.insured==='boolean'&&['premiums','claims','taxPaid','taxDue'].every(k=>boundedMoney(g[k])&&g[k]>=0)&&g.claims<=g.premiums&&boundedMoney(g.periodProfit)&&boundedInt(g.term,50000)&&g.term<=s.debt&&boundedInt(g.nextDue,MAX_DAY+30)&&(g.term?g.nextDue>s.day:g.nextDue===0);
}
const CAMPAIGNS=Object.freeze([{"id":"sunrise","name":"Horizonte solar","desc":"Construye un distrito renovable y desarrolla sus servicios.","seed":42,"budget":450000,"size":20,"deadline":90,"staff":24,"unlock":["renewables"],"goals":[{"type":"build","key":"solar","target":3},{"type":"build","key":"battery","target":1},{"type":"research","key":"renewableExpansion","target":1}],"reward":12000},{"id":"windCoast","name":"Vientos del litoral","desc":"Amplía la generación eólica y los servicios portuarios ficticios.","seed":73,"budget":650000,"size":20,"deadline":120,"staff":24,"unlock":["cleanMaintenance","maritimeTrade"],"goals":[{"type":"build","key":"windField","target":2},{"type":"build","key":"port","target":1},{"type":"exports","key":"","target":4}],"reward":18000},{"id":"greenCity","name":"Ciudad verde","desc":"Consolida un distrito de viviendas, parques y servicios municipales.","seed":101,"budget":600000,"size":20,"deadline":120,"staff":24,"unlock":["denseHousing","waterServices"],"goals":[{"type":"build","key":"apartments","target":2},{"type":"build","key":"park","target":3},{"type":"build","key":"waterworks","target":1}],"reward":15000},{"id":"sciencePark","name":"Parque de ciencia","desc":"Crea una red de enseñanza e innovación civil.","seed":202,"budget":650000,"size":20,"deadline":120,"staff":30,"unlock":["innovationNetwork","technicalEducation"],"goals":[{"type":"build","key":"lab","target":2},{"type":"build","key":"innovation","target":1},{"type":"build","key":"academy","target":1}],"reward":16000},{"id":"railDistrict","name":"Corredor ferroviario","desc":"Desarrolla la distribución de mercancías ordinarias.","seed":303,"budget":550000,"size":20,"deadline":100,"staff":24,"unlock":["regionalDistribution"],"goals":[{"type":"build","key":"railYard","target":1},{"type":"build","key":"warehouse","target":2},{"type":"network","key":"rail","target":12}],"reward":14000},{"id":"airGateway","name":"Conexión aérea","desc":"Establece infraestructura de transporte comercial y de servicios.","seed":404,"budget":650000,"size":20,"deadline":120,"staff":24,"unlock":["airFreight","tradeServices"],"goals":[{"type":"build","key":"airport","target":1},{"type":"build","key":"heliport","target":1},{"type":"build","key":"customs","target":1}],"reward":17000},{"id":"digitalRegion","name":"Región digital","desc":"Amplía la capacidad de investigación y los servicios de telecomunicaciones.","seed":505,"budget":700000,"size":20,"deadline":120,"staff":30,"unlock":["digitalNetworks","efficientServices"],"goals":[{"type":"build","key":"computing","target":2},{"type":"build","key":"telecom","target":2},{"type":"research","key":"digitalLearning","target":1}],"reward":18000},{"id":"civilIndustry","name":"Industria civil","desc":"Establece una cadena empresarial diversificada de servicios y manufactura civil.","seed":606,"budget":650000,"size":20,"deadline":110,"staff":24,"unlock":["advancedManufacturing"],"goals":[{"type":"build","key":"quarry","target":1},{"type":"build","key":"assembly","target":2},{"type":"build","key":"materials","target":1}],"reward":16000},{"id":"community","name":"Servicios para todos","desc":"Desarrolla una red comunitaria y de equipamientos públicos.","seed":707,"budget":750000,"size":20,"deadline":120,"staff":30,"unlock":["regionalHealth","communityCulture"],"goals":[{"type":"build","key":"hospital","target":1},{"type":"build","key":"library","target":2},{"type":"build","key":"sports","target":2}],"reward":19000},{"id":"commerce","name":"Mercado regional","desc":"Expande el comercio municipal y la actividad de las filiales.","seed":808,"budget":700000,"size":20,"deadline":120,"staff":30,"unlock":["retailServices","corporateServices","communityCulture"],"goals":[{"type":"build","key":"mall","target":2},{"type":"build","key":"marketHall","target":2},{"type":"firms","key":"","target":2}],"reward":18000},{"id":"energyNetwork","name":"Red sostenible","desc":"Une parques renovables y centros de servicios mediante una red virtual.","seed":909,"budget":850000,"size":50,"deadline":160,"staff":36,"unlock":["gridServices","storage"],"goals":[{"type":"build","key":"solarField","target":3},{"type":"build","key":"energyControl","target":1},{"type":"network","key":"grid","target":25}],"reward":22000},{"id":"metropolis","name":"Metrópolis industrial","desc":"Combina empresas, bienestar y ciencia en una gran región.","seed":1001,"budget":1000000,"size":50,"deadline":180,"staff":48,"unlock":["regionalHealth","innovationNetwork","corporateServices"],"goals":[{"type":"build","key":"headquarters","target":1},{"type":"build","key":"hospital","target":2},{"type":"build","key":"innovation","target":2}],"reward":25000}]);
function campaignDefinition(id){return CAMPAIGNS.find(c=>c.id===id)||null}
function startCampaign(id){
 let c=campaignDefinition(id);if(!c)throw Error('Campaña desconocida');
 let s=scenario(c.seed,c.budget,c.size);s.staff=c.staff;
 let tech=new Set();
 function grant(k){if(tech.has(k))return;if(!Object.hasOwn(TECH,k))throw Error('Tecnología de campaña inválida');for(let p of TECH[k].requires||[])grant(p);tech.add(k);}
 for(let k of c.unlock)grant(k);
 s.tech=[...tech];s.world.campaign={id:c.id,claimedDay:null};log(s,'Campaña iniciada: '+c.name);
 if(!validate(s))throw Error('Campaña inconsistente');return s;
}
function campaignProgress(s){
 let c=campaignDefinition(s.world.campaign?.id);if(!c)return null;
 let rows=c.goals.map(g=>{
  let value=g.type==='build'?s.buildings.filter(b=>b.kind===g.key&&ready(b)).length:g.type==='research'?Number(s.tech.includes(g.key)):g.type==='network'?s.network.filter(n=>n.kind===g.key).length:g.type==='exports'?s.world.exports:g.type==='firms'?(s.world.group?.firms.length||0):0;
  let label=g.type==='build'?C[g.key].name:g.type==='research'?TECH[g.key].name:g.type==='network'?NETWORK[g.key].name:g.type==='exports'?'Exportaciones generales completadas':'Filiales constituidas';
  return {...g,label,value,done:value>=g.target};
 });
 let claimed=s.world.campaign.claimedDay!==null,expired=s.day>c.deadline;
 return {id:c.id,name:c.name,deadline:c.deadline,reward:c.reward,rows,claimed,expired,complete:rows.every(r=>r.done),claimable:!claimed&&!expired&&rows.every(r=>r.done)};
}
function validateCampaign(s){
 let x=s.world.campaign;if(x===undefined)return true;
 let c=plain(x)&&campaignDefinition(x.id);return !!c&&s.mode==='sandbox'&&(x.claimedDay===null||boundedInt(x.claimedDay,Math.min(s.day,c.deadline)));
}
function claimCampaign(s){
 let p=campaignProgress(s);if(!p||!p.claimable)return 'Objetivos pendientes, campaña vencida o recompensa ya cobrada';
 credit(s,p.reward);s.world.campaign.claimedDay=s.day;log(s,'Campaña completada: '+p.name,'success');return null;
}
function scenario(seed,budget,size){
 if(!boundedInt(budget,1000000)||budget<50000||![10,20,50,100].includes(size))throw Error('Escenario inválido');
 let s=create(seed,'sandbox');s.start=budget;s.cash=budget;
 if(size!==10){let err=expandWorld(s,size);if(err)throw Error(err)}
 if(!validate(s))throw Error('Escenario inconsistente');return s;
}
function blueprint(s,kind,first,count){
 if(s.mode!=='sandbox'||!['solar','wind','lab','depot','office','park','housing','clinic','academy','telecom','workshop','computing','mall','waterworks','terminal','weather','campus','robotics',...Object.keys(EXPANSION18)].includes(kind)||!isint(first)||!boundedInt(count,10)||count<1||first+count>s.tiles.length||Math.floor(first/s.world.size)!==Math.floor((first+count-1)/s.world.size))return 'Plano inválido: solo sandbox, hasta 10 parcelas de una fila';
 // Validate the entire batch before charging or placing anything.
 if(s.cash<C[kind].cost*count||s.nextId+count>MAX_COUNT||s.buildings.length+count>MAX_BUILDINGS||C[kind].requires&&!s.tech.includes(C[kind].requires))return 'Capital, tecnología o capacidad insuficientes';
 let occupied=new Set([...s.buildings.filter(b=>!b.closed).map(b=>b.tile),...s.cities.map(c=>c.tile)]);
 for(let i=first;i<first+count;i++)if(occupied.has(i)||s.tiles[i].terrain==='water')return 'Plano ocupa una parcela no disponible';
 for(let i=first;i<first+count;i++){let err=act(s,{type:'build',kind,tile:i});if(err)throw Error(err)}
 return null;
}
function initV6(s){s.world={size:10,modules:{},exports:0,exportUnits:0,advisor:true};}
function biome(s,x,y){let v=Math.imul(x+1,73856093)^Math.imul(y+1,19349663)^s.seed;v=Math.imul(v^(v>>>16),0x45d9f3b)>>>0;return ['Costa','Bosque','Pradera','Meseta','Desierto'][v%5]}
function expandWorld(s,size){let old=s.world.size;if(![20,50,100].includes(size)||size<=old)return 'Tamaño inválido';if(!debit(s,(size-old)*300))return 'Capital insuficiente';let remap=i=>Math.floor(i/old)*size+i%old,tiles=[];for(let y=0;y<size;y++)for(let x=0;x<size;x++){let b=biome(s,x,y);let v=(Math.imul(x+7,374761393)^Math.imul(y+3,668265263)^s.seed)>>>0;let terrain=b==='Costa'&&v%4===0?'water':b==='Meseta'?'hill':'land',reserve=terrain==='water'?0:v%240;tiles.push(x<old&&y<old?s.tiles[y*old+x]:{terrain,reserve,initial:reserve})}for(let b of s.buildings)b.tile=remap(b.tile);for(let c of s.cities)c.tile=remap(c.tile);for(let e of s.network){e.a=remap(e.a);e.b=remap(e.b)}for(let sh of s.shipments)if(sh.track)sh.track=sh.track.map(remap);s.management.restored=Object.fromEntries(Object.entries(s.management.restored).map(([k,v])=>[remap(+k),v]));s.tiles=tiles;s.world.size=size;log(s,'Territorio ampliado a '+size*size+' parcelas','success');return null}
function advice(s){let out=[];if(s.cash<15000)out.push('Revisa los gastos y vende excedentes generales.');if(s.staff<crewUsed(s))out.push('Falta personal para atender todas las instalaciones.');if(s.buildings.some(b=>ready(b)&&b.condition<45))out.push('Programa mantenimiento de los activos degradados.');if(stock(s)>=capacity(s)*.85)out.push('El almacén está casi lleno: vende recursos o amplía la logística.');if(!s.buildings.some(b=>b.kind==='solar'||b.kind==='wind'))out.push('Diversifica con generación solar o eólica.');return out.length?out:['Sin alertas empresariales prioritarias.'];}
const TRANSPORT=Object.freeze({
 land:Object.freeze({name:'Terrestre',max:80}),
 sea:Object.freeze({name:'Marítimo',max:80,kind:'port'}),
 air:Object.freeze({name:'Aéreo',max:30,kind:'airport'})
});
function exportQuote(s,region,mode='land',n=1){
 if(!Object.hasOwn(REGIONS,region)||!Object.hasOwn(TRANSPORT,mode)||!isint(n)||n<1||n>TRANSPORT[mode].max)return null;
 let r=REGIONS[region],t=TRANSPORT[mode],available=mode==='land'?has(s,'depot'):s.buildings.some(b=>b.kind===t.kind&&active(b));
 let days=mode==='sea'?r.days+2:mode==='air'?Math.max(1,Math.ceil(r.days/3)):r.days;
 let fee=mode==='sea'?140+n*Math.ceil(r.fee*.6):mode==='air'?380+n*r.fee*2:200+n*r.fee;
 if(mode!=='land'&&s.tech.includes('freightDigital'))fee=Math.ceil(fee*.9);
 return {available,days,fee,max:t.max};
}
function international(s,a){
 let mode=a.transport===undefined?'land':a.transport,n=a.amount;
 let quote=exportQuote(s,a.region,mode,n);
 if(!quote||!quote.available||!Object.hasOwn(TRADE_GOODS,a.good)||n>s.inventory[a.good])return 'Exportación no disponible';
 if(!debit(s,quote.fee))return 'Capital insuficiente';
 add(s,a.good,-n);
 let sh={good:a.good,amount:n,arrival:s.day+quote.days,price:money(TRADE_GOODS[a.good]*REGIONS[a.region].mult),region:a.region};
 if(mode!=='land'){sh.transport=mode;sh.origin=s.buildings.find(b=>b.kind===TRANSPORT[mode].kind&&active(b)).id;sh.depart=s.day;}
 s.shipments.push(sh);log(s,'Exportación '+TRANSPORT[mode].name+' hacia '+REGIONS[a.region].name);return null
}
function moduleBuild(s,a){let b=get(s,a.id);if(!b||!ready(b)||!['mine','plant','depot','lab','solar','wind','recycle','battery','terminal','clinic','housing','computing','waterworks','workshop','campus','weather','office','park','port','airport','mall','robotics','academy','telecom',...Object.keys(EXPANSION18)].includes(b.kind)||!['service','office','garden'].includes(a.key))return 'Módulo no disponible';let m=s.world.modules[b.id]||[];if(m.includes(a.key))return 'Módulo existente';if(!debit(s,({service:4000,office:2500,garden:1500})[a.key]))return 'Capital insuficiente';s.world.modules[b.id]=[...m,a.key];log(s,'Módulo general instalado: '+a.key);return null}
function shipmentProgress(s,x){
 if(!isint(x.depart)||x.depart>s.day||x.depart>=x.arrival)return null;
 return Math.max(0,Math.min(1,(s.day-x.depart)/(x.arrival-x.depart)));
}
function validShipment(s,x){
 const ordinary={ore:110,material:280,certified:365,components:470},regional={ore:145,material:330,certified:410,components:520};
 if(x.region!==undefined){let mode=x.transport===undefined?'land':x.transport,q=exportQuote(s,x.region,mode,x.amount);return !!q&&!x.route&&!x.track&&Object.hasOwn(TRADE_GOODS,x.good)&&x.price===money(TRADE_GOODS[x.good]*REGIONS[x.region].mult)&&x.arrival<=s.day+q.days&&(!TRANSPORT[mode].kind||s.buildings.some(b=>b.kind===TRANSPORT[mode].kind&&ready(b)))&&(x.origin===undefined&&x.depart===undefined||mode!=='land'&&isint(x.origin)&&isint(x.depart)&&x.depart<=s.day&&x.arrival-x.depart===q.days&&s.buildings.some(b=>b.id===x.origin&&b.kind===TRANSPORT[mode].kind&&ready(b)));}if(x.transport!==undefined||x.origin!==undefined)return false;
 if(x.route!==undefined){return ['road','rail'].includes(x.route)&&x.amount<=NETWORK[x.route].capacity&&x.price===regional[x.good]&&(!x.track||new Set(x.track).size===x.track.length);}
 return !x.track&&x.price===ordinary[x.good]&&x.arrival<=s.day+3&&x.amount<=6000240;
}
function validateV6(s){let w=s.world,ids=new Set(s.buildings.map(b=>String(b.id)));if(!w||!boundedInt(w.exports)||!boundedInt(w.exportUnits)||typeof w.advisor!=='boolean'||!plain(w.modules))return false;for(let [id,m] of Object.entries(w.modules)){if(!ids.has(id)||!Array.isArray(m)||new Set(m).size!==m.length||!m.every(k=>['service','office','garden'].includes(k)))return false}return s.shipments.every(x=>validShipment(s,x)&&(!x.region||(Object.hasOwn(REGIONS,x.region)&&Object.hasOwn(TRADE_GOODS,x.good)&&x.amount<=80))&&(!x.track||(Array.isArray(x.track)&&x.track.length>=2&&x.track.length<=s.tiles.length&&['road','rail'].includes(x.route)&&isint(x.depart)&&x.depart<=s.day&&x.depart<x.arrival&&x.track.every((t,i)=>isint(t)&&!!s.tiles[t]&&(!i||adjacent(x.track[i-1],t,w.size))))));}
function fluid(area,velocity,density){if(![area,velocity,density].every(x=>Number.isFinite(x)&&x>=0&&x<=1e9))throw Error('Valores inválidos');return {flow:area*velocity,massFlow:area*velocity*density};}
function material(force,area,length,modulus){if(![force,area,length,modulus].every(x=>Number.isFinite(x)&&x>=0&&x<=1e15)||area<1e-12||modulus<1e-12)throw Error('Valores inválidos');let stress=force/area,strain=stress/modulus;return {stress,strain,extension:strain*length};}

function act(s,a){if(!plain(a)||typeof a.type!=='string')return 'Acción inválida';if(s.day>=MAX_DAY)return 'Límite de días alcanzado';if(['ship','routeShip','international'].includes(a.type)&&s.shipments.length>=MAX_SHIPMENTS)return 'Límite de expediciones';if(a.type==='build'&&(s.buildings.length>=MAX_BUILDINGS||s.nextId>=MAX_COUNT))return 'Límite de instalaciones';let b=get(s,a.id),n=a.amount;switch(a.type){
case 'groupStart':case 'subsidiary':case 'insurance':case 'taxPay':case 'termLoan':return groupAction(s,a);
case 'blueprint':return blueprint(s,a.kind,a.tile,a.amount);
case 'repairBatch':return repairBatch(s,a.ids);
case 'claimCampaign':return claimCampaign(s);
case 'tenderAccept':return tenderAccept(s,a);
case 'transitStart':case 'transitToggle':return transitAction(s,a);
case 'stationTheme':case 'stationProject':return stationAction(s,a);
case 'expandWorld':return expandWorld(s,a.size);
case 'international':return international(s,a);
case 'module':return moduleBuild(s,a);
case 'advisor':s.world.advisor=!s.world.advisor;break;
case 'build':{let t=s.tiles[a.tile],c=C[a.kind];if(!Number.isInteger(a.tile)||!t||!Object.hasOwn(C,a.kind)||t.terrain==='water'||s.cities.some(c=>c.tile===a.tile)||s.buildings.some(x=>x.tile===a.tile&&!x.closed))return 'Parcela no disponible';if(a.kind==='port'&&!coastal(s,a.tile))return 'El puerto necesita una parcela junto al agua';if(c.requires&&!s.tech.includes(c.requires))return 'Desbloquea primero la investigación: '+TECH[c.requires].name;if(a.kind==='mine'&&!t.reserve)return 'Sin reservas';if(!debit(s,c.cost))return 'Capital insuficiente';s.buildings.push({id:s.nextId++,kind:a.kind,tile:a.tile,remaining:c.days,condition:100,enabled:true,permit:0,closed:false});log(s,'Obra iniciada: '+c.name);break}
case 'buy':if(!isint(n)||n<1||n>100||stock(s)+n>capacity(s))return 'Cantidad o capacidad inválida';if(!debit(s,n*550))return 'Capital insuficiente';add(s,'fuel',n);log(s,'Compra de '+n+' créditos ficticios');break;
case 'sell':if(!['ore','material','certified','components'].includes(a.good)||!isint(n)||n<1||n>s.inventory[a.good])return 'Inventario insuficiente';add(s,a.good,-n);credit(s,n*({ore:85,material:s.market.material,certified:310,components:410}[a.good]));log(s,'Venta de '+n+' · '+GOODS[a.good]);break;
case 'permit':if(!b||!ready(b)||!['reactor','cert','factory'].includes(b.kind)||b.permit>=3)return 'Hito no disponible';if(!debit(s,1500))return 'Capital insuficiente';b.permit++;log(s,C[b.kind].name+' · hito ficticio '+b.permit+'/3');break;
case 'toggle':if(!b||!ready(b))return 'Instalación no disponible';b.enabled=!b.enabled;break;
case 'repair':if(!b||!ready(b)||b.condition===100)return 'Mantenimiento no necesario';{let cost=repairCost(s,b);if(!debit(s,cost))return 'Capital insuficiente';insuredRepair(s,b,cost);}b.condition=100;log(s,'Mantenimiento: '+C[b.kind].name);break;
case 'hire':if(!isint(n)||n<1||n>20||s.staff+n>120)return 'Cantidad inválida';if(!debit(s,n*650))return 'Capital insuficiente';s.staff+=n;log(s,'Contratación: '+n+' personas');break;
case 'fire':if(!isint(n)||n<1||n>s.staff)return 'Cantidad inválida';if(!debit(s,n*150))return 'Capital insuficiente';s.staff-=n;break;
case 'loan':if(!isint(n)||n<1000||n>100000||s.debt+n>150000)return 'Límite de crédito';s.debt+=n;s.loanIn+=n;s.cash=money(s.cash+n);log(s,'Préstamo recibido');break;
case 'repay':if(!isint(n)||n<1||n>s.debt||n>s.cash)return 'Importe inválido';s.debt-=n;s.loanOut+=n;s.cash=money(s.cash-n);if(s.world.group?.term){let g=s.world.group;g.term=Math.max(0,g.term-n);if(!g.term)g.nextDue=0;}break;
case 'research':{let t=TECH[a.key];if(!techReady(s,a.key)||s.tech.includes(a.key)||s.research<t.cost)return 'Investigación insuficiente';if(!debit(s,t.cash))return 'Capital insuficiente';s.research-=t.cost;s.tech.push(a.key);log(s,'Mejora desbloqueada: '+t.name);break}
case 'ship':if(!has(s,'depot')||!['ore','material','certified','components'].includes(a.good)||!isint(n)||n<1||n>s.inventory[a.good])return 'Necesitas centro logístico e inventario';if(!debit(s,shipmentFee(s,n)))return 'Capital insuficiente';add(s,a.good,-n);s.shipments.push({good:a.good,amount:n,arrival:s.day+3,price:{ore:110,material:280,certified:365,components:470}[a.good]});log(s,'Expedición comercial programada (3 días)');break;
case 'contract':if(s.contract)return 'Ya existe un contrato';s.contract={target:350,delivered:0,deadline:s.day+10,bonus:6000};log(s,'Contrato: entregar 350 MWh en 10 días');break;
case 'network':{let kind=a.kind,u=a.a,v=a.b;if(!Object.hasOwn(NETWORK,kind)||!adjacent(u,v,s.world.size)||s.tiles[u].terrain==='water'||s.tiles[v].terrain==='water')return 'Tramo no válido';let key=edgeKey(u,v,kind);if(s.network.some(e=>edgeKey(e.a,e.b,e.kind)===key))return 'Tramo existente';if(!debit(s,NETWORK[kind].cost))return 'Capital insuficiente';s.network.push({a:Math.min(u,v),b:Math.max(u,v),kind});log(s,NETWORK[kind].name+' · tramo construido');break}
case 'removeNetwork':{let i=s.network.findIndex(e=>edgeKey(e.a,e.b,e.kind)===edgeKey(a.a,a.b,a.kind));if(i<0)return 'Tramo inexistente';s.network.splice(i,1);break}
case 'routeShip':{let option=freightQuote(s,a.depot,a.city,a.kind);if(!option||!['ore','material','certified','components'].includes(a.good)||!isint(n)||n<1||n>option.capacity||n>s.inventory[a.good])return 'Ruta o carga no disponible';if(!debit(s,100+option.distance*n*(a.kind==='rail'?2:4)))return 'Capital insuficiente';add(s,a.good,-n);s.shipments.push({good:a.good,amount:n,arrival:s.day+option.days,price:{ore:145,material:330,certified:410,components:520}[a.good],route:a.kind,city:a.city,track:path(s,get(s,a.depot).tile,s.cities.find(c=>c.id===a.city).tile,a.kind),depart:s.day});log(s,'Expedición regional · '+NETWORK[a.kind].name);break}
case 'claim':{if(!Object.hasOwn(MISSIONS,a.key)||s.claimed.includes(a.key)||!MISSIONS[a.key].done(s))return 'Objetivo no disponible';s.claimed.push(a.key);credit(s,MISSIONS[a.key].reward);log(s,'Recompensa: '+MISSIONS[a.key].name,'success');break}
case 'upgrade':{if(!b||!ready(b)||level(s,b)>=3)return 'Mejora no disponible';if(!debit(s,Math.ceil(C[b.kind].cost*.45*level(s,b))))return 'Capital insuficiente';s.expansion.levels[b.id]=level(s,b)+1;log(s,'Instalación ampliada: '+C[b.kind].name+' · nivel '+level(s,b));break}
case 'policy':if(!Object.hasOwn(POLICY,a.key))return 'Política inválida';s.management.policy=a.key;break;
case 'course':if(s.management.training||s.management.skill>=3||s.staff<1)return 'Curso no disponible';if(!debit(s,courseCost(s)))return 'Capital insuficiente';s.management.training=s.tech.includes('digitalLearning')?2:3;log(s,'Curso de gestión iniciado');break;
case 'restoreLand':{let t=s.tiles[a.tile],m=s.management;if(!Number.isInteger(a.tile)||!t||!isint(n)||n<1||n>50||n>t.initial-t.reserve-(m.restored[a.tile]||0))return 'Cantidad de restauración inválida';if(!debit(s,n*restorationRate(s)))return 'Capital insuficiente';m.restored[a.tile]=(m.restored[a.tile]||0)+n;m.restoration+=n;log(s,'Restauración ambiental genérica: '+n+' unidades');break}
case 'workOrder':{let m=s.management;if(!b||!ready(b)||b.condition>=100||m.orders.some(o=>o.building===b.id)||(m.orders.length>=100||m.nextOrder>=MAX_COUNT))return 'Orden no disponible';m.orders.push({id:m.nextOrder++,building:b.id,due:s.day+2});log(s,'Orden programada para día '+(s.day+2));break}
case 'cancelOrder':{let m=s.management,i=m.orders.findIndex(o=>o.id===a.id);if(i<0)return 'Orden inexistente';m.orders.splice(i,1);break}
case 'auto':s.auto=!s.auto;break;
case 'close':if(!b||!ready(b)||b.kind!=='reactor'||b.enabled)return 'Detén la central antes del cierre';if(s.inventory.used>0)return 'Gestiona primero los materiales usados';if(!debit(s,10000))return 'Capital insuficiente';b.closed=true;{let r=stationRecord(s,b.id);if(r)r.project=null;}log(s,'Cierre virtual y recuperación del terreno');break;
default:return 'Acción desconocida'}return null}
function marketStep(rng){let tmp={rng},r=rand(tmp),weather=r<.12?0:r<.30?1:2;let cents=Math.round((65+rand(tmp)*50+(weather===0?12:0))*100),demand=Math.floor(120+rand(tmp)*150),material=Math.floor(205+rand(tmp)*65);return [tmp.rng,weather,cents,demand,material]}
function tick(s,nativeMarket){if(!boundedInt(s.day,MAX_DAY-1))throw Error('Límite de días alcanzado');let initial=s.cash,rev0=s.revenue,exp0=s.expense;s.day++;let step=marketStep(s.rng);if(typeof nativeMarket==='function'){try{let n=nativeMarket(s.rng,step);if(Array.isArray(n)&&n.length===5&&n.every((v,i)=>v===step[i]))step=n}catch{}}s.rng=step[0];s.weather=['Tormenta','Lluvia','Despejado'][step[1]];s.market={price:step[2]/100,demand:step[3],material:step[4]};let payroll=s.staff*(45+POLICY[s.management.policy].cost),staff=s.staff;let paid=debit(s,payroll);if(!paid){staff=0;log(s,'Nóminas pendientes; producción suspendida','warning');s.reputation=Math.max(0,s.reputation-2)}if(s.debt&&!debit(s,Math.ceil(s.debt*.0008)))log(s,'Interés impagado','warning');for(let b of s.buildings)if(!b.closed&&b.remaining>0){b.remaining--;if(!b.remaining)log(s,'Obra finalizada: '+C[b.kind].name)}
for(let sh of s.shipments.filter(x=>x.arrival<=s.day)){credit(s,sh.amount*sh.price);if(sh.route)s.routeDeliveries++;if(sh.region){s.world.exports++;s.world.exportUnits+=sh.amount;}log(s,'Expedición entregada: '+sh.amount+' '+GOODS[sh.good])}s.shipments=s.shipments.filter(x=>x.arrival>s.day);
let generated=0,sources=[],renewable=0,batteries=[],operated=[],byKind=new Map();for(let b of s.buildings){if(!byKind.has(b.kind))byKind.set(b.kind,[]);byKind.get(b.kind).push(b)}for(let kind of ['mine','plant','cert','factory','depot','lab','reactor','waste','solar','wind','battery','recycle','campus','weather','office','park','terminal','clinic','housing','computing','waterworks','workshop','port','airport','mall','robotics','academy','telecom',...Object.keys(EXPANSION18)])for(let b of byKind.get(kind)||[]){if(!active(b)||staff<C[kind].crew||(['reactor','cert','factory'].includes(kind)&&b.permit!==3))continue;staff-=C[kind].crew;if(s.auto&&b.condition<55){let cost=repairCost(s,b);if(debit(s,cost))b.condition=100}let boost=s.tech.includes('automation')?1.25:1,cap=Math.max(1,Math.floor(10*b.condition/100*boost*(1+.35*(level(s,b)-1)))),n=0;if(['mine','plant','recycle'].includes(kind))cap=Math.max(1,Math.floor(cap*(1+.1*s.management.skill)));
if(kind==='mine'){n=Math.min(cap,s.tiles[b.tile].reserve,Math.max(0,capacity(s)-stock(s)));if(n&&debit(s,n*25)){s.tiles[b.tile].reserve-=n;s.extracted+=n;add(s,'ore',n)}else n=0}
if(kind==='plant'){n=Math.min(cap,s.inventory.ore);if(n&&debit(s,n*20)){let out=Math.floor(n*.8);add(s,'ore',-n);add(s,'material',out);add(s,'tailings',n-out)}else n=0}
if(kind==='cert'){n=Math.min(cap,s.inventory.material);if(n&&debit(s,n*35)){add(s,'material',-n);add(s,'certified',n)}else n=0}
if(kind==='factory'){n=Math.min(cap,s.inventory.certified);if(n&&debit(s,n*40)){add(s,'certified',-n);add(s,'components',n)}else n=0;let m=Math.min(s.inventory.components,Math.max(1,Math.floor(cap/2)));if(m&&debit(s,m*45)){add(s,'components',-m);add(s,'fuel',m);n+=m}}
if(kind==='reactor'&&s.inventory.fuel&&debit(s,350)){add(s,'fuel',-1);add(s,'used',1);n=1;let output=money(125*b.condition/100*(1+.35*(level(s,b)-1)));generated+=output;sources.push({tile:b.tile,amount:output})}
if(kind==='waste'){n=Math.min(cap,s.inventory.used);if(n&&debit(s,n*70)){add(s,'used',-n);add(s,'stored',n)}else n=0}
if(kind==='solar'||kind==='wind'){if(debit(s,kind==='solar'?65:85)){let weather=kind==='solar'?({Despejado:1,Lluvia:.55,Tormenta:.22}[s.weather]):({Despejado:.55,Lluvia:.85,Tormenta:1}[s.weather]);let output=money((kind==='solar'?32:45)*weather*b.condition/100*(1+.35*(level(s,b)-1))*(s.tech.includes('renewables')?1.15:1));generated+=output;renewable+=output;sources.push({tile:b.tile,amount:output});n=1}}
if(kind==='battery')batteries.push(b);
if(kind==='recycle'){n=Math.min(cap,s.inventory.tailings);if(n&&debit(s,n*8)){add(s,'tailings',-n);s.expansion.recycled+=n;credit(s,n*13)}else n=0}
if(kind==='lab'&&debit(s,140)){s.research+=1+level(s,b)+(s.tech.includes('dataAnalysis')?1:0);n=1}
if(kind==='campus'&&debit(s,280)){s.research+=3+level(s,b);n=1}
if(kind==='weather'&&debit(s,90)){s.research+=level(s,b);n=1}
if(kind==='office'&&debit(s,serviceCost(s,100))){credit(s,220*level(s,b));n=1}
if(kind==='park'&&debit(s,60)){s.management.morale=clamp(s.management.morale+2*level(s,b)+(s.tech.includes('communityPlanning')?1:0),0,100);n=1}
if(kind==='clinic'&&debit(s,180)){s.management.morale=clamp(s.management.morale+3*level(s,b)+(s.tech.includes('communityPlanning')?1:0),0,100);n=1}
if(kind==='housing'&&debit(s,serviceCost(s,110))){credit(s,170*level(s,b));s.management.morale=clamp(s.management.morale+level(s,b),0,100);n=1}
if(kind==='computing'&&debit(s,320)){s.research+=4+level(s,b);n=1}
if(kind==='waterworks'&&debit(s,serviceCost(s,130))){credit(s,240*level(s,b));n=1}
if(kind==='workshop'&&debit(s,serviceCost(s,120))){credit(s,190*level(s,b));s.research+=level(s,b);n=1}
if(kind==='mall'&&debit(s,s.tech.includes('serviceDesign')?180:200)){credit(s,350*level(s,b));s.management.morale=clamp(s.management.morale+level(s,b),0,100);n=1}
if(kind==='robotics'&&debit(s,340)){s.research+=5+level(s,b);n=1}
if(kind==='academy'&&debit(s,190)){s.research+=2+level(s,b);n=1}
if(kind==='telecom'&&debit(s,serviceCost(s,150))){credit(s,280*level(s,b));s.research+=level(s,b);n=1}
if(Object.hasOwn(EXPANSION18,kind)){
 let f=EXPANSION18[kind].daily,l=level(s,b);
 if(debit(s,serviceCost(s,f.expense))){
  if(kind==='solarField'||kind==='windField'){
   let solar=kind==='solarField',weather=(solar?{Despejado:1,Lluvia:.55,Tormenta:.22}:{Despejado:.55,Lluvia:.85,Tormenta:1})[s.weather];
   let output=money((solar?62:86)*weather*b.condition/100*(1+.35*(l-1))*1.15);generated+=output;renewable+=output;sources.push({tile:b.tile,amount:output});
  }else{
   if(f.income)credit(s,f.income*l);s.research+=f.research*l;s.management.morale=clamp(s.management.morale+f.morale*l,0,100);
  }
  n=1;
 }
}
if(n){if(s.world.tenders?.active.length)operated.push(b);b.condition=money(Math.max(0,b.condition-(s.tech.includes('durability')?.45:1.2)*(s.tech.includes('training')?.8:1)*((s.world.modules[b.id]||[]).includes('service')?.8:1)*(['solar','wind','solarField','windField'].includes(kind)&&s.tech.includes('cleanMaintenance')?.75:1)));if(rand(s)<.025){b.condition=money(Math.max(0,b.condition-12));log(s,'Incidencia administrativa: '+C[kind].name,'warning')}if(b.condition<35)log(s,'Mantenimiento prioritario: '+C[kind].name,'warning')}}
urbanTick(s);for(let c of s.cities)c.demand=45+c.id*20+Math.floor(rand(s)*35)+(s.weather==='Tormenta'?15:0)+Math.min(40,Math.floor((urbanPopulation(s,c)-(1000+c.id*500))/100));for(let c of s.competitors)c.share=clamp(c.share+Math.floor(rand(s)*5)-2,10,45);s.market.price=money(s.market.price*(1-(s.competitors.reduce((n,c)=>n+c.share,0)-56)/500));rivalTick(s);s.market.price=money(s.market.price*(1-Math.max(0,s.expansion.rivals.reduce((n,r)=>n+r.capacity,0)-115)/1800));generated=money(generated);renewable=money(renewable);let charged=0,discharged=0,loss=0;let spot=money(Math.min(generated,s.market.demand)),regional=distribute(s,sources,Math.max(0,money(generated-spot)));let excess=money(generated-spot-regional);
// Almacenamiento genérico agregado. Carga con excedente; descarga solo para cubrir déficit spot.
for(let b of batteries){let q=s.expansion.charge[b.id]||0,rate=40*level(s,b);if(excess>0){let input=Math.floor(Math.min(excess,rate,(batteryLimit(s,b)-q)/.9)*100+1e-8)/100;if(input>0){let stored=money(input*.9);if(stored>0){s.expansion.charge[b.id]=money(q+stored);charged=money(charged+input);loss=money(loss+input-stored);excess=money(excess-input)}}}else if(spot<s.market.demand&&charged===0&&q>0){let output=money(Math.min(q,rate,s.market.demand-spot));s.expansion.charge[b.id]=money(q-output);spot=money(spot+output);discharged=money(discharged+output)}}
let sold=money(spot+regional),price=s.market.price*(s.tech.includes('market')?1.07:1);credit(s,spot*price+regional*price*1.12);s.regionalSold=money(s.regionalSold+regional);s.totalEnergy=money(s.totalEnergy+generated);s.totalSold=money(s.totalSold+sold);for(let [k,n] of Object.entries({renewable,charged,discharged,loss}))s.expansion[k]=money(s.expansion[k]+n);s.expansion.last={renewable,charged,discharged,loss};if(s.contract){s.contract.delivered=money(s.contract.delivered+sold);if(s.contract.delivered>=s.contract.target){credit(s,s.contract.bonus);s.contractsDone++;s.reputation=clamp(s.reputation+5,0,100);s.contract=null;log(s,'Contrato completado','success')}else if(s.day>=s.contract.deadline){s.reputation=clamp(s.reputation-8,0,100);s.contract=null;log(s,'Contrato incumplido','warning')}}stationTick(s);tenderTick(s,operated);transitTick(s,staff);groupTick(s,rev0,exp0);managementTick(s,rev0,exp0,paid);s.last={generated:money(generated),sold,regional,net:money(s.cash-initial),curtailed:excess};s.history.push({day:s.day,cash:s.cash,generated:s.last.generated,sold,price:s.market.price,net:s.last.net});s.history=s.history.slice(-90);return s}
function balance(s){return {cash:money(s.start+s.revenue-s.expense+s.loanIn-s.loanOut-s.cash),reserves:s.tiles.reduce((n,t)=>n+t.initial-t.reserve,0)-s.extracted,debt:s.loanIn-s.loanOut-s.debt,...Object.fromEntries(KEYS.map(k=>[k,s.inventory[k]-s.ledger[k]]))}}
function validate(s){try{if(!shapeLimits(s)||s.version!==VERSION||!isint(s.seed)||s.seed>4294967295||!isint(s.rng)||s.rng>4294967295||!boundedInt(s.day,MAX_DAY)||!['normal','sandbox','challenge'].includes(s.mode)||!isint(s.staff)||s.staff>120||!boundedInt(s.research)||!Array.isArray(s.tiles)||!s.world||![10,20,50,100].includes(s.world.size)||s.tiles.length!==s.world.size**2||!Array.isArray(s.buildings)||!Array.isArray(s.shipments)||!Array.isArray(s.events)||!Array.isArray(s.history)||!Array.isArray(s.tech)||!s.tech.every(k=>techReady(s,k))||new Set(s.tech).size!==s.tech.length||!boundedInt(s.nextId)||s.nextId<1)return false;for(let k of ['start','cash','revenue','expense','debt','loanIn','loanOut','extracted','totalEnergy','totalSold','reputation','contractsDone'])if(!boundedMoney(s[k])||s[k]<0)return false;if(!['Tormenta','Lluvia','Despejado'].includes(s.weather)||s.reputation>100||s.totalSold>s.totalEnergy||s.debt>150000||!s.market||!s.last||!['price','demand','material'].every(k=>Number.isFinite(s.market[k])&&s.market[k]>=0&&s.market[k]<=10000)||!['generated','sold','net','curtailed'].every(k=>boundedMoney(s.last[k]))||typeof s.auto!=='boolean')return false;if(!plain(s.inventory)||!plain(s.ledger)||!KEYS.every(k=>boundedInt(s.inventory[k])&&boundedInt(s.ledger[k]))||stock(s)>6000240)return false;if(!s.tiles.every(t=>['land','water','hill'].includes(t.terrain)&&boundedInt(t.reserve,1000000)&&boundedInt(t.initial,1000000)&&t.reserve<=t.initial))return false;let ids=new Set(),tiles=new Set();for(let b of s.buildings){if(!Object.hasOwn(C,b.kind)||(C[b.kind].requires&&!s.tech.includes(C[b.kind].requires))||!isint(b.id)||b.id===0||b.id>=s.nextId||ids.has(b.id)||!isint(b.tile)||!s.tiles[b.tile]||s.tiles[b.tile].terrain==='water'||(b.kind==='port'&&!coastal(s,b.tile))||(!b.closed&&tiles.has(b.tile))||!isint(b.remaining)||b.remaining>C[b.kind].days||!Number.isFinite(b.condition)||b.condition<0||b.condition>100||!isint(b.permit)||b.permit>3||typeof b.closed!=='boolean'||typeof b.enabled!=='boolean')return false;ids.add(b.id);if(!b.closed)tiles.add(b.tile)}if(!s.shipments.every(x=>['ore','material','certified','components'].includes(x.good)&&boundedInt(x.amount,MAX_COUNT)&&x.amount>0&&boundedInt(x.arrival,MAX_DAY+10000)&&x.arrival>s.day&&x.arrival<=s.day+10000&&Number.isFinite(x.price)&&x.price>0&&x.price<=10000))return false;if(s.contract!==null&&(!plain(s.contract)||s.contract.target!==350||!boundedMoney(s.contract.delivered)||s.contract.delivered<0||!boundedInt(s.contract.deadline,MAX_DAY+10)||s.contract.deadline<=s.day||s.contract.deadline>s.day+10||s.contract.bonus!==6000))return false;if(!Array.isArray(s.network)||!Array.isArray(s.cities)||s.cities.length!==3||!Array.isArray(s.claimed)||s.claimed.length>Object.keys(MISSIONS).length||!boundedInt(s.routeDeliveries)||!Number.isFinite(s.regionalSold)||s.regionalSold<0||s.regionalSold>s.totalSold||!Number.isFinite(s.last.regional)||s.last.regional<0||s.last.regional>s.last.sold||!Array.isArray(s.competitors)||s.competitors.length!==2)return false;let edges=new Set();for(let e of s.network){let k=edgeKey(e.a,e.b,e.kind);if(!Object.hasOwn(NETWORK,e.kind)||!adjacent(e.a,e.b,s.world.size)||s.tiles[e.a].terrain==='water'||s.tiles[e.b].terrain==='water'||edges.has(k))return false;edges.add(k)}let cityTiles=new Set();for(let c of s.cities){if(!isint(c.id)||c.id<1||c.id>3||!isint(c.tile)||!s.tiles[c.tile]||s.tiles[c.tile].terrain==='water'||cityTiles.has(c.tile)||(typeof c.name!=='string'||c.name.length>160)||!Number.isFinite(c.demand)||c.demand<0||!Number.isFinite(c.sold)||c.sold<0||c.sold>c.demand||tiles.has(c.tile))return false;cityTiles.add(c.tile)}if(new Set(s.cities.map(c=>c.id)).size!==3||new Set(s.claimed).size!==s.claimed.length||!s.claimed.every(k=>Object.hasOwn(MISSIONS,k))||!s.competitors.every(c=>typeof c.name==='string'&&c.name.length<=160&&Number.isFinite(c.share)&&c.share>=10&&c.share<=45)||!s.shipments.every(x=>!x.route||( ['road','rail'].includes(x.route)&&s.cities.some(c=>c.id===x.city))))return false;if(!validateV4(s)||!validateV5(s)||!validateV6(s)||!validateGroup(s)||!validateCampaign(s)||!validateTenders(s)||!validateTransit(s)||!validateStations(s))return false;return Object.values(balance(s)).every(n=>n===0)&&s.events.every(e=>boundedInt(e.day,s.day)&&typeof e.msg==='string'&&e.msg.length<=512&&['info','warning','success'].includes(e.type))&&s.history.every((h,i)=>plain(h)&&boundedInt(h.day,s.day)&&(!i||h.day===s.history[i-1].day+1)&&['cash','generated','sold','price'].every(k=>boundedMoney(h[k])&&h[k]>=0)&&h.sold<=h.generated+(s.expansion.discharged||0)&&boundedMoney(h.net))}catch{return false}}
function validateV4(s){let x=s.expansion,byId=new Map(s.buildings.map(b=>[String(b.id),b]));if(!plain(x)||!plain(x.charge)||!plain(x.levels)||!plain(x.last)||!Array.isArray(x.rivals)||x.rivals.length!==2)return false;const nonneg=n=>boundedMoney(n)&&n>=0;for(let k of ['renewable','charged','discharged','loss','recycled'])if(!nonneg(x[k]))return false;for(let k of ['renewable','charged','discharged','loss'])if(!nonneg(x.last[k])||x.last[k]>x[k])return false;for(let [id,l] of Object.entries(x.levels))if(!byId.has(id)||!Number.isInteger(l)||l<2||l>3)return false;for(let [id,q] of Object.entries(x.charge)){let b=byId.get(id);if(!b||b.kind!=='battery'||!ready(b)||!nonneg(q)||q>batteryLimit(s,b))return false}if(money(x.charged-x.discharged-x.loss-batteryStock(s))!==0||x.renewable>s.totalEnergy||x.discharged>s.totalSold)return false;if(money(s.last.generated+x.last.discharged-s.last.sold-x.last.charged-s.last.curtailed)!==0)return false;return x.rivals.every((r,i)=>typeof r.name==='string'&&r.name.length<=160&&['cash','capacity','sold','revenue','expense'].every(k=>nonneg(r[k]))&&r.capacity<=160&&r.sold<=r.capacity&&money((i===0?150000:120000)+r.revenue-r.expense-r.cash)===0)}
function validateV5(s){let m=s.management;if(!m||!Object.hasOwn(POLICY,m.policy)||!isint(m.skill)||m.skill>3||!isint(m.training)||m.training>3||m.courses!==m.skill||!isint(m.morale)||m.morale>100||!isint(m.restoration)||!plain(m.restored)||!Array.isArray(m.history)||m.history.length>90||!Array.isArray(m.orders)||m.orders.length>100||!isint(m.completed)||!boundedInt(m.nextOrder)||m.nextOrder<1)return false;let total=0;for(let [k,n] of Object.entries(m.restored)){let i=Number(k),t=s.tiles[i];if(!isint(i)||String(i)!==k||!t||!isint(n)||n>t.initial-t.reserve)return false;total+=n}if(total!==m.restoration)return false;let ids=new Set(),buildings=new Set(),buildingIds=new Set(s.buildings.map(b=>b.id));for(let o of m.orders){if(!isint(o.id)||o.id<1||o.id>=m.nextOrder||ids.has(o.id)||buildings.has(o.building)||!buildingIds.has(o.building)||!isint(o.due)||o.due<=s.day||o.due>s.day+2)return false;ids.add(o.id);buildings.add(o.building)}return m.history.every((h,i)=>isint(h.day)&&h.day<=s.day&&(!i||h.day===m.history[i-1].day+1)&&['income','expense','cash'].every(k=>boundedMoney(h[k])&&h[k]>=0)&&isint(h.morale)&&h.morale<=100&&isint(h.impact));}
function load(raw){let s=parseSave(raw);if(!shapeLimits(s))throw Error('Partida inválida o demasiado grande');if(s?.version===2){s.version=3;initExpansion(s)}if(s?.version===3){s.version=4;initV4(s)}if(s?.version===4){s.version=5;initV5(s)}if(s?.version===5){s.version=6;initV6(s)}if(!validate(s))throw Error('Partida inválida o incompatible');return s}function genericEnergy(p,h,e){if(![p,h,e].every(Number.isFinite)||p<0||h<0||e<0||e>1)throw Error('Valores inválidos');let input=p*h;if(!Number.isFinite(input))throw Error('Valor demasiado grande');return {input,useful:input*e,loss:input*(1-e)}}
function genericHeat(m,c,d){if(![m,c,d].every(Number.isFinite)||m<0||c<0||d<0)throw Error('Valores inválidos');let q=m*c*d;if(!Number.isFinite(q))throw Error('Resultado fuera de rango');return q}function genericOhm(v,r){if(![v,r].every(Number.isFinite)||v<0||r<=0)throw Error('Valores inválidos');let current=v/r,power=v*current;if(!Number.isFinite(current)||!Number.isFinite(power))throw Error('Resultado fuera de rango');return {current,power}}
// The live game commits a new state only after validation. The caller retains
// its original state on a refused action, exception or invalid result.
function transaction(s,operation){
 const next=JSON.parse(JSON.stringify(s));
 const error=operation(next);
 if(typeof error==='string')return {state:s,error};
 if(!validate(next))throw Error('Operación revertida: estado inconsistente');
 return {state:next,error:null};
}
const api={freightQuote,STATION_THEMES,STATION_PROJECTS,stationDashboard,stationTheme,stationCount,PASSENGER_MODES,passengerQuote,transitOffers,urbanDashboard,CIVIC_SERVICES,tenderOffers,cityDistance,CAMPAIGNS,startCampaign,campaignProgress,maintenanceQuote,FIRMS,urbanPopulation,scenario,repairCost,courseCost,assetStatus,shipmentProgress,TRANSPORT,exportQuote,coastal,serviceCost,logisticsKind,techReady,restorationRate,shipmentFee,transaction,marketStep,REGIONS,biome,advice,fluid,material,POLICY,impact,landImpact,forecast,mechanics,statistics,level,batteryCapacity,batteryStock,genericHeat,genericOhm,VERSION,SIZE,C,TECH,NETWORK,MISSIONS,path,freightOptions,missionProgress,GOODS,KEYS,create,act,tick,validate,load,save:JSON.stringify,balance,capacity,stock,crewUsed,genericEnergy};if(typeof module!=='undefined')module.exports=api;else {root.AtomicGrid=api;root.AtomicGridWorkerSource="("+initAtomicGrid.toString()+")(self);";}
})(globalThis);
