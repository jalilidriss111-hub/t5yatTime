'use strict';
// ===== الكاميرا الداخلية: تُحمَّل عند أول استعمال فقط =====
var INTERIORS={};
const CAB=(()=>{
const cache={},HAVE=['picanto','doblo','golfr','polo','logan','duster','p208','megane','golf6','golf7','clio','a6','rs3','hilux','master','octavia','tiguan','e50','elantra'];
// حواف زجاج المرايا مقيسة من موديل كل سيارة [خلفية، جهة السائق، جهة الراكب]؛ null = الموديل ما فيهش مرآة
const GLASS={
 picanto:[null,[[0.938,1.057,0.521],[0.926,1.091,0.523],[0.898,1.108,0.528],[0.783,1.113,0.55],[0.761,1.1,0.554],[0.754,1.057,0.555],[0.761,1.004,0.554],[0.781,0.996,0.55],[0.869,0.998,0.534],[0.932,1.012,0.522]],[[-0.761,1.091,0.55],[-0.773,1.11,0.548],[-0.898,1.113,0.524],[-0.926,1.098,0.519],[-0.941,1.057,0.516],[-0.941,1.013,0.516],[-0.913,0.997,0.521],[-0.767,0.997,0.549],[-0.758,1.052,0.55]]],
 a6:[null,[[1.015,1.047,0.613],[0.996,1.082,0.62],[0.984,1.094,0.624],[0.923,1.111,0.647],[0.883,1.115,0.661],[0.834,1.114,0.68],[0.829,1.101,0.682],[0.85,1.015,0.675],[0.861,1.01,0.671],[0.928,1.013,0.646],[1.001,1.023,0.619],[1.011,1.029,0.615]],[[-0.84,1.114,0.677],[-0.915,1.11,0.649],[-0.979,1.094,0.625],[-0.993,1.083,0.62],[-1.012,1.05,0.614],[-1.007,1.027,0.616],[-0.981,1.02,0.626],[-0.902,1.011,0.655],[-0.87,1.01,0.667],[-0.85,1.017,0.675],[-0.836,1.067,0.679],[-0.834,1.105,0.679]]],
 clio:[[[0.105,1.303,0.286],[0.095,1.317,0.284],[0.033,1.318,0.283],[-0.033,1.318,0.283],[-0.095,1.317,0.284],[-0.104,1.309,0.285],[-0.105,1.281,0.29],[-0.099,1.268,0.292],[-0.062,1.265,0.292],[0.062,1.265,0.292],[0.099,1.268,0.292],[0.104,1.274,0.291]],[[0.954,1.097,0.426],[0.928,1.106,0.436],[0.846,1.111,0.468],[0.816,1.106,0.479],[0.811,1.08,0.48],[0.828,0.998,0.471],[0.844,0.985,0.465],[0.882,0.986,0.45],[0.916,0.994,0.437],[0.933,1.005,0.431],[0.954,1.041,0.424],[0.96,1.067,0.423]],[[-0.812,1.1,0.48],[-0.82,1.108,0.478],[-0.889,1.111,0.451],[-0.948,1.101,0.428],[-0.96,1.088,0.423],[-0.959,1.066,0.423],[-0.936,1.008,0.43],[-0.916,0.994,0.437],[-0.882,0.986,0.45],[-0.844,0.985,0.465],[-0.832,0.99,0.469],[-0.817,1.036,0.476]]],
 duster:[null,[[0.952,1.106,0.603],[0.935,1.13,0.609],[0.906,1.145,0.619],[0.838,1.155,0.643],[0.808,1.143,0.653],[0.8,1.106,0.655],[0.802,1.038,0.654],[0.821,1.021,0.647],[0.892,1.021,0.623],[0.94,1.031,0.606],[0.952,1.053,0.603]],[[-0.811,1.131,0.661],[-0.842,1.14,0.651],[-0.883,1.135,0.637],[-0.903,1.13,0.631],[-0.94,1.112,0.618],[-0.954,1.087,0.614],[-0.951,1.033,0.615],[-0.935,1.018,0.62],[-0.884,1.011,0.637],[-0.83,1.011,0.655],[-0.808,1.028,0.662],[-0.804,1.095,0.663]]],
 e50:[[[0.114,1.283,0.401],[0.104,1.319,0.399],[0.093,1.326,0.399],[0.02,1.328,0.399],[-0.055,1.328,0.399],[-0.091,1.326,0.399],[-0.11,1.298,0.4],[-0.111,1.273,0.401],[-0.099,1.267,0.401],[-0.034,1.253,0.401],[0.041,1.253,0.401],[0.101,1.267,0.401]],[[0.995,1.05,0.606],[0.978,1.062,0.612],[0.857,1.062,0.65],[0.829,1.059,0.659],[0.824,1.052,0.66],[0.827,1.03,0.658],[0.841,0.979,0.65],[0.851,0.953,0.645],[0.858,0.95,0.642],[0.935,0.957,0.618],[0.988,0.966,0.602],[0.996,1.0,0.602]],[[-0.824,1.052,0.66],[-0.833,1.06,0.657],[-0.871,1.062,0.645],[-0.98,1.062,0.611],[-0.991,1.051,0.606],[-0.991,0.976,0.601],[-0.988,0.967,0.602],[-0.96,0.96,0.61],[-0.899,0.953,0.629],[-0.855,0.95,0.643],[-0.847,0.956,0.646],[-0.825,1.031,0.658]]],
 golf6:[[[-0.082,1.291,0.315],[-0.088,1.257,0.315],[-0.086,1.253,0.315],[-0.081,1.252,0.315],[-0.063,1.25,0.315],[-0.025,1.249,0.315],[0.011,1.249,0.315],[0.049,1.25,0.315],[0.067,1.252,0.315],[0.072,1.253,0.315],[0.073,1.257,0.315],[0.069,1.287,0.315],[0.068,1.291,0.315],[0.063,1.292,0.315],[0.046,1.294,0.315],[0.011,1.295,0.315],[-0.025,1.295,0.315],[-0.06,1.294,0.315],[-0.077,1.292,0.315]],[[0.834,1.022,0.503],[0.834,0.984,0.503],[0.837,0.962,0.503],[0.842,0.952,0.503],[0.85,0.946,0.503],[0.863,0.943,0.503],[0.905,0.945,0.503],[0.94,0.948,0.503],[0.958,0.95,0.503],[0.974,0.953,0.503],[0.984,0.96,0.503],[1.012,0.983,0.503],[1.016,0.996,0.503],[0.996,1.016,0.503],[0.979,1.03,0.503],[0.961,1.039,0.503],[0.942,1.046,0.503],[0.917,1.054,0.503],[0.89,1.059,0.503],[0.863,1.063,0.503],[0.851,1.061,0.503],[0.842,1.056,0.503],[0.837,1.049,0.503]],[[-0.978,1.039,0.492],[-0.996,1.03,0.492],[-1.013,1.016,0.492],[-1.033,0.996,0.492],[-1.029,0.983,0.492],[-1.001,0.96,0.492],[-0.991,0.953,0.492],[-0.975,0.95,0.492],[-0.958,0.948,0.492],[-0.922,0.945,0.492],[-0.881,0.943,0.492],[-0.868,0.946,0.492],[-0.86,0.952,0.492],[-0.855,0.962,0.492],[-0.852,0.984,0.492],[-0.852,1.022,0.492],[-0.856,1.049,0.492],[-0.86,1.056,0.492],[-0.868,1.061,0.492],[-0.881,1.063,0.492],[-0.908,1.059,0.492],[-0.934,1.054,0.492],[-0.959,1.046,0.492]]],
 golf7:[[[0.114,1.173,0.278],[0.106,1.184,0.278],[-0.12,1.184,0.278],[-0.13,1.167,0.278],[-0.12,1.142,0.278],[-0.0,1.137,0.278],[0.104,1.142,0.278],[0.114,1.158,0.278]],[[0.978,0.937,0.441],[0.963,0.958,0.45],[0.926,0.974,0.471],[0.846,0.987,0.513],[0.825,0.974,0.524],[0.825,0.906,0.518],[0.84,0.873,0.507],[0.9,0.873,0.476],[0.953,0.887,0.449],[0.975,0.911,0.44]],[[-0.829,0.985,0.534],[-0.846,0.989,0.525],[-0.919,0.976,0.485],[-0.965,0.956,0.459],[-0.983,0.937,0.448],[-0.975,0.912,0.451],[-0.951,0.887,0.461],[-0.914,0.877,0.48],[-0.852,0.869,0.512],[-0.838,0.906,0.523]]],
 hilux:[null,[[0.981,1.264,0.972],[0.972,1.309,0.977],[0.951,1.323,0.984],[0.892,1.333,1.003],[0.836,1.331,1.021],[0.811,1.308,1.028],[0.795,1.255,1.031],[0.793,1.187,1.029],[0.824,1.18,1.019],[0.926,1.183,0.986],[0.975,1.201,0.971]],[[-0.801,1.235,1.031],[-0.813,1.302,1.029],[-0.831,1.323,1.024],[-0.856,1.331,1.017],[-0.915,1.333,0.998],[-0.964,1.321,0.982],[-0.983,1.305,0.975],[-0.993,1.245,0.97],[-0.987,1.206,0.97],[-0.959,1.188,0.978],[-0.895,1.179,0.998],[-0.812,1.177,1.025],[-0.799,1.201,1.03]]],
 logan:[[[0.106,1.462,0.459],[0.092,1.464,0.456],[-0.006,1.465,0.439],[-0.088,1.464,0.424],[-0.102,1.462,0.422],[-0.105,1.455,0.423],[-0.106,1.426,0.428],[-0.096,1.417,0.431],[-0.035,1.416,0.442],[0.036,1.416,0.455],[0.096,1.417,0.465],[0.108,1.426,0.466]],[[1.041,1.105,0.636],[1.036,1.132,0.639],[1.021,1.157,0.644],[1.002,1.171,0.652],[0.964,1.183,0.666],[0.894,1.188,0.692],[0.88,1.146,0.696],[0.884,1.067,0.693],[0.904,1.049,0.685],[0.949,1.049,0.669],[1.024,1.058,0.642],[1.038,1.073,0.637]],[[-0.878,1.109,0.69],[-0.894,1.16,0.684],[-0.91,1.188,0.679],[-0.936,1.187,0.67],[-0.985,1.178,0.652],[-1.015,1.161,0.641],[-1.036,1.129,0.633],[-1.038,1.089,0.631],[-1.019,1.059,0.638],[-0.958,1.05,0.66],[-0.901,1.05,0.68],[-0.881,1.067,0.688]]],
 master:[[[0.225,1.583,1.236],[0.221,1.594,1.234],[0.207,1.597,1.234],[0.153,1.599,1.233],[0.087,1.599,1.233],[0.025,1.597,1.234],[0.016,1.589,1.235],[0.015,1.561,1.24],[0.021,1.548,1.242],[0.088,1.544,1.242],[0.207,1.546,1.242],[0.224,1.554,1.241]],[[1.074,1.377,1.376],[1.048,1.386,1.386],[0.966,1.391,1.418],[0.936,1.386,1.429],[0.931,1.36,1.43],[0.948,1.278,1.421],[0.964,1.265,1.415],[1.002,1.266,1.4],[1.036,1.274,1.387],[1.053,1.285,1.381],[1.074,1.321,1.374],[1.08,1.347,1.373]],[[-0.692,1.38,1.43],[-0.7,1.388,1.428],[-0.769,1.391,1.401],[-0.828,1.381,1.378],[-0.84,1.368,1.373],[-0.839,1.346,1.373],[-0.816,1.288,1.38],[-0.796,1.274,1.387],[-0.762,1.266,1.4],[-0.724,1.265,1.415],[-0.712,1.27,1.419],[-0.697,1.316,1.426]]],
 megane:[[[0.099,1.248,0.335],[0.096,1.26,0.334],[0.086,1.267,0.332],[0.048,1.269,0.324],[-0.043,1.269,0.306],[-0.079,1.267,0.299],[-0.091,1.259,0.297],[-0.096,1.236,0.298],[-0.095,1.228,0.298],[-0.086,1.222,0.301],[0.09,1.222,0.335],[0.1,1.231,0.336]],[[0.992,1.031,0.527],[0.964,1.053,0.538],[0.923,1.065,0.554],[0.884,1.071,0.569],[0.842,1.066,0.585],[0.834,1.047,0.589],[0.835,0.986,0.587],[0.84,0.961,0.585],[0.853,0.951,0.579],[0.883,0.95,0.568],[0.97,0.962,0.534],[0.994,0.972,0.525]],[[-0.832,1.047,0.579],[-0.847,1.069,0.573],[-0.883,1.071,0.559],[-0.92,1.065,0.544],[-0.961,1.053,0.528],[-0.987,1.036,0.518],[-0.993,0.979,0.515],[-0.987,0.966,0.517],[-0.881,0.95,0.559],[-0.851,0.951,0.571],[-0.839,0.96,0.576],[-0.832,1.007,0.579]]],
 octavia:[[[0.113,1.296,0.47],[0.094,1.303,0.47],[-0.033,1.304,0.47],[-0.082,1.303,0.47],[-0.108,1.299,0.47],[-0.11,1.287,0.47],[-0.104,1.274,0.471],[-0.086,1.267,0.471],[-0.029,1.264,0.471],[0.03,1.264,0.471],[0.088,1.267,0.471],[0.107,1.274,0.471]],[[1.0,1.094,0.637],[0.989,1.103,0.64],[0.949,1.118,0.653],[0.896,1.128,0.67],[0.868,1.128,0.678],[0.848,1.119,0.684],[0.846,1.109,0.684],[0.86,1.041,0.676],[0.878,1.006,0.668],[0.931,1.004,0.652],[0.975,1.011,0.639],[0.997,1.053,0.635]],[[-0.845,1.115,0.684],[-0.864,1.13,0.679],[-0.895,1.128,0.67],[-0.948,1.118,0.653],[-0.988,1.103,0.64],[-0.999,1.094,0.637],[-0.996,1.053,0.635],[-0.978,1.012,0.638],[-0.93,1.004,0.652],[-0.875,1.006,0.669],[-0.864,1.019,0.673],[-0.854,1.058,0.678]]],
 p208:[null,[[0.992,1.042,0.766],[0.945,1.07,0.79],[0.867,1.082,0.824],[0.818,1.07,0.842],[0.798,1.042,0.846],[0.798,0.955,0.833],[0.829,0.929,0.816],[0.867,0.925,0.801],[0.923,0.925,0.777],[0.989,0.962,0.756],[1.0,1.004,0.758]],[[-0.794,1.043,0.985],[-0.815,1.07,0.963],[-0.865,1.083,0.909],[-0.909,1.072,0.859],[-0.987,1.043,0.769],[-0.999,1.004,0.752],[-0.992,0.964,0.757],[-0.948,0.928,0.804],[-0.894,0.925,0.864],[-0.827,0.931,0.939],[-0.794,0.964,0.979]]],
 polo:[[[0.134,1.258,0.283],[0.132,1.273,0.281],[0.128,1.278,0.28],[-0.047,1.278,0.258],[-0.101,1.277,0.251],[-0.106,1.264,0.251],[-0.107,1.256,0.252],[-0.107,1.239,0.253],[-0.104,1.227,0.254],[0.092,1.227,0.28],[0.13,1.228,0.284],[0.134,1.241,0.284]],[[0.944,0.999,0.48],[0.9,1.017,0.494],[0.861,1.025,0.505],[0.814,1.024,0.518],[0.809,1.017,0.519],[0.81,0.994,0.517],[0.817,0.956,0.513],[0.828,0.929,0.508],[0.865,0.927,0.498],[0.911,0.935,0.485],[0.929,0.942,0.48],[0.937,0.954,0.479]],[[-0.813,1.024,0.518],[-0.86,1.025,0.505],[-0.899,1.017,0.494],[-0.939,1.003,0.481],[-0.943,0.997,0.48],[-0.941,0.969,0.479],[-0.931,0.945,0.48],[-0.901,0.933,0.488],[-0.864,0.927,0.498],[-0.826,0.93,0.509],[-0.815,0.961,0.513],[-0.807,1.01,0.519]]],
 rs3:[[[0.11,1.26,0.395],[0.03,1.265,0.373],[-0.012,1.265,0.361],[-0.091,1.26,0.339],[-0.111,1.258,0.333],[-0.108,1.224,0.334],[-0.087,1.213,0.34],[-0.063,1.211,0.346],[0.045,1.209,0.377],[0.085,1.212,0.388],[0.102,1.217,0.393],[0.11,1.23,0.395]],[[0.984,1.038,0.43],[0.92,1.067,0.452],[0.877,1.077,0.466],[0.841,1.079,0.477],[0.827,1.069,0.48],[0.827,1.056,0.479],[0.841,0.983,0.47],[0.856,0.97,0.465],[0.913,0.965,0.447],[0.942,0.969,0.439],[0.982,0.991,0.428],[0.989,1.026,0.428]],[[-0.826,1.06,0.48],[-0.85,1.079,0.474],[-0.874,1.077,0.466],[-0.924,1.066,0.45],[-0.984,1.037,0.43],[-0.988,1.025,0.428],[-0.983,0.998,0.428],[-0.976,0.986,0.429],[-0.942,0.969,0.438],[-0.907,0.965,0.449],[-0.858,0.969,0.464],[-0.84,0.983,0.47]]],
 tiguan:[[[0.116,1.392,0.523],[0.104,1.399,0.523],[-0.096,1.399,0.523],[-0.108,1.392,0.523],[-0.106,1.365,0.523],[-0.092,1.356,0.523],[0.098,1.356,0.523],[0.114,1.365,0.523]],[[1.02,1.177,0.577],[0.962,1.205,0.598],[0.892,1.221,0.623],[0.848,1.223,0.638],[0.83,1.211,0.644],[0.834,1.164,0.639],[0.852,1.118,0.63],[0.867,1.097,0.623],[0.895,1.089,0.613],[1.005,1.106,0.576],[1.015,1.115,0.574],[1.024,1.153,0.573]],[[-0.831,1.224,0.642],[-0.921,1.214,0.61],[-0.98,1.194,0.588],[-1.011,1.177,0.576],[-1.015,1.152,0.573],[-1.007,1.117,0.573],[-0.996,1.106,0.576],[-0.933,1.094,0.597],[-0.873,1.089,0.617],[-0.856,1.095,0.624],[-0.828,1.146,0.637],[-0.817,1.198,0.644]]],
};
// مروحة مثلثات من حواف الزجاج
const fan=P=>{const c=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);return P.flatMap((p,i)=>[...c,...p,...P[(i+1)%P.length]]);};
const spin={t:0,k:0,hold:0};let C=null,busy=false,yaw=0,pitch=0,drag=null,cyl,ball,hand,knob,frame=0,lastGear=1,shiftT=-1,sc1,sc2,prevCam=0;
const SKIN=[.72,.52,.4],SLEEVE=[.11,.13,.19],CUFF=[.07,.08,.12],JEAN=[.12,.17,.27],BLK=[.05,.05,.06],CHR=[.55,.57,.6];
const P3=(M,p)=>[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];
const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const basis=(X,Y,Z,p)=>new Float32Array([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,p[0],p[1],p[2],1]);
function axisRot(a,t){const[x,y,z]=a,c=Math.cos(t),s=Math.sin(t),k=1-c;
 return new Float32Array([c+x*x*k,y*x*k+z*s,z*x*k-y*s,0,x*y*k-z*s,c+y*y*k,z*y*k+x*s,0,x*z*k+y*s,y*z*k-x*s,c+z*z*k,0,0,0,0,1]);}
// أنبوب مخروطي من a إلى b
function tube(B,a,b,r1,r2,col,n){const d=vnorm(vsub(b,a)),u=vnorm(vcross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),v=vcross(d,u);n=n||8;
 const ring=(p,r,k)=>{const t=k/n*6.2832;return add(add(p,u,Math.cos(t)*r),v,Math.sin(t)*r);};
 for(let k=0;k<n;k++)B.quad(ring(a,r1,k),ring(a,r1,k+1),ring(b,r2,k+1),ring(b,r2,k),col,23);}
function sphere(B,c,r,col){const p=(i,j)=>{const a=i/6*3.1416-1.5708,b=j/8*6.2832;return[c[0]+Math.cos(a)*Math.cos(b)*r,c[1]+Math.sin(a)*r,c[2]+Math.cos(a)*Math.sin(b)*r];};
 for(let i=0;i<6;i++)for(let j=0;j<8;j++)B.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),col,23);}
const mk=f=>{const B=new Builder();f(B);return B.mesh();};
// يدين من موديل GLB (m/hands.js): س=يمين اليد، ع=ظهرها، ص=من الأصابع للمعصم
function glbHand(h,skin){const P=un64(h.p,Int16Array),C=un64(h.c,Uint8Array),I=un64(h.i,Uint16Array),B=new Builder();
 for(const i of I)B.v([P[i*3]/1e4,P[i*3+1]/1e4,P[i*3+2]/1e4],[C[i*3]/255,C[i*3+1]/255,C[i*3+2]/255],23);
 const m=B.mesh();smoothNormals(m,B);return m;}
function initShared(){if(cyl)return;
 cyl=[[.053,.043,SLEEVE],[.042,.028,SKIN],[.078,.06,JEAN],[.04,.034,CUFF]].map(([a,b,c])=>mk(B=>tube(B,[0,0,0],[0,0,1],a,b,c,10)));
 ball=[[.053,SLEEVE],[.043,SLEEVE],[.03,SKIN],[.065,JEAN]].map(([r,c])=>mk(B=>sphere(B,[0,0,0],r,c)));
 hand={};for(const k of['Rgrip','Ropen','Lopen','Rfore','Lfore'])hand[k]=glbHand(HANDS[k],HANDS.skin);
 cyl[1]=mk(B=>tube(B,[0,0,0],[0,0,1],.04,.029,HANDS.skin,10));ball[2]=mk(B=>sphere(B,[0,0,0],.029,HANDS.skin));
 knob=mk(B=>{tube(B,[0,0,0],[0,.055,0],.022,.013,CHR);tube(B,[0,.05,-.01],[0,.095,.008],.024,.03,BLK,10);sphere(B,[0,.095,.008],.03,BLK);});}
function texQuad(tris,w,h,flipV){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<tris.length;i+=3){x0=Math.min(x0,tris[i]);x1=Math.max(x1,tris[i]);y0=Math.min(y0,tris[i+1]);y1=Math.max(y1,tris[i+1]);}
 const d=[];for(let i=0;i<tris.length;i+=3){const v=(tris[i+1]-y0)/(y1-y0);d.push(tris[i],tris[i+1],tris[i+2]-.004,(x1-tris[i])/(x1-x0),flipV?1-v:v);}
 const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);gl.bindVertexArray(null);
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
 return{vao,b,n:d.length/5,t,w,h,x:(x0+x1)/2,y:(y0+y1)/2,z:tris[2],asp:(x1-x0)/(y1-y0),hw:(x1-x0)/2,hh:(y1-y0)/2,
  // الزوايا الحقيقية للشاشة (بعض الشاشات مايلة نحو السائق)
  cn:[[1,1],[-1,1],[1,-1],[-1,-1]].map(([sx,sy])=>{let m=-1e9,c;for(let i=0;i<tris.length;i+=3){const k=sx*tris[i]+sy*tris[i+1];if(k>m){m=k;c=[tris[i],tris[i+1],tris[i+2]-.004];}}return c;})};}
let quadP=null;
function quadProg(){return quadP||(quadP=prog(`layout(location=0) in vec3 p;layout(location=1) in vec2 a;uniform mat4 VP,M;out vec2 uv;void main(){uv=a;gl_Position=VP*M*vec4(p,1.);}`,
 `in vec2 uv;out vec4 o;uniform sampler2D s;void main(){o=vec4(texture(s,uv).rgb,1.);}`,['VP','M','s']));}
// شاشات يغطيها الطبلون: نقربوها من عين السائق [العدادات، الوسط] (نفس الشكل، قدّام الموديل). add: نقلة قبل التقريب
const SCR={duster:{k:[.87,.87]},logan:{k:[.8,.8],add:[[0,0,0],[0,.1,.2]]},rs3:{k:[1,.95]},tiguan:{k:[1,.95]}};
function seat(d,id,i){const f=SCR[id];if(!f)return d.scr[i];const e=[d.wc[0],d.eye?d.eye[1]:1.235,d.wc[2]-.45],k=f.k[i],a=f.add?f.add[i]:[0,0,0];
 return d.scr[i].map((v,n)=>e[n%3]+(v+a[n%3]-e[n%3])*k);}
function build(id){const d=INTERIORS[id],mesh=m=>{const p=un64(m.p,Int16Array),c=un64(m.c,Uint8Array),ix=un64(m.i,m.w?Uint32Array:Uint16Array),B=new Builder();
   for(let t=0;t<ix.length;t+=3){const v=k=>{const i=ix[t+k]*3;return[p[i]/1000,p[i+1]/1000,p[i+2]/1000];},i=ix[t]*3;B.tri(v(0),v(1),v(2),[c[i]/255,c[i+1]/255,c[i+2]/255],23);}return B.mesh();};
 initShared();
 const o={ownArms:id==='doblo',noOwn:d.noOwn,eye:d.eye,door:d.door,frame:d.frame,body:mesh(d.body),wheel:mesh(d.wheel),wc:d.wc,wa:vnorm(d.wa),wr:d.wr,gear:d.gear,
  scr:[texQuad(seat(d,id,0),512,192,true),texQuad(seat(d,id,1),512,272,true)],
  mir:d.mir.map((t,i)=>{const g=GLASS[id]&&GLASS[id][i],q=texQuad(g?fan(g):t,i?192:256,i?128:96,false),f=gl.createFramebuffer(),r=gl.createRenderbuffer();
   gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,q.w,q.h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   q.f=f;q.r=r;q.fit=!!g;q.side=[0,1,-1][i];q.fresh=false;return q;})};
 return o;}
function dispose(o){for(const m of[o.body,o.wheel,o.fm])if(m)freeMesh(m);
 for(const q of[...o.scr,...o.mir]){gl.deleteTexture(q.t);gl.deleteVertexArray(q.vao);gl.deleteBuffer(q.b);if(q.f){gl.deleteFramebuffer(q.f);gl.deleteRenderbuffer(q.r);}}}
// أول تحويل: شاشة تحميل ثم بناء الداخلية
async function enter(){
 if(busy)return;const id=save.car;
 if(!HAVE.includes(id)){toast('الداخلية متوفرة حاليا في Golf R فقط، والبقية قريبا');game.cam=prevCam;markCam();return;}
 if(cache[id]){C=cache[id];return;}
 busy=true;const box=$('#load'),wasPaused=game.paused,pr=(k,t)=>{box.innerHTML=`الداخلية<small>${t} ${Math.round(k*100)}%</small><i><b style="width:${k*100}%"></b></i>`;},wait=ms=>new Promise(r=>setTimeout(r,ms));
 game.paused=true;pr(.1,'تحميل المقصورة');box.hidden=false;
 try{await wait(60);await LD.load('m/in_'+id+'.js');pr(.55,'تركيب المقود والطبلون');await wait(120);const o=build(id);quadProg();
  // ذاكرة كرت الشاشة: نحتفظ بداخلية واحدة فقط ونحرر السابقة
  for(const k in cache){dispose(cache[k]);delete cache[k];}C=cache[id]=o;delete INTERIORS[id];delete LD.p['m/in_'+id+'.js'];pr(1,'جاهزة');await wait(350);}
 catch(e){console.error(e);toast('تعذّر تحميل الداخلية');game.cam=prevCam;markCam();}
 box.hidden=true;game.paused=wasPaused;busy=false;}
const active=()=>{$('#hud').classList.toggle('cab',game.cam===4);if(!game.on||game.cam!==4){if(game.cam!==4)prevCam=game.cam;return false;}if(!C||cache[save.car]!==C){enter();return false;}return true;};
// مصفوفة السيارة (بدون ميلان حتى تبقى المقصورة ثابتة أمام العين)
const carM=()=>chain(T(P.st.x,P.y,P.st.z),Ry(P.st.psi),Rx(-Math.atan(P.slope||0)));
function view(asp,far,sk){const M=carM(),w=C.wc,eye=[w[0]+sk*.01*(Math.random()-.5),(C.eye?C.eye[1]:1.235)+sk*.012*(Math.random()-.5),w[2]-.45];
 if(!drag){yaw*=.9;pitch*=.9;}
 const a=-.09+yaw,p=-.17+pitch-(shiftT<0?0:.17*Math.sin(Math.min(1,shiftT/.75)*3.1416)),dir=[Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)];
 const E=P3(M,eye),At=P3(M,add(eye,dir,5)),fov=asp<1?1.35:1.08;
 const c=camera(E,At,fov,asp,far,1);c.VPn=camera(E,At,fov,asp,12,.07).VP;return c;}
// ---- العدادات الحقيقية وشاشة الوسط ----
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');}
function upload(q,g){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,q.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,g.canvas);gl.activeTexture(gl.TEXTURE0);}
function dial(g,cx,cy,r,v,max,step,label,big,red){const a0=2.36,a1=7.07,an=k=>a0+(a1-a0)*Math.max(0,Math.min(1,k));
 g.lineWidth=7;g.strokeStyle='#23324a';g.beginPath();g.arc(cx,cy,r,a0,a1);g.stroke();g.strokeStyle='#2f9bff';g.beginPath();g.arc(cx,cy,r,a0,an(v/max));g.stroke();
 if(red){g.strokeStyle='#e8352a';g.beginPath();g.arc(cx,cy,r+6,an(red/max),a1);g.stroke();}
 g.textAlign='center';g.textBaseline='middle';g.font='bold 15px sans-serif';
 for(let k=0;k<=max;k+=step){const a=an(k/max),c=Math.cos(a),s=Math.sin(a);g.strokeStyle='#dde6f5';g.lineWidth=2;g.beginPath();g.moveTo(cx+c*(r-9),cy+s*(r-9));g.lineTo(cx+c*(r-2),cy+s*(r-2));g.stroke();g.fillStyle='#c6d2e6';g.fillText(k,cx+c*(r-22),cy+s*(r-22));}
 const a=an(v/max);g.strokeStyle='#ff5a3c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(cx+Math.cos(a)*16,cy+Math.sin(a)*16);g.lineTo(cx+Math.cos(a)*(r-5),cy+Math.sin(a)*(r-5));g.stroke();g.lineCap='butt';
 g.fillStyle='#fff';g.font='bold 28px sans-serif';g.fillText(big,cx,cy+r*.55);g.fillStyle='#8ea0bc';g.font='13px sans-serif';g.fillText(label,cx,cy+r*.8);}
function cluster(){const g=sc1||(sc1=canvas(512,192)),kmh=Math.abs(P.v)*3.6;
 g.fillStyle='#05080f';g.fillRect(0,0,512,192);
 dial(g,100,100,86,P.rpm/1000,8,1,'x1000 rpm',Math.round(P.rpm/100)*100,6.5);
 dial(g,412,100,86,kmh,300,50,'km/h',Math.round(kmh));
 g.textAlign='center';g.fillStyle='#ffb13b';g.font='bold 74px sans-serif';g.fillText(P.rev||P.v<-.5?'R':P.gear,256,70);
 g.fillStyle='#8ea0bc';g.font='14px sans-serif';g.fillText(save.set.gearbox==='manual'?'M':'D',256,120);
 g.fillStyle='#1c2636';g.fillRect(206,142,100,8);g.fillStyle=P.temp>.72?'#ff4b3a':'#41d17a';g.fillRect(206,142,100*Math.min(1,P.temp),8);
 if(game.ind&&game.blink){g.fillStyle='#35e06a';g.font='bold 30px sans-serif';if(game.ind!==1)g.fillText('◀',214,172);if(game.ind!==-1)g.fillText('▶',298,172);}
 if(game.lights){g.fillStyle='#5db4ff';g.font='18px sans-serif';g.fillText('≣D',256,174);}
 upload(C.scr[0],g);}
function screen2(){const g=sc2||(sc2=canvas(512,272)),d=new Date();PHONE.wallpaper(g,512,272);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='bold 110px sans-serif';g.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),256,90);
 g.font='bold 40px sans-serif';g.fillStyle='#ffb13b';g.fillText(PHONE.S.paired?'📱 الهاتف مربوط':'تخياط تايم',256,160);
 g.fillStyle='#ffffff33';g.fillRect(96,212,320,10);g.fillStyle='#fff';g.fillRect(96,212,320*save.set.music,10);g.font='bold 28px sans-serif';g.fillText('الصوت',256,248);
 upload(C.scr[1],g);}
// ---- المرايا الحقيقية (مرآة واحدة في كل إطار) ----
function mirrors(draw){const M=carM();let todo=C.mir.filter(m=>!m.fresh);if(!todo.length)todo=[C.mir[frame%3]];
 for(const q of todo){const s=q.side,p=[q.x,q.y,q.z-.02],dir=[s*.28,q.side?-.07:-.02,-1];
  const m=camera(P3(M,p),P3(M,add(p,dir,20)),s?.46:.3,q.asp,500,1);for(const i of[0,4,8,12])m.VP[i]*=-1;m.rgt=m.rgt.map(v=>-v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,q.f);gl.viewport(0,0,q.w,q.h);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(m,!!s&&!C.noOwn);q.fresh=true;}}
// ---- الرسم ----
const put=(u,m,M)=>{gl.uniformMatrix4fv(u.M,false,M);gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);};
function limb(u,k,a,b,M){const d=vsub(b,a),Z=vnorm(d),X=vnorm(vcross(Math.abs(Z[1])<.9?[0,1,0]:[1,0,0],Z)),Y=vcross(Z,X);put(u,cyl[k],mul(M,basis(X,Y,[d[0],d[1],d[2]],a)));}
function joint(u,k,p,M){put(u,ball[k],mul(M,T(...p)));}
// ذراع من عظمتين: المرفق يُحسب من موضع الكتف واليد
function arm(u,sh,wr,pole,M,side,back){const d=vsub(wr,sh),L=Math.max(.05,Math.hypot(...d)),n=vnorm(d),a=.31,b=.29,l=Math.min(L,a+b-.005),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));
 let q=add(pole,n,-vdot(pole,n));q=vnorm(q);const el=add(add(sh,n,x),q,h);
 joint(u,0,sh,M);limb(u,0,sh,el,M);joint(u,1,el,M);
 // الساعد من الموديل نفسو، ملفوف مع ظهر اليد
 const f=vsub(el,wr),len=Math.hypot(...f),Z=vnorm(f),Y=vnorm(add(back,Z,-vdot(back,Z))),k=len/HANDS[side+'fore'].len;
 put(u,hand[side+'fore'],mul(M,basis(vcross(Y,Z),Y,[Z[0]*k,Z[1]*k,Z[2]*k],wr)));limb(u,3,add(el,vsub(wr,el),-.02),add(el,vsub(wr,el),.16),M);}
const lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
function draw(cam,night,dt){
 const u=main3.u,M=carM(),w=C.wc,ax=C.wa,turn=-P.st.steer*7.85;
 if(frame++%3===0){cluster();if(frame%30===1||frame<6)screen2();}
 if(P.gear!==lastGear){if(save.set.gearbox==='manual'&&!game.paused)shiftT=0;lastGear=P.gear;}
 if(shiftT>=0&&!game.paused){shiftT+=dt;if(shiftT>.75)shiftT=-1;}
 gl.useProgram(main3.p);gl.uniformMatrix4fv(u.VP,false,cam.VPn);gl.uniform3fv(u.eye,cam.eye);gl.uniform1f(u.backK,0);
 put(u,C.body,M);
 put(u,C.wheel,chain(M,T(...w),axisRot(ax,turn),T(-w[0],-w[1],-w[2])));
 // اليدين على المقود: يدورو معاه؛ في اللفة الكبيرة اليمنى تولي كف مفتوح يدور بالمقود
 const e1=vnorm(add([-1,0,0],ax,ax[0])),e2=vnorm(vcross(ax,e1)),sg=e2[1]<0?-1:1,up=[e2[0]*sg,e2[1]*sg,e2[2]*sg];
 const tn=sg*turn,n=ax[2]>0?[-ax[0],-ax[1],-ax[2]]:ax,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const onRim=th=>{const c=Math.cos(th),q=Math.sin(th);return[e1[0]*c+up[0]*q,e1[1]*c+up[1]*q,e1[2]*c+up[2]*q];};
 const frame3=(Y,Z,p)=>{const Zo=vnorm(Z),Yo=vnorm(add(Y,Zo,-vdot(Y,Zo)));return basis(vcross(Yo,Zo),Yo,Zo,p);};
 // السواقة بيد وحدة: قابضة على الإطار، وكي يدور المقود تطلق وتلصق الكف وتدوّرو دورة كاملة، ومبعد ترجع تقبض
 if(dt>0){const rate=Math.abs(turn-spin.t)/dt;spin.t=turn;spin.hold=(rate>.8&&Math.abs(turn)>.6)||Math.abs(turn)>5?.3:spin.hold-dt;
  spin.k=Math.max(0,Math.min(1,spin.k+(spin.hold>0?dt:-dt)*6));}
 const flat=ease(spin.k);
 let rd=onRim(.75+clamp(tn,-.4,.8)),pos=add(w,rd,C.wr-.014),Y=rd,Z=n;
 if(flat>0){const fd=vnorm(add(up,e1,-.7)),Pz=vnorm(add([-fd[0],-fd[1],-fd[2]],n,vdot(fd,n))),
   c=add(add(w,onRim(.75+tn),C.wr*.68),n,.045),H=frame3(n,Pz,[0,0,0]),o=vsub(c,P3(H,[0,-.018,.05]));
  pos=lerp(pos,o,flat);pos=add(pos,n,.05*Math.sin(flat*3.1416));Y=vnorm(lerp(Y,n,flat));Z=vnorm(lerp(Z,Pz,flat));}
 const g=C.gear,push=shiftT<0?0:ease((shiftT-.2)/.14)-ease((shiftT-.36)/.12),kp=[g[0],g[1],g[2]];
 let k=0;
 if(shiftT>=0){k=ease(shiftT/.2)-ease((shiftT-.48)/.26);const onKnob=[g[0],g[1]+.118,g[2]-.012+push*.035];
  pos=lerp(pos,onKnob,k);pos[1]+=Math.sin(k*3.1416)*.05;Y=vnorm(lerp(Y,[0,0,1],k));Z=vnorm(lerp(Z,[0,1,0],k));}
 const Hm=frame3(Y,Z,pos);
 put(u,flat>.5&&k<.5?hand.Ropen:hand.Rgrip,mul(M,Hm));
 arm(u,[w[0]-.21,w[1]+.06,w[2]-.5],P3(Hm,[0,-.018,.088]),[-.35,-1,-.1],M,'R',[Hm[4],Hm[5],Hm[6]]);
 put(u,knob,chain(M,T(...kp),Rx(push*.35)));
 // اليد اليسرى متكية على حافة الباب
 const lf=basis([1,0,0],[0,1,0],[0,0,1],[(C.door||w[0]+.34)-.02,w[1]+.1,w[2]+.03]),Hl=mul(lf,basis([-.97,0,.25],[0,1,0],[-.25,-.05,-.96],[0,0,0])); // دوران حقيقي (بلا انعكاس): الإبهام للداخل
 put(u,hand.Lopen,mul(M,Hl));arm(u,[w[0]+.21,w[1]+.06,w[2]-.5],P3(Hl,[0,-.018,.088]),[.6,-1,-.1],M,'L',[Hl[4],Hl[5],Hl[6]]);
 // الفخذان
 for(const s of[-1,1]){const hip=[w[0]+s*.11,w[1]-.32,w[2]-.55],kn=[w[0]+s*.16,w[1]-.28,w[2]-.1];limb(u,2,hip,kn,M);joint(u,3,kn,M);}
 if(night||game.lights){gl.uniform1f(u.emis,1);put(u,leds6(),C.frame?chain(M,T(0,w[1]-.92,w[2]-.305)):M);}
 if(C.frame){put(u,frames(),M);}
 const q=quadProg();gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.VP,false,cam.VPn);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniform1i(q.u.s,6);gl.activeTexture(gl.TEXTURE6);
 // الشاشات والمرايا قدّام اللوحة بشوية في العمق باش ما تتداخلش معاها (بقع سوداء)
 gl.depthRange(0,.08*.9988); // المقصورة ترسم في المجال 0..0.08 (main.js)
 for(const o of[...C.scr,...C.mir]){gl.bindTexture(gl.TEXTURE_2D,o.t);gl.bindVertexArray(o.vao);gl.drawArrays(gl.TRIANGLES,0,o.n);}
 gl.depthRange(0,.08);
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(main3.p);}
// إطارات الشاشات والمرايا للسيارات التي أضيفت لها
function frames(){return C.fm||(C.fm=mk(B=>{for(const q of[...C.scr,...C.mir]){if(q.fit)continue;const w=q.hw+.008,h=q.hh+.008,z=q.z+.001,c=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,b])=>[q.x+a,q.y+b,z]);
   for(let i=0;i<4;i++)tube(B,c[i],c[(i+1)%4],.009,.009,[.05,.05,.06],6);
   // مرآة بلا موديل: نعلقوها بذراع (الخلفية للسقف والجانبية للباب)
   if(C.ownArms)continue;
   if(q.side===0)tube(B,[q.x,q.y+h,z+.012],[q.x,q.y+h+.06,z+.012],.011,.011,[.05,.05,.06],6);
   else if(q.side)tube(B,[q.x-q.side*w,q.y-h*.4,z+.012],[q.x-q.side*(w+.09),q.y-h-.02,z+.012],.016,.022,[.05,.05,.06],6);}}));}
let _l6=null;function leds6(){return _l6||(_l6=mk(B=>{const c=[.25,.72,1],s=(a,b)=>{const n=B.f.length;tube(B,a,b,.0035,.0035,c,4);for(let i=n+6;i<B.f.length;i+=7)B.f[i]=6;};
 s([-.72,.885,.47],[-.2,.9,.47]);for(const x of[-1,1]){s([x*.74,.86,.42],[x*.76,.82,-.05]);s([x*.76,.82,-.05],[x*.745,.8,-.5]);}}));}
// سحب الإصبع على الشاشة = الالتفات بالرأس
addEventListener('pointerdown',e=>{if(game.cam===4&&game.on&&(e.target===cv||e.target===h2d||e.target.id==='hud'))drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,p:pitch};});
addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){yaw=Math.max(-1.2,Math.min(1.2,drag.a+(e.clientX-drag.x)*.006));pitch=Math.max(-.45,Math.min(.35,drag.p+(e.clientY-drag.y)*.004));}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(drag&&e.pointerId===drag.id)drag=null;});
// مواضع على الشاشة (بكسل CSS) لشاشة السيارة ولحامل الهاتف
let lastVP=null;
function proj(p){if(!lastVP||!C)return null;const q=P3(carM(),p),m=lastVP,w=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15];if(w<=0)return null;
 return{x:(P3(m,q)[0]/w+1)/2*innerWidth,y:(1-P3(m,q)[1]/w)/2*innerHeight};}
function tablet(){if(!C||game.cam!==4)return null;const ps=C.scr[1].cn.map(proj);
 if(ps.some(p=>!p))return null;const xs=ps.map(p=>p.x),ys=ps.map(p=>p.y),x=Math.min(...xs),y=Math.min(...ys),v=[...ps].sort((a,b)=>a.y-b.y),t=v.slice(0,2).sort((a,b)=>a.x-b.x),d=v.slice(2).sort((a,b)=>a.x-b.x);
 return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y,quad:[t[0],t[1],d[1],d[0]]};}
const vent=()=>C&&proj([C.wc[0]-.3,C.wc[1]+.1,C.wc[2]+.14]);
const draw2=(cam,night,dt)=>{lastVP=cam.VPn;draw(cam,night,dt);};
// ثقب في اللوحة مكان شاشة الوسط: نعيدو رسم المقصورة في العمق فقط حتى تبقى اليدين والمقود قدّام الفيديو
let holeP=null;
function punch(cam,night){gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.colorMask(false,false,false,false);gl.depthRange(0,.08);draw2(cam,night,0);gl.colorMask(true,true,true,true);
 holeP=holeP||prog(`layout(location=0) in vec3 p;uniform mat4 VP,M;void main(){gl_Position=VP*M*vec4(p,1.);}`,`out vec4 o;void main(){o=vec4(0.);}`,['VP','M']);
 gl.depthRange(0,.08*.9988);gl.disable(gl.BLEND);gl.depthFunc(gl.LEQUAL);gl.useProgram(holeP.p);gl.uniformMatrix4fv(holeP.u.VP,false,cam.VPn);gl.uniformMatrix4fv(holeP.u.M,false,carM());
 gl.bindVertexArray(C.scr[1].vao);gl.drawArrays(gl.TRIANGLES,0,C.scr[1].n);gl.bindVertexArray(null);gl.depthFunc(gl.LESS);gl.depthRange(0,1);}
return{active,view,draw:draw2,mirrors,tablet,vent,punch};
})();
