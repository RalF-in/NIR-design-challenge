/* small helpers shared by every page */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* every visible change goes through a short transition */
let curVT=null;
const vt=(fn,kind)=>{const r=document.documentElement;if(reduce||!document.startViewTransition){fn();if(!reduce&&kind==='fade'){const m=document.querySelector('main');m.classList.remove('fadein');void m.offsetWidth;m.classList.add('fadein')}return null}
 r.dataset.vt=kind;let t;try{t=document.startViewTransition(fn)}catch(e){delete r.dataset.vt;fn();return null}curVT=t;t.finished.finally(()=>{if(curVT===t){delete r.dataset.vt;curVT=null}});return t};
const pop=el=>{if(!el)return;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')};
const store={get(k,d){try{const v=localStorage.getItem('brta2-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('brta2-'+k,JSON.stringify(v))}catch(e){}}};
let L=store.get('lang',0); // 0 = bn, 1 = en
const num=n=>L?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const toAscii=s=>String(s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
const tr=pair=>Array.isArray(pair)?pair[L]:pair;

/* dates, money and small text helpers */
const fmtDate=(iso,opt)=>{const d=new Date(iso+'T00:00:00');if(isNaN(d))return iso;return d.toLocaleDateString(L?'en-GB':'bn-BD',opt||{day:'numeric',month:'long',year:'numeric'})};
const money=n=>L?'Tk '+Number(n).toLocaleString('en-IN'):num(Number(n).toLocaleString('en-IN'))+' টাকা';
const isoDay=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const svc=id=>DATA.services[id];
const attr=s=>esc(s);

/* every page registers itself here: {render(), enter(arg, query), title} */
const pages={};

/* the signed-in person and what they have saved, all in this browser only */
const auth={user:()=>store.get('user',null),signIn:u=>{store.set('user',u);updateAcct()},signOut:()=>{store.set('user',null);updateAcct()}};
const savedApps=()=>store.get('apps',[]);
const myApps=()=>[...savedApps(),...DATA.account.apps].sort((a,b)=>a.date<b.date?1:-1);
const updateAcct=()=>{const u=auth.user();$$('[data-acct]').forEach(a=>{a.href=u?'#account':'#login';
 const lab=tr(u?T.n_account:T.n_login);a.setAttribute('aria-label',lab);a.title=lab;const t=a.querySelector('.acct-t');if(t)t.textContent=lab;
 const i=a.querySelector('.acct-i');if(i)i.textContent=u&&u.name?u.name.trim().charAt(0):'';a.classList.toggle('in',!!u)})};

/* toast: one short line that fades away */
let toastT=0;
const toast=msg=>{let t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)};

/* hand-drawn icons, roughened by the #ibrush filter */
const sv=ds=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g filter="url(#ibrush)">${ds.map(d=>`<path d="${d}"/>`).join('')}</g></svg>`;
const ic={
card:['M3.4 6.2c5.6-.5 11.5-.6 17.3-.1.4 3.9.4 7.9-.1 11.8-5.7.5-11.5.4-17.2 0-.4-3.9-.4-7.8 0-11.7z','M8.6 9.2c1.3-.1 2.1.9 2 2-.1 1.2-1.1 1.9-2.2 1.7-1.1-.2-1.6-1.1-1.5-2 .1-.9.8-1.6 1.7-1.7z','M5.9 16c.7-1.6 1.7-2.2 2.8-2.2 1.2 0 2.1.7 2.6 2.1','M13.8 10.1c1.4-.1 2.8-.1 4.3 0M13.9 13.2c1-.1 2-.1 3 0'],
renew:['M19.6 10.6c-.9-4-5-6.6-9.1-5.8-2.2.4-3.9 1.7-5 3.4','M4.4 13.6c.9 4 5 6.6 9.1 5.8 2.2-.4 3.9-1.7 5-3.4','M4.8 3.6l.4 4.6 4.4-.6','M19.2 20.4l-.4-4.6-4.4.6'],
car:['M3.8 15.4c.4-1.9 1-3.7 1.8-5.4.5-1 1.2-1.6 2.3-1.6 3-.2 6-.2 9 0 1 .1 1.7.7 2.1 1.6.8 1.7 1.3 3.5 1.6 5.4.1.9.1 1.8 0 2.6-5.6.3-11.2.3-16.8 0-.1-.9-.1-1.8 0-2.6z','M7.6 16.4c.9 0 1.6.7 1.5 1.6 0 .9-.8 1.5-1.6 1.5-.9 0-1.5-.8-1.5-1.6 0-.8.7-1.5 1.6-1.5zM16.4 16.4c.9 0 1.6.7 1.5 1.6 0 .9-.8 1.5-1.6 1.5-.9 0-1.5-.8-1.5-1.6 0-.8.7-1.5 1.6-1.5z','M6.4 12.2c3.7-.2 7.5-.2 11.2 0'],
tax:['M6.2 3.2c3.9-.2 7.8-.2 11.6 0 .3 5.9.3 11.8 0 17.7l-2.9-1.9-3 2-2.9-2-2.9 1.9c-.3-5.9-.3-11.8.1-17.7z','M9 8.1c2-.1 4-.1 6 0M9 12c1.9-.1 3.8-.1 5.6 0'],
fit:['M12 2.8c2.3 1.2 4.6 2.1 7 2.8.2 2 .2 4 0 5.9-.6 4.4-3.3 7.7-7 9.7-3.7-2-6.4-5.3-7-9.7-.2-1.9-.2-3.9 0-5.9 2.4-.7 4.7-1.6 7-2.8z','M8.8 12.2c.8.6 1.5 1.3 2.1 2.2 1.2-1.7 2.6-3.2 4.3-4.5'],
route:['M6 16.2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zM18 3.8c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2z','M8.1 18.1c2-.1 4-.1 5.9-.2 1.8-.1 3-1.4 3-3s-1.3-2.9-3-2.9h-4c-1.7 0-3-1.3-3-3s1.3-2.9 3-3c2-.1 3.9-.1 5.9-.2'],
swap:['M3.8 8.1c4.6-.2 9.2-.2 13.9-.1M14.1 4.3c1.3 1.2 2.6 2.4 3.7 3.8-1.1 1.3-2.4 2.6-3.7 3.8','M20.2 15.9c-4.6.2-9.2.2-13.9.1M9.9 19.7c-1.3-1.2-2.6-2.4-3.7-3.8 1.1-1.3 2.4-2.6 3.7-3.8'],
result:['M7.1 3.1c2.4-.1 4.7-.1 7 0 1.7 1.6 3.3 3.3 4.8 5.1.2 4.3.2 8.6 0 12.8-3.9.2-7.9.2-11.8 0-.2-6-.2-11.9 0-17.9z','M14 3.4c0 1.6 0 3.2.1 4.8 1.6.1 3.2.1 4.8 0','M10.1 14.3c.7.5 1.3 1.1 1.8 1.8 1.2-1.5 2.5-2.8 4-4']};
Object.assign(ic,{
user:['M12 3.6c2.2-.1 3.9 1.7 3.8 3.9-.1 2.1-1.8 3.7-3.9 3.6-2-.1-3.6-1.8-3.5-3.8.1-2 1.7-3.6 3.6-3.7z','M4.6 20.2c.6-3.8 3.6-6.2 7.4-6.2 3.8 0 6.8 2.4 7.4 6.2'],
cal:['M4.2 6.1c5.2-.3 10.4-.3 15.6 0 .3 4.6.3 9.2 0 13.8-5.2.3-10.4.3-15.6 0-.3-4.6-.3-9.2 0-13.8z','M4.4 10.1c5-.2 10.1-.2 15.2 0','M8.1 3.6c0 1.2 0 2.3.1 3.5M15.9 3.6c0 1.2 0 2.3-.1 3.5','M8.2 14.2h.1M12 14.2h.1M15.8 14.2h.1M8.2 17.1h.1M12 17.1h.1'],
bell:['M6.2 16.6c.6-1.4.6-3 .6-4.6 0-3 2.2-5.6 5.2-5.7 3.1-.1 5.3 2.6 5.3 5.6 0 1.6 0 3.2.6 4.7-3.9.4-7.8.4-11.7 0z','M10.1 19.4c1.1 1 2.7 1 3.8 0','M12 3.4v2.9'],
pin:['M12 21c-3.3-3.6-6.1-7.2-6.1-10.8 0-3.5 2.7-6.3 6.1-6.3s6.1 2.8 6.1 6.3c0 3.6-2.8 7.2-6.1 10.8z','M12 7.7c1.4 0 2.5 1.1 2.4 2.5-.1 1.3-1.2 2.3-2.5 2.2-1.3-.1-2.3-1.2-2.2-2.5.1-1.2 1.1-2.2 2.3-2.2z'],
help:['M12 3.4c4.8-.1 8.7 3.8 8.6 8.6-.1 4.7-3.9 8.5-8.7 8.4-4.7-.1-8.4-3.9-8.4-8.6.1-4.6 3.9-8.4 8.5-8.4z','M9.4 9.4c.3-1.5 1.5-2.4 2.9-2.3 1.5.1 2.6 1.2 2.4 2.7-.2 1.6-2.6 1.9-2.7 3.9','M12 16.8h.1'],
doc:['M6.4 3.3c2.9-.2 5.8-.2 8.6 0 1.4 1.4 2.8 2.9 4 4.5.2 4.3.2 8.6 0 12.9-4.2.2-8.4.2-12.6 0-.2-5.8-.2-11.6 0-17.4z','M14.6 3.5c0 1.6 0 3.2.1 4.7 1.4.1 2.9.1 4.3 0','M9 12.2c2-.1 4-.1 6 0M9 15.8c2-.1 4-.1 6 0'],
dl:['M12 3.8c.1 4.6.1 9.2 0 13.7','M7.2 12.9c1.6 1.6 3.2 3.2 4.8 4.6 1.6-1.4 3.2-3 4.8-4.6','M4.4 20.3c5-.3 10.1-.3 15.2 0'],
out:['M14.2 4.3c-3.2-.2-6.4-.2-9.6 0-.3 5.1-.3 10.3 0 15.4 3.2.2 6.4.2 9.6 0','M10.2 12c3.3-.1 6.6-.1 9.8 0','M16.6 8.4c1.2 1.2 2.3 2.4 3.4 3.6-1.1 1.2-2.2 2.4-3.4 3.6'],
arrow:['M4.6 12.1c4.9-.2 9.8-.2 14.7-.1','M13.6 6.4c1.9 1.8 3.8 3.7 5.7 5.6-1.9 1.9-3.8 3.8-5.7 5.6'],
check:['M5.2 12.6c1.6 1.2 3 2.6 4.2 4.3 2.7-3.8 5.8-7.2 9.4-10.2']});
const icon=k=>sv(ic[k]);

/* status results: stepper for applications, validity bars for papers */
const results={
 app:{title:['ড্রাইভিং লাইসেন্সের আবেদন','Driving licence application'],sms:'smsQ',steps:[[['আবেদন জমা','Applied'],['১ ডিসেম্বর','1 Dec'],'done'],[['ফি জমা','Fee paid'],['১ ডিসেম্বর','1 Dec'],'done'],[['পরীক্ষা','Test'],['৮ ডিসেম্বর, উত্তীর্ণ','8 Dec, passed'],'done'],[['কার্ড ছাপা','Card printing'],['চলছে','In progress'],'now'],[['ডাকে পাঠানো','Sent by post'],['বাকি','Not yet'],'']]},
 plate:{title:['গাড়ির কাগজ','Vehicle papers'],sms:'smsQ2',bars:[[['ট্যাক্স টোকেন','Tax token'],['৩০ জুন পর্যন্ত বৈধ','Valid to 30 June'],55,''],[['ফিটনেস সনদ','Fitness certificate'],['১২ মার্চ পর্যন্ত বৈধ, দ্রুত নবায়ন করুন','Valid to 12 March, renew soon'],18,'warn'],[['রুট পারমিট','Route permit'],['প্রযোজ্য নয়','Not needed'],0,'']]},
 licence:{title:['লাইসেন্স','Licence'],sms:'smsQ2',bars:[[['লাইসেন্স','Licence'],['২০৩০ পর্যন্ত বৈধ','Valid to 2030'],72,''],[['স্মার্ট কার্ড','Smart card'],['ছাপা হয়েছে','Printed'],100,''],[['ঠিকানা বদল','Address change'],['কোনো আবেদন নেই','No request'],0,'']]}
};
let last={};
const show=(el,kind,val,instant)=>{last[el.id]=[kind,val];const r=resultFor(kind,val);let body;
 if(r.steps){const d=r.steps.findIndex(s=>s[2]!=='done'),p=(d<0?r.steps.length-1:d)/(r.steps.length-1);
  body=`<ol class="track" style="--n:${r.steps.length};--p:${p}">${r.steps.map(([a,b,c])=>`<li class="${c}"><i></i><b>${tr(a)}</b><span>${tr(b)}</span></li>`).join('')}</ol>`}
 else body=`<ul class="bars">${r.bars.map(([a,b,w,c])=>`<li class="${c}"><b>${tr(a)}</b><span>${tr(b)}</span><div class="m"><i data-w="${w}"></i></div></li>`).join('')}</ul>`;
 el.firstElementChild.innerHTML=`<div class="rin"><div class="h"><h3>${tr(r.title)}</h3><small>${esc(val)}</small></div>${body}
 <div class="sms"><p>${tr(T[r.sms])}</p><div class="row"><label class="vh" for="${el.id}-ph">${tr(T.smsL)}</label><input id="${el.id}-ph" type="tel" inputmode="tel" autocomplete="tel" placeholder="${L?'01XXXXXXXXX':'০১XXXXXXXXX'}"><button type="button" data-sms>${tr(T.smsB)}</button></div><output></output></div>
 <p class="s">${tr(T.sample)}</p></div>`;
 const fill=()=>{el.classList.add('on');el.querySelectorAll('.bars i').forEach(i=>i.style.width=i.dataset.w+'%');el.querySelectorAll('.track').forEach(t=>t.classList.add('run'))};
 if(instant)fill();else{el.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(fill))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sms]');if(!b)return;const box=b.closest('.sms'),v=toAscii(box.querySelector('input').value).replace(/[\s-]/g,''),o=box.querySelector('output');
 const ok=/^01\d{9}$/.test(v);o.textContent=tr(ok?T.smsOk:T.smsErr);o.classList.toggle('err',!ok);pop(o)});


/* a saved application shows its own progress; any other number shows the sample */
const appResult=no=>{const a=myApps().find(x=>x.no===no);if(!a||a.sample)return null;const s=svc(a.svc);
 const st=[[['আবেদন জমা','Applied'],[fmtDate(a.date,{day:'numeric',month:'short'}),fmtDate(a.date,{day:'numeric',month:'short'})],'done'],[['ফি যাচাই','Fee check'],['চলছে','In progress'],'now']];
 if(s.visit)st.push([['অফিসে উপস্থিতি','Office visit'],['বাকি','Not yet'],'']);
 st.push([['অনুমোদন','Approval'],['বাকি','Not yet'],''],[['সম্পন্ন','Complete'],['বাকি','Not yet'],'']);
 return {title:['আবেদন: '+s.title[0],s.title[1]+' application'],sms:'smsQ',steps:st}};
const resultFor=(kind,val)=>(kind==='app'&&appResult(toAscii(val).replace(/\D/g,'')))||results[kind];

/* search boxes: home (three modes), service page (application) and the track page (three modes) */
const searches=[];
const rules={plate:v=>/\d{2}\s*-?\s*\d{4}\s*$/.test(v),licence:v=>/^\D{1,8}\d{7,}$/u.test(v.replace(/\s/g,'')),app:v=>/^\d{6,}$/.test(v.replace(/[\s-]/g,''))};
const clearErr=f=>{const m=f.querySelector('.err');m.hidden=true;m.innerHTML='';f.querySelector('input').removeAttribute('aria-invalid')};
const setErr=(f,why,kind)=>{const m=f.querySelector('.err'),inp=f.querySelector('input');inp.setAttribute('aria-invalid','true');
 m.dataset.why='e_'+why;m.innerHTML=`<span>${tr(T['e_'+why])}</span><button type="button" class="try" data-k="${kind}">${tr(T.trySample)}</button>`;m.hidden=false;
 f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')};
const makeSearch=(f,el,opt={})=>{const S={f,el,mode:opt.mode||'app',inp:f.querySelector('input'),tabs:[...f.querySelectorAll('[role=tab]')],hint:f.querySelector('.hint'),onDone:opt.onDone};
 S.setMode=(m,focus)=>{S.mode=m;clearErr(f);const i=S.tabs.findIndex(x=>x.dataset.m===m);S.tabs.forEach(x=>{x.setAttribute('aria-selected',x.dataset.m===m);x.tabIndex=x.dataset.m===m?0:-1});
  const pill=f.querySelector('.pill');if(pill)pill.style.transform=`translateX(${i*100}%)`;S.words();if(S.hint)pop(S.hint);if(focus)S.inp.focus()};
 S.words=()=>{S.inp.placeholder=ph[S.mode][L];if(S.hint)S.hint.textContent=hints[S.mode][L]};
 S.tabs.forEach(b=>b.onclick=()=>S.setMode(b.dataset.m,true));
 /* arrow keys move between the three tabs */
 f.addEventListener('keydown',e=>{const i=S.tabs.indexOf(e.target);if(i<0||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const n=S.tabs[(i+(e.key==='ArrowRight'?1:-1)+S.tabs.length)%S.tabs.length];S.setMode(n.dataset.m);n.focus()});
 S.run=()=>{const raw=S.inp.value.trim(),kind=S.mode;
  if(!raw||!rules[kind](toAscii(raw))){setErr(f,raw?kind:'empty',kind);el.classList.remove('on');delete last[el.id];S.inp.focus();return}
  clearErr(f);const btn=f.querySelector('.go');btn.classList.add('busy');btn.setAttribute('aria-busy','true');
  el.firstElementChild.innerHTML=`<div class="rin skel" role="status"><span class="brush"></span><i></i><i></i><i></i><p>${tr(T.loading)}</p></div>`;el.classList.add('on');
  clearTimeout(f._t);f._t=setTimeout(()=>{btn.classList.remove('busy');btn.removeAttribute('aria-busy');show(el,kind,raw);S.onDone&&S.onDone(kind,raw)},reduce?150:1100)};
 f.addEventListener('submit',e=>{e.preventDefault();S.run()});
 S.inp.addEventListener('input',()=>clearErr(f));
 f.addEventListener('click',e=>{const t=e.target.closest('.try');if(!t)return;S.inp.value=ph[t.dataset.k][L];S.run()});
 f.addEventListener('animationend',()=>f.classList.remove('shake'));
 S.words();searches.push(S);return S};
/* fill a search box from outside, for example from a recent search or the account page */
const runSearch=(S,kind,val)=>{if(S.tabs.length)S.setMode(kind);S.inp.value=val;S.run()};

/* ---------- readability ---------- */
let fs=store.get('fs',1),hc=store.get('hc2',true);
const sizes=[1,1.15,1.3];
const applyAccess=()=>{document.documentElement.style.setProperty('--fs',fs);document.documentElement.classList.toggle('hc',hc);
 $$('.sizes button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fs===fs));$$('[data-hc]').forEach(b=>b.setAttribute('aria-pressed',hc));
 store.set('fs',fs);store.set('hc2',hc);requestAnimationFrame(()=>{resizeAll(true);layoutRoad();drift()})};
$$('.sizes button').forEach(b=>b.onclick=()=>{if(fs===+b.dataset.fs)return;fs=+b.dataset.fs;vt(applyAccess,'fade')});
$$('[data-hc]').forEach(b=>b.onclick=()=>{hc=!hc;vt(applyAccess,'fade')});
