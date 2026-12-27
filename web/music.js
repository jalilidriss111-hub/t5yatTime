'use strict';
// ===== أغاني Adnino51: كل أغنية تُحمَّل عند دورها =====
{let n=0,busy=false,src=null;
 const play=()=>{const a=AU.ctx;if(!a||src||busy)return;busy=true;if(!SONGS[n]){LD.load(`a/song${n}.js`).then(()=>{busy=false;play();},()=>{busy=false;n=(n+1)%3;});return;}const bin=atob(SONGS[n]),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);
  a.decodeAudioData(u.buffer,buf=>{busy=false;src=a.createBufferSource();src.buffer=buf;src.connect(AU.mus);src.onended=()=>{src=null;n=(n+1)%3;play();};src.start();},()=>{busy=false;n=(n+1)%3;});};
 AU.music=function(){play();};}
