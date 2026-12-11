/* home page and the eight service pages */

/* ---------- home ---------- */
const tileHTML=id=>{const s=svc(id);return `<li data-drift><a href="#service/${id}"><span class="ic">${sv(ic[s.ic])}</span><span class="disp">${tr(s.title)}</span><small><i${s.visit?' class="v"':''}></i>${tr(s.short)}</small></a></li>`};
const homeSearch=makeSearch($('#find'),$('#res'),{mode:'plate'});
pages.home={title:()=>'',render(){
 $('#tiles').innerHTML=DATA.order.map(tileHTML).join('');
 $('#notes').innerHTML=DATA.notices.slice(0,4).map(n=>`<li><a href="#notice/${n.id}">${tr(n.title)}</a><time datetime="${n.date}">${fmtDate(n.date,{day:'numeric',month:'long'})}</time></li>`).join('');
 const sel=$('#odist'),i=Math.max(0,sel.selectedIndex);sel.innerHTML=DATA.divisions.map((d,k)=>`<option value="${k}">${tr(d)}</option>`).join('');sel.selectedIndex=i;homeOffice()}};
const homeOffice=()=>{const d=+$('#odist').value||0,list=DATA.offices.filter(o=>o.d===d);
 $('#oinfo').innerHTML=`${list.map(o=>tr(o.name)).join(L?', ':', ')}${tr(T.officeline)} <a href="#offices?d=${d}">${tr(T.alloffices)}</a>`};
$('#odist').onchange=()=>{homeOffice();pop($('#oinfo'))};

/* ---------- service page ---------- */
let curSvc='licence';
const svcSearch=makeSearch($('#find2'),$('#res2'),{mode:'app'});
const docKey=()=>'docs-'+curSvc;
pages.service={title:()=>tr(svc(curSvc).title),
 enter(arg){if(arg!==curSvc){curSvc=arg;$('#res2').classList.remove('on');delete last.res2;clearErr($('#find2'));$('#q2').value=''}},
 render(){const s=svc(curSvc),id=curSvc;
  $('#svc-crumb').textContent=tr(s.title);$('#svc-h1').innerHTML=tr(s.h1);$('#svc-lede').textContent=tr(s.lede);
  $('#find2 .go span').textContent=tr(id==='result'?T.seeres:T.check);
  const acts=[];if(s.form)acts.push(`<a class="btn primary" href="#apply/${id}">${tr(T.apply)} ${icon('arrow')}</a>`);
  if(s.visit)acts.push(`<a class="btn" href="#appointment?s=${id}">${icon('cal')} ${tr(T.book)}</a>`);
  if(!s.visit)acts.push(`<span class="badge">${tr(T.online)}</span>`);
  $('#svc-acts').innerHTML=acts.join('');
  $('#steps').innerHTML=s.steps.map(([b,p,v],i)=>`<li${v?' class="visit"':''}><span class="n">${num(i+1)}</span><b>${tr(b)}</b><p>${tr(p)}</p>${v?`<em>${tr(T.visit)}</em>`:''}</li>`).join('');
  const saved=store.get(docKey(),[]);
  $('#docs').innerHTML=s.docs.map(([t,d,req],i)=>`<li><label><input type="checkbox" data-i="${i}"${saved.includes(i)?' checked':''}><span>${tr(t)}<small>${tr(d)}${req?'':` · ${tr(T.optional)}`}</small></span></label></li>`).join('');cnt();
  $('#svc-fees').hidden=!s.fees.length;$('#svc-nofee').hidden=!!s.fees.length;
  $('#feet').innerHTML=s.fees.map(r=>`<tr><td data-l="${tr(T.c_type)}">${tr(r[0])}</td><td data-l="${tr(T.c_valid)}">${tr(r[1])}</td><td data-l="${tr(T.c_fee)}">${money(r[2])}</td></tr>`).join('');
  $('#faq').innerHTML=s.faq.map(([q,a])=>`<details><summary>${tr(q)}</summary><p>${tr(a)}</p></details>`).join('')+`<p class="note">${tr(T.note)}</p>`;
  $('#svc-more').innerHTML=DATA.order.filter(k=>k!==id).map(k=>`<li><a href="#service/${k}"><span class="ic">${sv(ic[svc(k).ic])}</span>${tr(svc(k).title)}</a></li>`).join('');
  requestAnimationFrame(layoutRoad)}};
const cnt=()=>{const s=svc(curSvc),c=$$('#docs input').filter(x=>x.checked);$('#count').textContent=L?`${c.length} of ${s.docs.length} ready`:`${num(s.docs.length)}টির মধ্যে ${num(c.length)}টি প্রস্তুত`;$('#meter').style.width=(c.length/s.docs.length*100)+'%';store.set(docKey(),c.map(x=>+x.dataset.i))};
$('#docs').onchange=cnt;

/* ---------- scroll: small drift and hero depth ---------- */
const drift=()=>{if(reduce)return;const vh=innerHeight;
 for(const S of scenes)if(S.h.offsetParent){S.sc.style.transform=`translateY(${Math.min(scrollY,S.H)*.3}px)`}
 $$('.view.on [data-drift]').forEach(el=>{const r=el.getBoundingClientRect(),top=r.top-(el._o||0);if(top>vh+120||r.bottom<-120)return;
  const col=el.parentElement&&el.parentElement.classList.contains('tiles')?[...el.parentElement.children].indexOf(el)%4:0;
  const p=Math.max(0,Math.min(1,(vh-top)/(vh*.5)-col*.1)),e=1-Math.pow(1-p,3);
  el._o=(1-e)*18;el.style.transform=`translateY(${el._o}px)`})};

/* ---------- service road painted by scroll ---------- */
const road=$('#road');let RL=0,ys=[];
const layoutRoad=()=>{if(!road.offsetParent)return;const W=road.clientWidth,H=road.clientHeight,narrow=W<700,st=svc(curSvc).steps;
 const lis=$$('#steps li'),pts=[[narrow?28:W/2,0]];
 lis.forEach((li,i)=>pts.push([narrow?28+(i%2?8:-6):W/2+(i%2?-70:70),li.offsetTop+li.offsetHeight/2]));pts.push([narrow?28:W/2,H]);
 let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],ym=(y0+y1)/2;d+=` C${x0} ${ym} ${x1} ${ym} ${x1} ${y1}`}
 for(const id of ['rbase','rdash','rlit'])$('#'+id).setAttribute('d',d);
 $('#rbase').style.strokeWidth=narrow?30:46;
 const lit=$('#rlit');RL=lit.getTotalLength?lit.getTotalLength():0;lit.style.strokeDasharray=RL;
 ys=pts.slice(1,-1).map(p=>p[1]);
 $('#stops').innerHTML=pts.slice(1,-1).map((p,i)=>`<circle class="stop${st[i]&&st[i][2]?' visit':''}" cx="${p[0]}" cy="${p[1]}" r="${narrow?8:11}"/>`).join('');drive()};
const drive=()=>{if(!RL||!road.offsetParent)return;const r=road.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.55-r.top)/r.height));
 const lit=$('#rlit'),len=RL*p;lit.style.strokeDashoffset=RL-len;
 const a=lit.getPointAtLength(len),b=lit.getPointAtLength(Math.min(RL,len+2)),ang=len>=RL?0:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI-90;
 $('#car').setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${ang})`);
 const stops=$$('#stops circle'),lis=$$('#steps li');
 ys.forEach((y,i)=>{const on=a.y>=y-2;stops[i]&&stops[i].classList.toggle('on',on);lis[i]&&lis[i].classList.toggle('on',on)})};

/* the top bar slides away while reading down and comes back on the way up */
const topb=document.querySelector('.top'),govb=document.querySelector('.gov'),mbar=document.querySelector('.mbar');let lastY=scrollY;
const barWatch=()=>{const y=Math.max(0,scrollY),d=y-lastY,g=govb?govb.offsetHeight:0;
 topb.classList.toggle('stuck',y>g);
 const keep=y<g+140||topb.querySelector('nav.open')||topb.contains(document.activeElement)&&document.activeElement!==document.body;
 if(keep||d<-6)topb.classList.remove('away');else if(d>6)topb.classList.add('away');
 if(mbar){const mk=y<g+140||mbar.querySelector('[aria-expanded=true]')||(innerHeight+y>=document.documentElement.scrollHeight-8);if(mk||d<-6)mbar.classList.remove('away');else if(d>6)mbar.classList.add('away')}
 $('#totop')&&$('#totop').classList.toggle('on',y>innerHeight*1.5);
 if(Math.abs(d)>6||y<g+140)lastY=y};
topb.addEventListener('focusin',()=>topb.classList.remove('away'));mbar&&mbar.addEventListener('focusin',()=>mbar.classList.remove('away'));
let sraf=0;const onScroll=()=>{if(!sraf)sraf=requestAnimationFrame(()=>{sraf=0;drive();drift();barWatch()})};
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
const rro=new ResizeObserver(()=>layoutRoad());rro.observe(road);
