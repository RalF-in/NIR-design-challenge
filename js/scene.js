/* the ink wash picture: the Padma Bridge with moving traffic, pale by day, lit at night */
/* ---------- ink wash scene ---------- */
const PL='232,228,220',IL='30,29,27',SEAL='178,58,42';
let todOver=skyQ===undefined?null:skyQ,realPh=realPhase(),theme=store.get('theme','auto');
const skyPh=()=>todOver===null?realPh:todOver;
/* the picture follows the chosen theme: forced light never shows a night sky, forced dark always does */
const tod=()=>theme==='dark'?3:theme==='light'?(skyPh()===3?1:skyPh()):skyPh();
const themeLabel=()=>$$('[data-theme]').forEach(b=>{const n=T.themeN[L][theme];b.dataset.mode=theme;b.title=T.themeH[L];b.setAttribute('aria-label',`${T.themeL[L]}: ${n}. ${T.themeH[L]}`);
 if(b.dataset.tlng!==String(L)){b.dataset.tlng=L;b.innerHTML=`<i aria-hidden="true"></i><span class="tl" aria-hidden="true">${['auto','light','dark'].map(m=>`<span data-m="${m}">${T.themeN[L][m]}</span>`).join('')}</span>`}});
let still=reduce;
const scenes=$$('.hero').map(h=>{const pc=h.querySelector('.paint'),tc=h.querySelector('.trails');return {h,sc:h.querySelector('.scene'),pc,tc,px:pc.getContext('2d'),tx:tc.getContext('2d'),W:0,H:0,lanes:[],cars:[]}});
const qpt=(l,t)=>{const u=1-t;return [u*u*l.a[0]+2*u*t*l.b[0]+t*t*l.c[0],u*u*l.a[1]+2*u*t*l.b[1]+t*t*l.c[1]]};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const spawn=(S,c,fresh)=>{c.lane=Math.floor(Math.random()*S.lanes.length);const l=S.lanes[c.lane];c.dir=l.dir;c.t=fresh?Math.random():(l.dir>0?0:1);c.v=.7+Math.random()*.6;return c};
const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
/* the Padma Bridge, drawn in ink wash: pale by day, lamps and a crescent moon at night */
const PH={d:new Image(),n:new Image()},phOk=k=>PH[k].complete&&PH[k].naturalWidth>0;let photoTried=false;
const photo=(S,img,ph)=>{const c=S.px,W=S.W,H=S.H,narrow=W<760,night=ph===3,IW=1920,IH=1080;
 let sc,ox,oy;if(narrow){sc=W*1.9/IW;ox=W-IW*sc*.8;oy=H*.3-590*sc}else{sc=Math.max(W/IW,H/IH);ox=(W-IW*sc)*.5;oy=(H-IH*sc)*.42}
 c.clearRect(0,0,W,H);c.drawImage(img,ox,oy,IW*sc,IH*sc);
 const P=night?'37,35,31':PL;
 if(narrow){const top=Math.max(0,oy),bot=oy+IH*sc;if(oy>0){c.fillStyle=`rgb(${P})`;c.fillRect(0,0,W,oy+1)}
  const g=c.createLinearGradient(0,top,0,top+60*sc*3);g.addColorStop(0,`rgba(${P},1)`);g.addColorStop(1,`rgba(${P},0)`);c.fillStyle=g;c.fillRect(0,top,W,60*sc*3+1);
  const g2=c.createLinearGradient(0,bot-80,0,bot);g2.addColorStop(0,`rgba(${P},0)`);g2.addColorStop(1,`rgba(${P},1)`);c.fillStyle=g2;c.fillRect(0,bot-80,W,H-bot+80)}
 /* dawn and dusk warm the sky a little */
 if(ph===0||ph===2){const hy=oy+520*sc,g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,ph===0?'rgba(214,150,104,0)':'rgba(178,58,42,.04)');g.addColorStop(1,ph===0?'rgba(214,150,104,.22)':'rgba(196,86,52,.24)');c.fillStyle=g;c.fillRect(0,0,W,hy)}
 const T=(x,y)=>[ox+x*sc,oy+y*sc];
 S.lanes=[];for(let j=0;j<4;j++){const a=T(215-j*3.3,525.2),cc=T(2352-j*13.6,608.2+j*1.9);S.lanes.push({a,b:lerp(a,cc,.5),c:cc,dir:j<2?1:-1})}};
const paint=S=>{const c=S.px,W=S.W,H=S.H,narrow=W<760;
 {const ph=tod(),k=ph===3?'n':'d';if(phOk(k)){S.ph=ph;photo(S,PH[k],ph);return}}
 const hy=H*(narrow?.3:.5),N=narrow?[-W*.04,H*.55]:[W*.24,H*.92],F=[W*1.04,hy+H*.012],pierK=H*(narrow?.09:.13);
 c.clearRect(0,0,W,H);seed=29;const ph=tod();S.ph=ph;const night=ph===3,P=night?'37,35,31':PL,I=night?'9,9,8':IL,M=night?'74,67,57':P,LT='236,230,218';
 const skyC=[['rgba(232,228,220,0)','rgba(214,150,104,.28)'],['rgba(232,228,220,0)','rgba(232,228,220,0)'],['rgba(178,58,42,.06)','rgba(196,86,52,.3)'],[`rgba(${P},1)`,`rgba(${M},1)`]][ph];
 const sky=c.createLinearGradient(0,0,0,hy);sky.addColorStop(0,skyC[0]);sky.addColorStop(1,skyC[1]);c.fillStyle=sky;c.fillRect(0,0,W,hy+2);
 /* moon and birds */
 const mr=H*(narrow?.06:.085),mx=W*(narrow?.8:[.9,.84,.87,.84][ph]),my=[hy-mr*1.05,H*(narrow?.1:.18),hy-mr*1.6,H*(narrow?.1:.18)][ph];
 const orb=(col,a)=>{const g=c.createRadialGradient(mx,my,0,mx,my,mr);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.78,`rgba(${col},${a*.85})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(mx,my,mr,0,7);c.fill()};
 if(night){/* stars, then a thin crescent with its dark side faintly showing */
  for(let i=0;i<34;i++){const u=Math.abs(Math.sin(i*12.99)*43758.5)%1,v=Math.abs(Math.sin(i*78.23)*24634.6)%1,x=W*(.38+u*.62),y=hy*v*.8;if(Math.hypot(x-mx,y-my)<mr*2)continue;c.fillStyle=`rgba(${LT},${.18+.4*((u*7)%1)})`;c.beginPath();c.arc(x,y,.5+((v*5)%1)*1.1,0,7);c.fill()}
  const r=mr*.78,h=c.createRadialGradient(mx,my,r*.6,mx,my,mr*3.4);h.addColorStop(0,'rgba(240,228,204,.2)');h.addColorStop(1,'rgba(240,228,204,0)');c.fillStyle=h;c.fillRect(mx-mr*3.4,my-mr*3.4,mr*6.8,mr*6.8);
  c.fillStyle=`rgba(${LT},.035)`;c.beginPath();c.arc(mx,my,r,0,7);c.fill();
  c.save();c.beginPath();c.arc(mx,my,r,0,7);c.clip();c.filter='blur(.6px)';c.fillStyle='rgba(242,234,216,.96)';c.beginPath();c.arc(mx,my,r,0,7);c.moveTo(mx+r*.42+r*.86,my-r*.22);c.arc(mx+r*.42,my-r*.22,r*.86,0,7);c.fill('evenodd');c.restore()}
 else orb(ph===1?I:SEAL,[.34,.07,.62][ph]);
 if(!night){
 c.strokeStyle=`rgba(${I},.45)`;c.lineCap='round';
 for(const [bx,by,bs] of [[.7,.16,1],[.74,.13,.7],[.66,.2,.55]]){const x=W*bx,y=H*by*(narrow?.7:1),k=(narrow?7:10)*bs;c.lineWidth=1.3*bs+.4;c.beginPath();c.moveTo(x-k,y-k*.25);c.quadraticCurveTo(x-k*.45,y-k*.7,x,y);c.quadraticCurveTo(x+k*.45,y-k*.7,x+k,y-k*.25);c.stroke()}}
 const hm=[1.05,1,1.15,2.4][ph];
 /* hills, far pale and tall, near dark and low */
 [[.06,.30,3.2],[.1,.22,2.2],[.16,.15,1.4],[.24,.08,.6]].forEach(([al,hh,bl],L2)=>{const ph=[rnd()*6,rnd()*6,rnd()*6],f=[1.3+L2*.4,3.1+L2,7.3+L2*2];
  const ridge=x=>{const u=x/W;return hy-H*hh*(.42+.3*Math.sin(u*f[0]*Math.PI+ph[0])+.18*Math.sin(u*f[1]*Math.PI+ph[1])+.1*Math.sin(u*f[2]*Math.PI+ph[2]))*(narrow?.75:1)};
  c.save();c.filter=`blur(${bl}px)`;c.fillStyle=`rgba(${I},${al*hm})`;c.beginPath();c.moveTo(-10,hy+4);for(let x=-10;x<=W+10;x+=6)c.lineTo(x,ridge(x));c.lineTo(W+10,hy+4);c.closePath();c.fill();c.restore();
  const m=c.createLinearGradient(0,hy-H*hh*.55,0,hy+2);m.addColorStop(0,`rgba(${P},0)`);m.addColorStop(1,`rgba(${M},.9)`);c.fillStyle=m;c.fillRect(0,hy-H*hh*.55,W,H*hh*.55+2)});
 /* far shore and water */
 c.save();c.filter='blur(1.5px)';c.fillStyle=`rgba(${I},.18)`;c.fillRect(0,hy-1,W,2.5);c.restore();
 const wg=c.createLinearGradient(0,hy,0,H);if(night){wg.addColorStop(0,`rgba(${M},1)`);wg.addColorStop(.45,'rgba(48,44,39,1)');wg.addColorStop(1,`rgba(${P},1)`)}else{wg.addColorStop(0,`rgba(${P},.0)`);wg.addColorStop(.5,`rgba(${I},.04)`);wg.addColorStop(1,`rgba(${I},.09)`)}c.fillStyle=wg;c.fillRect(0,hy,W,H-hy);
 for(let i=0;i<(narrow?60:130);i++){const u=Math.pow(rnd(),1.6),y=hy+4+(H-hy)*u,len=(6+rnd()*rnd()*90)*(.3+u*1.5),x=rnd()*W,al=(.03+u*.08)*(.5+rnd());c.strokeStyle=night?`rgba(${LT},${al*.55})`:`rgba(${I},${al})`;c.lineWidth=.5+u*rnd()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.5,y+(rnd()-.5)*2.5,x+len,y+(rnd()-.5)*1.2);c.stroke();if(rnd()<.35){c.lineWidth*=.6;c.beginPath();c.moveTo(x+len*.2,y+2+u*3);c.lineTo(x+len*.75,y+2+u*3);c.stroke()}}
 if(ph!==1){const rc=night?'242,234,216':SEAL,ra=[.32,0,.45,.34][ph];for(let i=0;i<26;i++){const u=i/26,y=hy+6+u*H*.3,w=mr*(1.4-u*.6)*(.4+rnd()*.8);c.strokeStyle=`rgba(${rc},${ra*(1-u)})`;c.lineWidth=1.4+u*1.5;c.beginPath();c.moveTo(mx-w/2+(rnd()-.5)*8,y);c.lineTo(mx+w/2+(rnd()-.5)*8,y);c.stroke()}}
 const sheen=c.createLinearGradient(0,hy,0,hy+H*.08);sheen.addColorStop(0,`rgba(${M},.8)`);sheen.addColorStop(1,`rgba(${M},0)`);c.fillStyle=sheen;c.fillRect(0,hy,W,H*.08);
 /* bridge: piers spaced by perspective, deck, truss */
 const ts=[];for(let i=0;i<34;i++){const t=1-Math.pow(.87,i);if(t>.995)break;ts.push(t)}
 const sc=t=>1-.92*t,D=t=>lerp(N,F,t),thick=t=>2.5+15*sc(t),tH=t=>H*(narrow?.045:.065)*sc(t);
 for(const t of ts){const [x,y]=D(t),k=sc(t),ph=pierK*k+2,pw=4+20*k,yb=y+thick(t);
  c.fillStyle=`rgba(${I},${.1*k+.04})`;c.save();c.filter='blur(2px)';c.fillRect(x-pw*.4,yb+ph,pw*.8,ph*.9);c.restore();
  c.fillStyle=`rgba(${I},${.3+.25*k})`;c.beginPath();c.moveTo(x-pw*.62,yb);c.lineTo(x+pw*.62,yb);c.lineTo(x+pw*.36,yb+ph*.16);c.lineTo(x+pw*.3,yb+ph);c.lineTo(x-pw*.3,yb+ph);c.lineTo(x-pw*.36,yb+ph*.16);c.closePath();c.fill();
  c.fillStyle=`rgba(${P},${.18+.12*k})`;c.fillRect(x-pw*.3,yb+ph*.18,pw*.16,ph*.8);
  c.strokeStyle=`rgba(${M},.7)`;c.lineWidth=.8+k;c.beginPath();c.moveTo(x-pw*.7,yb+ph);c.lineTo(x+pw*.7,yb+ph);c.stroke()}
 c.save();c.filter='blur(.5px)';c.fillStyle=`rgba(${I},.62)`;c.beginPath();c.moveTo(...N);c.lineTo(...F);const Fb=D(1),Nb=D(0);c.lineTo(Fb[0],Fb[1]+thick(1));c.lineTo(Nb[0],Nb[1]+thick(0));c.closePath();c.fill();c.restore();
 c.lineCap='round';
 for(let i=0;i<ts.length-1;i++){const t0=ts[i],t1=ts[i+1],tm=(t0+t1)/2,k=sc(tm),A=D(t0),B=D(t1),M=D(tm),top=[M[0],M[1]-tH(tm)];
  c.strokeStyle=`rgba(${I},${.22+.3*k})`;c.lineWidth=.6+1.6*k;c.beginPath();c.moveTo(...A);c.lineTo(...top);c.lineTo(...B);c.stroke();
  const tA=[A[0],A[1]-tH(t0)],tB=[B[0],B[1]-tH(t1)];c.beginPath();c.moveTo(...tA);c.lineTo(...tB);c.stroke()}
 if(night)for(let i=0;i<ts.length;i+=1){const t=ts[i],k=sc(t),[x,y]=D(t),r=2+7*k,g=c.createRadialGradient(x,y-tH(t)*.9,0,x,y-tH(t)*.9,r);g.addColorStop(0,'rgba(255,222,170,.85)');g.addColorStop(1,'rgba(255,222,170,0)');c.fillStyle=g;c.fillRect(x-r,y-tH(t)*.9-r,r*2,r*2)}
 /* traffic lanes along the deck: far end a, near end c */
 S.lanes=[];for(let j=0;j<4;j++){const o0=(1.5+j*2.6)*1,o1=.25+j*.35;const a=[F[0],F[1]-o1],cc=[N[0]-(narrow?0:20),N[1]-o0];S.lanes.push({a,b:lerp(a,cc,.5),c:cc,dir:j<2?1:-1})}
 /* boats */
 for(const [bx,by,bk,sail] of (narrow?[[.72,.46,.7,1],[.9,.34,.3,0]]:[[.8,.8,1.5,1],[.93,.6,.5,0],[.64,.6,.38,0]])){const x=W*bx,y=H*by,k=bk*(narrow?18:24);
  c.fillStyle=`rgba(${I},.1)`;c.save();c.filter='blur(2px)';c.beginPath();c.ellipse(x,y+k*.35,k*1.1,k*.12,0,0,7);c.fill();c.restore();
  c.fillStyle=`rgba(${I},.62)`;c.beginPath();c.moveTo(x-k*1.25,y-k*.28);c.quadraticCurveTo(x,y+k*.42,x+k*1.25,y-k*.36);c.quadraticCurveTo(x,y+k*.05,x-k*1.25,y-k*.28);c.fill();
  c.fillStyle=`rgba(${I},.4)`;c.beginPath();c.ellipse(x-k*.2,y-k*.04,k*.48,k*.3,0,Math.PI,0);c.fill();
  if(night){const g=c.createRadialGradient(x-k*.2,y-k*.2,0,x-k*.2,y-k*.2,k*.5);g.addColorStop(0,'rgba(255,214,150,.9)');g.addColorStop(1,'rgba(255,214,150,0)');c.fillStyle=g;c.fillRect(x-k*.7,y-k*.7,k,k)}
  if(sail){c.strokeStyle=`rgba(${I},.6)`;c.lineWidth=1.2;c.beginPath();c.moveTo(x+k*.25,y-k*.1);c.lineTo(x+k*.25,y-k*1.75);c.stroke();
   c.fillStyle=`rgba(${SEAL},.5)`;c.beginPath();c.moveTo(x+k*.28,y-k*1.72);c.quadraticCurveTo(x+k*.95,y-k*1.4,x+k*1.05,y-k*.3);c.lineTo(x+k*.3,y-k*.3);c.closePath();c.fill();
   c.strokeStyle=`rgba(${P},.55)`;c.lineWidth=1;for(const f of [.55,.9,1.25]){c.beginPath();c.moveTo(x+k*.3,y-k*f);c.lineTo(x+k*(.3+.6*(1.75-f)/1.45+.05),y-k*f);c.stroke()}}
  c.strokeStyle=`rgba(${I},.18)`;c.lineWidth=1;for(let r=1;r<4;r++){c.beginPath();c.moveTo(x-k*(1.1-r*.15),y+k*(.2+r*.14));c.lineTo(x+k*(1.1-r*.2),y+k*(.2+r*.14));c.stroke()}}
 /* reeds in the foreground */
 const rb=narrow?H*.5:H*.99,rx0=W*(narrow?.78:.86);
 for(let i=0;i<(narrow?22:46);i++){const x=rx0+rnd()*(W*1.04-rx0),h=(narrow?30:50)+rnd()*(narrow?70:130),lean=(rnd()-.35)*h*.45,a=.18+rnd()*.38;
  c.strokeStyle=`rgba(${I},${a})`;c.lineWidth=.8+rnd()*1.8;c.beginPath();c.moveTo(x,rb);c.quadraticCurveTo(x+lean*.2,rb-h*.6,x+lean,rb-h);c.stroke();
  if(rnd()<.25){c.fillStyle=`rgba(${I},${a*.9})`;c.beginPath();c.ellipse(x+lean,rb-h-4,1.8,6,lean/h,0,7);c.fill()}}
 /* mist over the far end of the bridge */
 const mist=c.createRadialGradient(F[0],F[1],0,F[0],F[1],W*.32);mist.addColorStop(0,`rgba(${M},${night?.55:.8})`);mist.addColorStop(.4,`rgba(${M},${night?.2:.35})`);mist.addColorStop(1,`rgba(${M},0)`);c.fillStyle=mist;c.fillRect(0,0,W,H)};
const size=S=>{const r=S.h.getBoundingClientRect();if(!r.width)return false;const d=Math.min(devicePixelRatio||1,2);S.W=r.width;S.H=r.height;
 for(const [cv,cx] of [[S.pc,S.px],[S.tc,S.tx]]){cv.width=S.W*d;cv.height=S.H*d;cx.setTransform(d,0,0,d,0,0)}
 paint(S);S.cars=Array.from({length:S.W<760?12:20},()=>spawn(S,{},true));S.tx.clearRect(0,0,S.W,S.H);return true};
const stepCars=(S,fade,k=1)=>{const c=S.tx;
 if(fade){c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.09)';c.fillRect(0,0,S.W,S.H);c.globalCompositeOperation='source-over'}
 c.lineCap='round';
 for(const car of S.cars){const l=S.lanes[car.lane],t0=car.t,sp=.0012+.005*t0*t0;car.t+=sp*car.v*car.dir;const t1=car.t;
  if(t1>1.02||t1<-.02){spawn(S,car,false);continue}
  const a=qpt(l,Math.max(0,t0)),b=qpt(l,Math.max(0,t1)),tt=Math.max(0,Math.min(t0,t1)),off=.5+tt*2.2,dx=b[0]-a[0],dy=b[1]-a[1],dl=Math.hypot(dx,dy)||1,px=-dy/dl,py=dx/dl;
  if(car.dir>0){c.strokeStyle=S.ph===3?`rgba(250,236,210,${(.25+tt*.5)*k})`:`rgba(${IL},${(.1+tt*.3)*k})`;c.lineWidth=.8+tt*3;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  else{c.strokeStyle=`rgba(${SEAL},${(.16+tt*.5)*k})`;c.lineWidth=.5+tt*1.6;for(const s of [-1,1]){c.beginPath();c.moveTo(a[0]+s*off*px,a[1]+s*off*py);c.lineTo(b[0]+s*off*px,b[1]+s*off*py);c.stroke()}}}};
const longExposure=S=>{S.tx.clearRect(0,0,S.W,S.H);for(let i=0;i<220;i++)stepCars(S,false,.22)};
const resizeAll=force=>{for(const S of scenes){const r=S.h.getBoundingClientRect();if(!force&&S.W===r.width&&Math.abs(S.H-r.height)<120)continue;if(size(S)&&still)longExposure(S)}};
let raf=0;const loop=()=>{raf=0;if(still||document.hidden)return;for(const S of scenes)if(S.W&&S.h.offsetParent&&S.vis!==false)stepCars(S,true);raf=requestAnimationFrame(loop)};
const go=()=>{if(!raf&&!still)raf=requestAnimationFrame(loop)};
const io=new IntersectionObserver(es=>{for(const e of es){const S=scenes.find(s=>s.h===e.target);if(S)S.vis=e.isIntersecting}go()});
scenes.forEach(S=>io.observe(S.h));
const ro=new ResizeObserver(()=>resizeAll(false));scenes.forEach(S=>ro.observe(S.h));
document.addEventListener('visibilitychange',go);
const setStill=v=>{still=v;$$('.scene-toggle').forEach(b=>b.setAttribute('aria-pressed',v));if(v){for(const S of scenes)if(S.W)longExposure(S)}else{for(const S of scenes)if(S.W)S.tx.clearRect(0,0,S.W,S.H);go()}};
$$('.scene-toggle').forEach(b=>b.onclick=()=>setStill(!still));
const reveal=()=>{if(photoTried)return;photoTried=true;repaint();scenes.forEach(S=>S.sc.classList.add('ready'))};
PH.d.decoding=PH.n.decoding='async';
{let left=2;const done=()=>{if(--left<=0)reveal()};for(const k of ['d','n']){PH[k].onload=done;PH[k].onerror=done}
 const first=tod()===3?'n':'d';PH[first].src=`img/padma-ink-${first==='n'?'night':'day'}.svg`;PH[first==='n'?'d':'n'].src=`img/padma-ink-${first==='n'?'day':'night'}.svg`;
 PH[first].addEventListener('load',reveal,{once:true});setTimeout(reveal,3500)}
const repaint=()=>{for(const S of scenes)if(S.W){paint(S);S.tx.clearRect(0,0,S.W,S.H);if(still)longExposure(S)}};
const applyTheme=()=>document.documentElement.classList.toggle('dark',tod()===3);
/* the sky follows Dhaka's sunrise and sunset; at night the whole page darkens slowly */
let skyAgain=false;
const changeSky=()=>{const r=document.documentElement;
 if(curVT&&r.dataset.vt==='slow'){skyAgain=true;return}
 if(document.startViewTransition&&!reduce){const t=vt(()=>{applyTheme();repaint()},'slow');if(t)t.finished.finally(()=>{if(skyAgain){skyAgain=false;if(r.classList.contains('dark')!==(tod()===3))changeSky()}});return}
 if(reduce){applyTheme();repaint();return}
 r.classList.add('theming');scenes.forEach(S=>S.sc.style.opacity=0);applyTheme();
 setTimeout(()=>{repaint();scenes.forEach(S=>S.sc.style.opacity='')},450);setTimeout(()=>r.classList.remove('theming'),1200)};
setInterval(()=>{const r=realPhase();if(r!==realPh){const was=tod();realPh=r;if(todOver===null&&tod()!==was)changeSky()}},60000);
window.brtaSky=n=>{todOver=n==null?null:n;changeSky()};
$$('[data-theme]').forEach(b=>b.onclick=()=>{const was=tod();theme={auto:'light',light:'dark',dark:'auto'}[theme];store.set('theme',theme);themeLabel();
 if(tod()!==was||document.documentElement.classList.contains('dark')!==(tod()===3))changeSky()});
