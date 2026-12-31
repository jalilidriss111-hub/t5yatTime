'use strict';
// ===== واجهة السياقة: قائمة التحكم ☰ وزر الإيقاف فوق الخريطة =====
{const hud=$('#hud');
 const svg=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
 const IC={
  horn:svg('<path d="M3 10v4h4l8 5V5l-8 5zm14-1.500c1.8 1.5 1.8 5.500 0 7M19.500 6c3 3 3 9 0 12"/>'),
  wiper:svg('<path d="M2 9c6-6 14-6 20 0l-3 7c-4-4-10-4-14 0zM12 19l5-10"/><circle cx="12" cy="19" r="1.4"/>'),
  light:svg('<path d="M13 5c10 0 10 14 0 14zM2 6h7M2 10h7M2 14h7M2 18h7"/>'),
  haz:svg('<path d="M12 3 2 20h20zM12 8.500 7 17h10z"/>'),
  ind:svg('<path d="M10 6 2 12l8 6zM14 6l8 6-8 6z" fill="currentColor"/>'),
  nitro:svg('<path d="m4 15 9-9 5 5-9 9zM14 5l2-2 5 5-2 2M7 13l4 4"/>'),
  eye:svg('<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 20 20 4"/><circle cx="12" cy="12" r="2.500"/>'),
  cam:svg('<path d="M3 7h12v10H3zM15 11l6-4v10l-6-4z"/>'),
  phone:svg('<path d="M7 2h10v20H7zM11 19h2"/>')};
 const mk=(id,ic,label)=>{const b=document.createElement('button');b.id=id;b.innerHTML=IC[ic]+'<span>'+label+'</span>';return b;};
 const fill=(b,ic,label)=>{b.className='qt';b.innerHTML=IC[ic]+'<span>'+label+'</span>';return b;};
 const menuBtn=document.createElement('button');menuBtn.id='menubtn';menuBtn.innerHTML=svg('<path d="M4 7h16M4 12h16M4 17h16"/>');
 const qm=document.createElement('div');qm.id='qm';qm.hidden=true;
 qm.innerHTML='<div class="qh"><b>قائمة التحكم</b><small>Quick Controls</small></div><div class="qg"></div>';
 const grid=qm.querySelector('.qg'),cams=$('#cams');
 // النيترو: ضغطة واحدة وتبقى مفعّلة حتى يخلص الخزان
 const old=$('#nitro'),nitro=old.cloneNode(false);old.replaceWith(nitro);nitro.removeAttribute('data-k');fill(nitro,'nitro','النيترو');
 const us=fill(Object.assign(document.createElement('button'),{id:'us'}),'light','ES / US<em>Lights mode</em>');$('#us').replaceWith(us);
 const haz=mk('qhaz','haz','الفليشر /<br>الطوارئ'),ind=mk('qind','ind','الإشارات'),hide=mk('qhide','eye','إخفاء الأزرار'),cam=mk('qcam','cam','الكاميرا'),phone=mk('qphone','phone','الهاتف');
 for(const b of[haz,ind,hide,cam,phone])b.className='qt';
 grid.append(fill($('#hud [data-k=horn]'),'horn','المنبه'),fill($('#wiper'),'wiper','المساحات'),fill($('#lights'),'light','تشغيل<br>الإنارة'),
  haz,ind,us,cam,hide,nitro,phone);
 cams.hidden=true;qm.append(cams);
 const map=document.createElement('button');map.id='mapbtn';
 const mp=document.createElement('button');mp.id='mappause';mp.hidden=true;mp.innerHTML='Pause '+svg('<path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/>');
 hud.append(menuBtn,qm,map,mp);
 const close=()=>{qm.hidden=true;cams.hidden=true;menuBtn.classList.remove('on');};
 let mpT=0;
 tap('#menubtn',()=>{if(qm.hidden){qm.hidden=false;menuBtn.classList.add('on');}else close();});
 tap('#mapbtn',()=>{mp.hidden=!mp.hidden;clearTimeout(mpT);if(!mp.hidden)mpT=setTimeout(()=>mp.hidden=true,4000);});
 tap('#mappause',()=>{mp.hidden=true;pause();});
 tap('#qhaz',()=>setInd(2));
 tap('#qind',()=>{game.ind=game.ind===-1?1:game.ind===1?0:-1;});
 tap('#us',()=>{save.set.us=!save.set.us;persist();applySettings();});
 tap('#qcam',()=>{cams.hidden=!cams.hidden;markCam();});
 tap('#qhide',e=>{e.stopPropagation();close();hideHud(e.clientX,e.clientY);});
 tap('#qphone',e=>{e.stopPropagation();close();$('#phbtn').click();});
 tap('#nitro',()=>{if(P&&P.nitro>0){P.latch=true;close();}});
 const pause0=pause;pause=function(){close();mp.hidden=true;pause0();};
 const start0=startRace;startRace=function(o){close();mp.hidden=true;start0(o);};
 (function paint(){requestAnimationFrame(paint);if(!game.on||qm.hidden||!P)return;
  nitro.style.setProperty('--n',Math.round(P.nitro*100)+'%');nitro.classList.toggle('on',!!P.latch);
  haz.classList.toggle('on',game.ind===2);ind.classList.toggle('on',game.ind===1||game.ind===-1);})();
}
