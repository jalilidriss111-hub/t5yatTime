// ===== ملف بيانات السيارات =====
// hp/kg/vmax/z100: المواصفات. drive: F جر أمامي، A رباعي.
// grip: تماسك العجلات | stab: ثبات المؤخرة (قليل = تزلق) | turn: سرعة استجابة المقود | brake: قوة الفرملة (g)
const CARS=[
{id:'polo',name:'Polo 2012 1.4 MPI',hp:85,kg:1070,vmax:177,z100:11.9,drive:'F',grip:.92,stab:.65,turn:7,brake:.92,price:0,tag:'سهلة ومتوازنة'},
{id:'picanto',name:'Kia Picanto 2016 1.2',hp:86,kg:885,vmax:171,z100:11.4,drive:'F',grip:.90,stab:.42,turn:9.5,brake:.90,price:9000,tag:'خفيفة ورشيقة في المدينة، لا تثبت في السرعات العالية',bump:.7,R:.29,cyl:4,pitch:1.1},
{id:'logan',name:'Renault Logan',hp:75,kg:1090,vmax:162,z100:13.0,drive:'F',grip:.80,stab:.38,turn:4.5,brake:.80,price:15000,tag:'ثقيلة، تميل وتنزلق',bump:.5},
{id:'duster',name:'Renault Duster',hp:110,kg:1340,vmax:168,z100:11.8,drive:'A',grip:.85,stab:.55,turn:4.2,brake:.84,price:28000,tag:'قوية على التراب، بطيئة في المناورة',rough:1},
{id:'doblo',name:'Fiat Doblò 2024 1.6 HDi',hp:92,kg:1400,vmax:163,z100:13.8,drive:'F',grip:.84,stab:.55,turn:4.0,brake:.84,price:32000,tag:'نفعية واسعة، عزم جيد وتميل في المنعطفات',R:.33,cyl:4,pitch:.72,tc:1},
{id:'p208',name:'Peugeot 208',hp:92,kg:980,vmax:185,z100:10.9,drive:'F',grip:.98,stab:.66,turn:9,brake:1.02,price:38000,tag:'خفيفة ورشيقة في الانعطاف'},
{id:'megane',name:'Mégane Coupé',hp:130,kg:1275,vmax:200,z100:9.0,drive:'F',grip:.95,stab:.70,turn:5.8,brake:.92,price:52000,tag:'عزم قوي ومقود ثقيل'},
{id:'golf6',name:'Golf 6 GTD',hp:170,kg:1340,vmax:220,z100:8.1,drive:'F',grip:1.04,stab:.84,turn:7.2,brake:1.06,price:68000,tag:'ديزل رياضي وعزم قوي',R:.315,cyl:4,pitch:.8,tc:1},
{id:'golf7',name:'Golf 7',hp:150,kg:1290,vmax:216,z100:8.6,drive:'F',grip:1.03,stab:.84,turn:7,brake:1.05,price:70000,tag:'متوازنة وثابتة'},
{id:'clio',name:'Clio RS 200',hp:200,kg:1204,vmax:230,z100:6.7,drive:'F',grip:1.10,stab:.40,turn:10,brake:1.08,price:85000,tag:'حادة في المنعطفات، ومؤخرتها تنزلق',bump:1},
{id:'a6',name:'Audi A6 3.0 TDI',hp:224,kg:1780,vmax:245,z100:7.1,drive:'A',grip:1.00,stab:.95,turn:4.6,brake:.98,price:110000,tag:'شديدة الثبات وثقيلة'},
{id:'golfr',name:'Golf R 2025',hp:333,kg:1550,vmax:270,z100:4.6,drive:'A',grip:1.16,stab:.92,turn:8.5,brake:1.15,price:195000,tag:'سريعة وسهلة التحكم'},
{id:'rs3',name:'Audi RS3',hp:400,kg:1570,vmax:280,z100:3.8,drive:'A',grip:1.20,stab:.80,turn:8.8,brake:1.18,price:220000,tag:'خارقة القوة وتحتاج إلى تركيز'},
{id:'hilux',name:'Toyota Hilux 2014',hp:171,kg:1950,vmax:175,z100:11.9,drive:'A',grip:.88,stab:.58,turn:3.8,brake:.82,price:60000,tag:'متينة وقوية على التراب، فاحذر المنعطفات السريعة',rough:1,R:.38,cyl:4,pitch:.75,tc:1},
{id:'master',name:'Renault Master 2013',hp:125,kg:2100,vmax:148,z100:15.0,drive:'F',grip:.78,stab:.34,turn:3.0,brake:.74,price:45000,tag:'عزم مبكر، بطيئة وتميل كثيرًا',bump:.8,R:.34,cyl:4,pitch:.7,tc:1},
{id:'octavia',name:'Škoda Octavia 2.0 TDI',hp:150,kg:1410,vmax:220,z100:8.5,drive:'F',grip:1.02,stab:.90,turn:6.2,brake:1.02,price:80000,tag:'متوازنة وثابتة على الطريق السريع',pitch:.8,tc:1},
{id:'tiguan',name:'VW Tiguan 2024',hp:150,kg:1677,vmax:207,z100:9.4,drive:'A',grip:.97,stab:.82,turn:4.8,brake:.98,price:125000,tag:'عائلية مريحة',R:.36,pitch:.8,tc:1},
{id:'e50',name:'Mercedes E50 AMG 1996',hp:347,kg:1680,vmax:250,z100:6.2,drive:'R',grip:1.04,stab:.46,turn:5.4,brake:.96,price:150000,tag:'دفع خلفي وصوت V8، تنزلق بسهولة',cyl:8,pitch:.55},
{id:'elantra',name:'Hyundai Elantra N 2024',hp:280,kg:1445,vmax:250,z100:5.3,drive:'F',grip:1.17,stab:.86,turn:10.5,brake:1.15,price:175000,tag:'استجابة فورية وعادم رياضي مفرقع',pops:1,tc:1,pitch:1.05}
];

// أماكن الأضواء لكل سيارة: [البعد عن الوسط، الارتفاع، العرض، الطول] بالمتر + ارتفاع اللوحة أمام/خلف
const LAMPS={
 picanto:{h:[.56,.82,.26,.15],t:[.65,.86,.14,.22],pf:.55,pr:.55},
 doblo:{h:[.66,.95,.26,.13],t:[.78,1.03,.11,.40],pf:.59,pr:.88},
 polo:{h:[.58,.67,.30,.13],t:[.63,.86,.22,.22],pf:.47,pr:.51},
 logan:{h:[.62,.76,.32,.13],t:[.68,.95,.19,.30],pf:.55,pr:.66},
 p208:{h:[.61,.75,.28,.13],t:[.65,.80,.30,.14],pf:.50,pr:.50},
 golf6:{h:[.59,.70,.32,.13],t:[.68,.89,.26,.16],pf:.45,pr:.63},
 golf7:{h:[.60,.63,.36,.12],t:[.58,.80,.34,.12],pf:.45,pr:.43},
 megane:{h:[.62,.72,.32,.14],t:[.57,.91,.34,.14],pf:.48,pr:.53},
 duster:{h:[.56,.79,.30,.15],t:[.66,1.0,.16,.28],pf:.55,pr:.85},
 clio:{h:[.60,.77,.34,.13],t:[.60,.88,.32,.12],pf:.45,pr:.455},
 a6:{h:[.63,.70,.32,.13],t:[.66,.875,.29,.13],pf:.49,pr:.88},
 golfr:{h:[.60,.70,.36,.09],t:[.60,.88,.36,.11],pf:.50,pr:.50},
 rs3:{h:[.62,.69,.32,.11],t:[.66,.86,.30,.10],pf:.45,pr:.55},
 octavia:{h:[.65,.74,.30,.12],t:[.63,.90,.34,.13],pf:.48,pr:.85},
 master:{h:[.69,.90,.22,.34],t:[.82,.88,.11,.46],pf:.47,pr:.72},
 tiguan:{h:[.62,.89,.34,.11],t:[.62,1.03,.32,.12],pf:.55,pr:.82},
 elantra:{h:[.62,.69,.34,.08],t:[.61,.84,.32,.10],pf:.45,pr:.53},
 e50:{h:[.62,.68,.34,.17],t:[.62,.76,.32,.14],pf:.40,pr:.78},
 hilux:{h:[.63,.95,.22,.13],t:[.74,.98,.11,.24],pf:.83,pr:.70}};
