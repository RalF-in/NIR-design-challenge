/* the rest of the portal: track, sign in, account, apply, office visit, notices, offices, fees, help, not found.
   Everything is sample data and stays in this browser. Each page keeps its own state, so a language switch
   redraws it without losing what was typed. */

Object.assign(T,{
 fb_again:['আরেকটি বার্তা পাঠান','Send another message'],
 nt_back:['সব নোটিশ','All notices'],
 your_no:['আপনার মোবাইল','Your mobile'],
 sample_tag:['নমুনা','Sample'],
 drafts:['খসড়া আছে','Draft saved'],
 fee_pick:['ফি বেছে নিন','Choose the fee'],
 none_sel:['কিছু বাছাই করা হয়নি','Nothing chosen yet'],
 open_svc:['সেবার বিস্তারিত','Service details'],
 renew_lic:['লাইসেন্স নবায়ন','Renew licence']
});

/* ---------- shared pieces ---------- */
const phead=(crumb,h,lede,extra='')=>`<header class="phead"><div class="wrap"><p class="crumb"><a href="#home">${tr(T.n_home)}</a> / ${crumb}</p><h1 tabindex="-1">${h}</h1>${lede?`<p class="lede">${lede}</p>`:''}${extra}</div></header>`;
const btn=(label,o={})=>`<button type="${o.type||'button'}" class="btn${o.cls?' '+o.cls:''}"${o.act?` data-act="${o.act}"`:''}${o.attrs?' '+o.attrs:''}>${label}</button>`;
/* one labelled field with its hint and its error; errors are text keys so they follow the language */
const fld=o=>{const d=[o.hint?o.id+'-h':'',o.err?o.id+'-e':''].filter(Boolean).join(' ');
 const a=`id="${o.id}" name="${o.k||o.id}"${d?` aria-describedby="${d}"`:''}${o.err?' aria-invalid="true"':''}${o.opt?'':' aria-required="true"'} ${o.attrs||''}`;
 let c;
 if(o.opts)c=`<select ${a}><option value="">${tr(T.choose)}</option>${o.opts.map((x,i)=>`<option value="${i}"${o.val!==''&&o.val!=null&&+o.val===i?' selected':''}>${esc(tr(x))}</option>`).join('')}</select>`;
 else if(o.ta)c=`<textarea ${a} rows="${o.rows||4}">${esc(o.val||'')}</textarea>`;
 else c=`<input ${a} type="${o.type||'text'}" value="${esc(o.val||'')}">`;
 return `<div class="fld${o.err?' bad':''}${o.cls?' '+o.cls:''}"><label for="${o.id}">${o.label}${o.opt?` <span class="opt">(${tr(T.optional)})</span>`:''}</label>${c}${o.hint?`<small class="fh" id="${o.id}-h">${o.hint}</small>`:''}${o.err?`<small class="fe" id="${o.id}-e">${tr(T[o.err])}</small>`:''}</div>`};
const clearFld=el=>{const f=el.closest('.fld');if(!f)return;f.classList.remove('bad');el.removeAttribute('aria-invalid');const e=f.querySelector('.fe');if(e)e.remove()};
/* redraw without losing the place: focus goes back to the same field */
const keepFocus=(fn)=>{const a=document.activeElement,id=a&&a.id,nm=a&&a.name,val=a&&a.value;fn();
 let el=id&&document.getElementById(id);if(!el&&nm)el=document.querySelector(`.view.on [name="${nm}"][value="${window.CSS&&CSS.escape?CSS.escape(val):val}"]`);if(el&&el.focus)el.focus({preventScroll:true})};
const focusFirstBad=root=>{const b=root.querySelector('[aria-invalid=true]');if(b){b.focus();return true}return false};
const t2=t=>num(t); // 24 hour clock, digits in the page language
const mob=v=>toAscii(v).replace(/[\s-]/g,'');
const okMob=v=>/^01[3-9]\d{8}$/.test(mob(v));
const rand=n=>Math.floor(Math.random()*n);
const dlSample=(name,lines)=>{if(!window.Blob||!URL.createObjectURL){toast(tr(T.forms_note));return}
 const u=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)};
const copyText=v=>{const done=()=>toast(tr(T.copied));if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,done);else done()};
const modeName=k=>tr({plate:T.m_plate,licence:T.m_licence,app:T.m_app}[k]);
const officeName=id=>{const o=DATA.offices.find(x=>x.id===id);return o?tr(o.name):''};

/* ---------- track ---------- */
const addRecent=(k,v)=>{const r=store.get('recent',[]).filter(x=>!(x[0]===k&&toAscii(x[1])===toAscii(v)));r.unshift([k,v]);store.set('recent',r.slice(0,5));if(pages.track)pages.track.render()};
homeSearch.onDone=addRecent;svcSearch.onDone=addRecent;
const trackS=makeSearch($('#find3'),$('#res3'),{mode:'app',onDone:addRecent});
pages.track={title:()=>tr(T.h_track),
 enter(a,q){if(q.no)runSearch(trackS,'app',q.no);else if(q.plate)runSearch(trackS,'plate',q.plate)},
 render(){const r=store.get('recent',[]),u=auth.user();
  const rec=r.length?`<ul class="list">${r.map(([k,v],i)=>`<li><button type="button" class="row" data-ri="${i}"><small>${modeName(k)}</small><b>${esc(L?toAscii(v):v)}</b>${icon('arrow')}</button></li>`).join('')}</ul>${btn(tr(T.clear),{cls:'ghost sm',act:'clear'})}`:`<p class="empty">${tr(T.norecent)}</p>`;
  const mine=u?(myApps().length?`<ul class="list">${myApps().map(a=>`<li><button type="button" class="row" data-no="${a.no}"><small>${num(fmtDate(a.date,{day:'numeric',month:'short',year:'numeric'}))}${a.sample?' · '+tr(T.sample_tag):''}</small><b>${tr(svc(a.svc).title)}</b><span class="no">${num(a.no)}</span>${icon('arrow')}</button></li>`).join('')}</ul>`:`<p class="empty">${tr(T.no_apps)}</p>`)
   :`<p class="empty">${tr(T.mine_signin)}</p><a class="btn" href="#login?next=%23track">${icon('user')} ${tr(T.n_login)}</a>`;
  $('#trk-more').innerHTML=`<div class="raised"><h2 class="h3">${tr(T.recent)}</h2>${rec}</div><div class="raised"><h2 class="h3">${tr(T.mine)}</h2>${mine}</div>`}};
$('#trk-more').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.act==='clear'){store.set('recent',[]);pages.track.render();$('#q3').focus();return}
 const go=(k,v)=>{runSearch(trackS,k,v);scrollTo({top:0,behavior:reduce?'auto':'smooth'})};
 if(b.dataset.ri!=null){const [k,v]=store.get('recent',[])[+b.dataset.ri]||[];if(k)go(k,v)}
 else if(b.dataset.no)go('app',b.dataset.no)});

/* ---------- sign in: mobile, one-time code, name ---------- */
const LG={step:0,mob:'',code:'',name:'',err:'',until:0,next:''};
const lgLeft=()=>Math.max(0,Math.ceil((LG.until-Date.now())/1000));
pages.login={title:()=>tr(T.h_login),
 enter(a,q){LG.next=q.next||'';LG.err=''},
 render(){const v=$('#v-login'),st=[T.ls1,T.ls2,T.ls3],s=LG.step;let body;
  if(s===0)body=fld({id:'lg-mob',k:'mob',label:tr(T.ls1),type:'tel',val:LG.mob,err:LG.err,attrs:`inputmode="tel" autocomplete="tel" placeholder="${L?'01XXXXXXXXX':'০১XXXXXXXXX'}"`})+btn(tr(T.sendcode)+' '+icon('arrow'),{type:'submit',cls:'primary wide'});
  else if(s===1)body=`<p class="ok" role="status">${tr(T.otp_sent)}</p><p class="meta">${tr(T.your_no)}: <b>${num(mob(LG.mob))}</b> ${btn(tr(T.change_no),{cls:'link',act:'change'})}</p>`
   +fld({id:'lg-code',k:'code',label:tr(T.otp),val:LG.code,err:LG.err,attrs:`inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="${L?'123456':'১২৩৪৫৬'}"`})
   +btn(tr(T.verify)+' '+icon('arrow'),{type:'submit',cls:'primary wide'})+`<p class="meta"><button type="button" class="link" data-act="resend"${lgLeft()?' disabled':''}>${tr(T.resend)}</button> <span id="lg-cd">${lgLeft()?`${tr(T.resend_in)} ${num(lgLeft())} ${tr(T.sec)}`:''}</span></p>`;
  else body=fld({id:'lg-name',k:'name',label:tr(T.yourname),val:LG.name,err:LG.err,hint:tr(T.name_hint),attrs:'autocomplete="name"'})+btn(tr(T.cont)+' '+icon('arrow'),{type:'submit',cls:'primary wide'});
  v.innerHTML=phead(`<span>${tr(T.h_login)}</span>`,tr(T.h_login),tr(T.login_lede))+`<section class="tight"><div class="wrap narrow"><div class="raised panel">
  <ol class="track run" style="--n:3;--p:${s/2}">${st.map((x,i)=>`<li class="${i<s?'done':i===s?'now':''}"${i===s?' aria-current="step"':''}><i></i><b>${tr(x)}</b></li>`).join('')}</ol>
  <form id="lg-form" novalidate>${body}</form><p class="note">${tr(T.login_note)}</p></div></div></section>`}};
$('#v-login').addEventListener('submit',e=>{e.preventDefault();const f=e.target,fv=n=>f.querySelector(`[name="${n}"]`).value;LG.err='';
 if(LG.step===0){LG.mob=fv('mob');if(!okMob(LG.mob)){LG.err='smsErr'}else{LG.step=1;LG.code='';LG.until=Date.now()+30000}}
 else if(LG.step===1){LG.code=fv('code');if(toAscii(LG.code).trim()!=='123456')LG.err='otp_err';else{LG.step=2;const u=store.get('known',{})[mob(LG.mob)];if(u)LG.name=u}}
 else{LG.name=fv('name').trim();if(LG.name.length<2)LG.err='err_req';else{const m=mob(LG.mob),k=store.get('known',{});k[m]=LG.name;store.set('known',k);
  auth.signIn({name:LG.name,mob:m});const next=LG.next&&LG.next.startsWith('#')&&!LG.next.startsWith('#login')?LG.next:'#account';Object.assign(LG,{step:0,mob:'',code:'',name:'',err:'',next:''});
  toast(`${tr(T.hello)}, ${auth.user().name}`);goTo(next);return}}
 pages.login.render();const i=$('#v-login form input');if(i)i.focus()});
$('#v-login').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.act==='change'){LG.step=0;LG.err='';pages.login.render();$('#lg-mob').focus()}
 if(b.dataset.act==='resend'&&!lgLeft()){LG.until=Date.now()+30000;LG.err='';pages.login.render();toast(tr(T.otp_sent));$('#lg-code').focus()}});
$('#v-login').addEventListener('input',e=>{if(e.target.name&&LG.step<3)clearFld(e.target)});
setInterval(()=>{if(LG.step!==1||!$('#v-login').classList.contains('on'))return;const cd=$('#lg-cd'),b=$('#v-login [data-act=resend]');if(!cd||!b)return;
 const s=lgLeft();cd.textContent=s?`${tr(T.resend_in)} ${num(s)} ${tr(T.sec)}`:'';b.disabled=!!s},1000);

/* ---------- my account ---------- */
const appts=()=>store.get('appts',[]).slice().sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1);
let accAsk=null;
const validTo=iso=>L?'Valid to '+fmtDate(iso):fmtDate(iso)+' পর্যন্ত বৈধ';
pages.account={title:()=>tr(T.n_account),
 enter(){accAsk=null},
 render(){const v=$('#v-account'),u=auth.user();if(!u){v.innerHTML='';return}const A=DATA.account,ap=myApps(),vs=appts();
  const apps=ap.length?`<ul class="list">${ap.map(a=>`<li><div class="row static"><small>${tr(T.done_no)} ${num(a.no)} · ${fmtDate(a.date)}${a.sample?' · '+tr(T.sample_tag):''}</small><b>${tr(svc(a.svc).title)}</b></div><a class="btn sm" href="#track?no=${a.no}">${tr(T.go_track)}</a></li>`).join('')}</ul>`:`<p class="empty">${tr(T.no_apps)}</p>`;
  const veh=A.vehicles.map(x=>`<article class="vcard"><span class="ic">${icon('car')}</span><div><h3>${tr(x.plate)}</h3><p class="meta">${tr(x.model)}</p>
   <ul class="bars"><li class="${x.tax[1]<25?'warn':''}"><b>${tr(results.plate.bars[0][0])}</b><span>${validTo(x.tax[0])}</span><div class="m"><i style="width:${x.tax[1]}%"></i></div></li><li class="${x.fit[1]<25?'warn':''}"><b>${tr(results.plate.bars[1][0])}</b><span>${validTo(x.fit[0])}</span><div class="m"><i style="width:${x.fit[1]}%"></i></div></li></ul>
   <p class="acts"><a class="btn sm" href="#apply/tax">${tr(T.pay_tax)}</a><a class="btn sm ghost" href="#apply/fitness">${tr(T.renew_fit)}</a></p></div></article>`).join('');
  const lic=A.licence;
  const card=`<article class="lcard"><div class="lc-top"><span class="seal"><img src="img/brta-emblem.webp" alt="" width="34" height="34"></span><b>${tr(T.org)}</b></div>
   <dl><div><dt>${tr(T.lic_no)}</dt><dd>${num(lic.no.replace(/^DK/,'DK '))}</dd></div><div><dt>${tr(T.lic_cls)}</dt><dd>${tr(lic.cls)}</dd></div><div><dt>${tr(T.lic_type)}</dt><dd>${tr(lic.type)}</dd></div><div><dt>${tr(T.lic_valid)}</dt><dd>${fmtDate(lic.until)}</dd></div></dl>
   <p class="lc-name">${esc(u.name)}</p></article><p class="acts"><a class="btn sm" href="#apply/renewal">${tr(T.renew_lic)}</a></p>`;
  const visits=vs.length?`<ul class="list">${vs.map(a=>`<li${accAsk===a.id?' class="asking"':''}><div class="row static"><small>${fmtDate(a.date,{weekday:'long',day:'numeric',month:'long'})} · ${t2(a.time)} · ${tr(T.ap_token)} ${num(a.token)}</small><b>${tr(svc(a.svc).title)}</b><span class="no">${officeName(a.office)}</span></div>
   ${accAsk===a.id?`<div class="ask" role="group" aria-label="${tr(T.cancelq)}"><span>${tr(T.cancelq)}</span>${btn(tr(T.yes_cancel),{cls:'sm danger',act:'yes',attrs:`data-id="${a.id}"`})}${btn(tr(T.keep),{cls:'sm ghost',act:'keep'})}</div>`:btn(tr(T.cancel),{cls:'sm ghost',act:'ask',attrs:`data-id="${a.id}"`})}</li>`).join('')}</ul>`:`<p class="empty">${tr(T.no_appts)}</p>`;
  v.innerHTML=phead(`<span>${tr(T.n_account)}</span>`,`${tr(T.hello)}, ${esc(u.name)}`,tr(T.acc_lede),`<p class="acts"><a class="btn primary" href="#apply">${icon('doc')} ${tr(T.new_app)}</a><a class="btn" href="#appointment">${icon('cal')} ${tr(T.book)}</a>${btn(icon('out')+' '+tr(T.signout),{cls:'ghost',act:'signout'})}</p>`)
   +`<section class="tight"><div class="wrap grid2"><div class="raised"><h2 class="h3">${tr(T.my_apps)}</h2>${apps}</div><div class="raised"><h2 class="h3">${tr(T.my_appts)}</h2>${visits}</div>
   <div><h2 class="h3 sec-h">${tr(T.my_vehicles)}</h2>${veh}</div><div><h2 class="h3 sec-h">${tr(T.my_licence)}</h2>${card}</div></div>
   <div class="wrap"><p class="note">${tr(T.acc_sample)}</p></div></section>`}};
$('#v-account').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='signout'){auth.signOut();toast(tr(T.signout));goTo('#home');return}
 if(a==='ask'){accAsk=+b.dataset.id;pages.account.render();const y=$('#v-account [data-act=yes]');y&&y.focus()}
 if(a==='keep'){const id=accAsk;accAsk=null;pages.account.render();const c=$(`#v-account [data-act=ask][data-id="${id}"]`);c&&c.focus()}
 if(a==='yes'){store.set('appts',store.get('appts',[]).filter(x=>x.id!==+b.dataset.id));accAsk=null;pages.account.render();toast(tr(T.cancel)+' ✓')}});

/* ---------- online application: four steps, a draft kept in this browser ---------- */
const AP={svc:null,step:0,v:{},files:{},fee:0,pay:0,agree:false,errs:{},top:false,done:null};
const apLoad=id=>{const d=store.get('draft-'+id,null),u=auth.user()||{};
 Object.assign(AP,{svc:id,step:d?d.step:0,v:d?d.v:{name:u.name||'',mob:u.mob||''},files:d?d.files:{},fee:d?d.fee:0,pay:d?d.pay:0,agree:false,errs:{},top:false,done:null})};
let apT=0;const apSave=()=>{clearTimeout(apT);apT=setTimeout(()=>{if(AP.svc&&!AP.done)store.set('draft-'+AP.svc,{step:AP.step,v:AP.v,files:AP.files,fee:AP.fee,pay:AP.pay})},250)};
const age=iso=>{const b=new Date(iso+'T00:00:00'),n=today();let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||n.getMonth()===b.getMonth()&&n.getDate()<b.getDate())a--;return a};
const apCheck=step=>{const s=svc(AP.svc),v=AP.v,e={};
 if(step===0){if(!(v.name||'').trim())e.name='err_req';const n=toAscii(v.nid||'').replace(/\D/g,'');if(!n)e.nid='err_req';else if(![10,13,17].includes(n.length))e.nid='err_nid';
  if(!v.dob)e.dob='err_req';else if(isNaN(new Date(v.dob))||age(v.dob)<18)e.dob='err_dob';
  if(!v.mob)e.mob='err_req';else if(!okMob(v.mob))e.mob='smsErr';if(v.district===''||v.district==null)e.district='err_req';if(!(v.addr||'').trim())e.addr='err_req'}
 if(step===1)s.form.forEach(f=>{const x=v['f_'+f.k];if(x==null||String(x).trim()==='')e['f_'+f.k]='err_req'});
 if(step===2)s.docs.forEach(([,,req],i)=>{if(req&&!AP.files[i])e['doc'+i]='err_docs'});
 if(step===3&&!AP.agree)e.agree='err_agree';
 return e};
const apVal=(f,x)=>f.o?(x===''||x==null?'':tr(f.o[+x])):esc(x||'');
pages.apply={title:()=>AP.svc?tr(svc(AP.svc).title)+' · '+tr(T.h_apply):tr(T.h_apply),
 enter(a){if(!a||!svc(a)||!svc(a).form){AP.svc=null;return}if(AP.svc!==a||AP.done)apLoad(a)},
 render(){const v=$('#v-apply');
  if(!AP.svc){const list=DATA.order.filter(k=>svc(k).form);
   v.innerHTML=phead(`<span>${tr(T.h_apply)}</span>`,tr(T.h_apply),tr(T.pick_svc))+`<section class="tight"><div class="wrap"><ul class="tiles">${list.map(k=>{const s=svc(k),d=store.get('draft-'+k,null);
    return `<li><a href="#apply/${k}"><span class="ic">${sv(ic[s.ic])}</span><span class="disp">${tr(s.title)}</span><small><i${s.visit?' class="v"':''}></i>${d?tr(T.drafts):tr(s.short)}</small></a></li>`}).join('')}</ul></div></section>`;return}
  const s=svc(AP.svc),id=AP.svc,crumb=`<a href="#service/${id}">${tr(s.title)}</a> / <span>${tr(T.h_apply)}</span>`;
  if(AP.done){v.innerHTML=phead(crumb,tr(T.done_h),'')+`<section class="tight"><div class="wrap narrow"><div class="raised panel done">
   <span class="big-ic">${icon('check')}</span><p class="meta">${tr(s.title)}</p><p class="label">${tr(T.done_no)}</p><p class="appno" id="ap-no">${num(AP.done.no)}</p>
   <p class="acts center">${btn(tr(T.copy),{cls:'sm ghost',act:'copy'})}</p><p>${tr(T.done_p)}</p>
   <p class="acts center"><a class="btn primary" href="#track?no=${AP.done.no}">${tr(T.go_track)} ${icon('arrow')}</a><a class="btn" href="#account">${tr(T.n_account)}</a>${s.visit?`<a class="btn ghost" href="#appointment?s=${id}">${tr(T.book)}</a>`:''}</p></div></div></section>`;return}
  const st=[T.a_s1,T.a_s2,T.a_s3,T.a_s4],k=AP.step,E=AP.errs,x=AP.v;let body='';
  if(k===0)body=`<div class="cols">${fld({id:'ap-name',k:'name',label:tr(T.f_name),val:x.name,err:E.name,attrs:'autocomplete="name"',cls:'span2'})}
   ${fld({id:'ap-nid',k:'nid',label:tr(T.f_nid),val:x.nid,err:E.nid,hint:tr(T.err_nid),attrs:'inputmode="numeric" autocomplete="off"'})}
   ${fld({id:'ap-dob',k:'dob',label:tr(T.f_dob),type:'date',val:x.dob,err:E.dob,attrs:`max="${isoDay(today())}" autocomplete="bday"`})}
   ${fld({id:'ap-mob',k:'mob',label:tr(T.smsL),type:'tel',val:x.mob,err:E.mob,attrs:'inputmode="tel" autocomplete="tel"'})}
   ${fld({id:'ap-district',k:'district',label:tr(T.f_district),opts:DATA.districts,val:x.district,err:E.district})}
   ${fld({id:'ap-addr',k:'addr',label:tr(T.f_addr),ta:1,rows:3,val:x.addr,err:E.addr,attrs:'autocomplete="street-address"',cls:'span2'})}</div>`;
  if(k===1)body=`<div class="cols">${s.form.map(f=>fld({id:'ap-f-'+f.k,k:'f_'+f.k,label:tr(f.l),opts:f.o,val:x['f_'+f.k],err:E['f_'+f.k],attrs:f.p?`placeholder="${esc(tr(f.p))}"`:''})).join('')}</div>`;
  if(k===2)body=`<p class="meta">${tr(T.up_hint)}</p><ul class="uploads">${s.docs.map(([t,d,req],i)=>{const f=AP.files[i],er=E['doc'+i];
   return `<li class="${f?'has':''}${er?' bad':''}"><div><b>${tr(t)}${req?'':` <span class="opt">(${tr(T.optional)})</span>`}</b><small>${f?`${icon('doc')} ${esc(f.name)} · ${num((f.size/1024).toFixed(0))} KB`:tr(d)}</small>${er?`<small class="fe" id="ap-doc${i}-e">${tr(T[er])}</small>`:''}</div>
   <div class="up"><input type="file" id="ap-doc${i}" class="vh" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" data-doc="${i}"${er?` aria-invalid="true" aria-describedby="ap-doc${i}-e"`:''}><label for="ap-doc${i}" class="btn sm${f?' ghost':''}" tabindex="0" role="button" data-pick="${i}">${f?tr(T.replace):tr(T.upload)}</label>${f?btn(tr(T.remove),{cls:'sm link',act:'rm',attrs:`data-i="${i}"`}):''}</div></li>`}).join('')}</ul>`;
  if(k===3){const row=(l,val,step)=>`<div><dt>${l}</dt><dd>${val||'—'}</dd></div>`,ed=n=>btn(tr(T.edit),{cls:'sm link',act:'edit',attrs:`data-step="${n}"`});
   body=`<div class="rev"><div class="rh"><h3>${tr(T.a_s1)}</h3>${ed(0)}</div><dl>${row(tr(T.f_name),esc(x.name))}${row(tr(T.f_nid),num(esc(x.nid||'')))}${row(tr(T.f_dob),x.dob?fmtDate(x.dob):'')}${row(tr(T.smsL),num(mob(x.mob||'')))}${row(tr(T.f_district),x.district!==''&&x.district!=null?tr(DATA.districts[+x.district]):'')}${row(tr(T.f_addr),esc(x.addr||''))}</dl>
    <div class="rh"><h3>${tr(T.a_s2)}</h3>${ed(1)}</div><dl>${s.form.map(f=>row(tr(f.l),apVal(f,x['f_'+f.k]))).join('')}</dl>
    <div class="rh"><h3>${tr(T.a_s3)}</h3>${ed(2)}</div><dl>${s.docs.map(([t],i)=>row(tr(t),AP.files[i]?esc(AP.files[i].name):'')).join('')}</dl></div>`
   +(s.fees.length?`<fieldset class="choice"><legend>${tr(T.fee_pick)}</legend>${s.fees.map((r,i)=>`<label><input type="radio" name="fee" value="${i}"${AP.fee===i?' checked':''}><span>${tr(r[0])}<small>${tr(r[1])}</small></span><b>${money(r[2])}</b></label>`).join('')}</fieldset>`:`<p class="meta">${tr(T.nofee)}</p>`)
   +`<fieldset class="choice inline"><legend>${tr(T.pay_method)}</legend>${T.pays.map((p,i)=>`<label><input type="radio" name="pay" value="${i}"${AP.pay===i?' checked':''}><span>${tr(p)}</span></label>`).join('')}</fieldset>
   <p class="total"><span>${tr(T.total)}</span><b>${s.fees.length?money(s.fees[AP.fee][2]):money(0)}</b></p><p class="meta">${tr(T.pay_note)}</p>
   <div class="fld check${E.agree?' bad':''}"><label><input type="checkbox" name="agree" id="ap-agree"${AP.agree?' checked':''}${E.agree?' aria-invalid="true" aria-describedby="ap-agree-e"':''}> <span>${tr(T.agree)}</span></label>${E.agree?`<small class="fe" id="ap-agree-e">${tr(T[E.agree])}</small>`:''}</div>`}
  v.innerHTML=phead(crumb,tr(s.title),`${tr(T.h_apply)} · ${tr(T.stepof)} ${num(k+1)}/${num(4)}`)+`<section class="tight"><div class="wrap mid"><div class="raised panel">
   <ol class="track run wz" style="--n:4;--p:${k/3}">${st.map((t,i)=>`<li class="${i<k?'done':i===k?'now':''}"${i===k?' aria-current="step"':''}><i></i><b>${tr(t)}</b></li>`).join('')}</ol>
   <form id="ap-form" novalidate><h2 class="h3">${tr(st[k])}</h2>${AP.top?`<p class="err" role="alert">${tr(T.err_fix)}</p>`:''}${body}
   <div class="nav-btns">${k?btn(icon('arrow')+' '+tr(T.back),{cls:'ghost back',act:'back'}):'<span></span>'}${k<3?btn(tr(T.next)+' '+icon('arrow'),{type:'submit',cls:'primary'}):btn(tr(T.submit)+' '+icon('check'),{type:'submit',cls:'primary'})}</div>
   <p class="meta draft">${tr(T.draft)}</p></form></div></div></section>`}};
const apGo=n=>{AP.step=n;AP.errs={};AP.top=false;apSave();pages.apply.render();const h=$('#ap-form h2');h&&h.setAttribute('tabindex','-1');h&&h.focus();$('#v-apply .panel').scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'})};
const apSubmit=()=>{const e=apCheck(AP.step);AP.errs=e;
 if(Object.keys(e).length){AP.top=true;pages.apply.render();focusFirstBad($('#ap-form'))||$('#ap-form .err').focus();return}
 if(AP.step<3){apGo(AP.step+1);return}
 const no=isoDay(today()).replace(/-/g,'')+String(1000+rand(9000)),s=svc(AP.svc);
 store.set('apps',[{no,svc:AP.svc,date:isoDay(today()),fee:s.fees.length?s.fees[AP.fee][2]:0},...savedApps()]);
 store.set('draft-'+AP.svc,null);AP.done={no};pages.apply.render();$('#v-apply h1').focus();scrollTo({top:0,behavior:'instant'})};
$('#v-apply').addEventListener('submit',e=>{e.preventDefault();apSubmit()});
$('#v-apply').addEventListener('input',e=>{const t=e.target;if(!t.name||t.type==='file'||t.type==='radio'||t.type==='checkbox')return;AP.v[t.name]=t.value;if(AP.errs[t.name]){delete AP.errs[t.name];clearFld(t)}apSave()});
$('#v-apply').addEventListener('change',e=>{const t=e.target;
 if(t.tagName==='SELECT'){AP.v[t.name]=t.value;if(AP.errs[t.name]){delete AP.errs[t.name];clearFld(t)}apSave();return}
 if(t.name==='fee'){AP.fee=+t.value;keepFocus(()=>pages.apply.render());apSave();return}
 if(t.name==='pay'){AP.pay=+t.value;apSave();return}
 if(t.name==='agree'){AP.agree=t.checked;if(AP.errs.agree){delete AP.errs.agree;keepFocus(()=>pages.apply.render())}return}
 if(t.dataset.doc!=null){const i=+t.dataset.doc,f=t.files&&t.files[0];if(!f)return;
  const okType=/\.(jpe?g|png|pdf)$/i.test(f.name)||/^(image\/(jpeg|png)|application\/pdf)$/.test(f.type);
  if(!okType)AP.errs['doc'+i]='up_type';else if(f.size>2*1024*1024)AP.errs['doc'+i]='up_size';else{AP.files[i]={name:f.name,size:f.size};delete AP.errs['doc'+i]}
  apSave();pages.apply.render();const l=$(`#v-apply [data-pick="${i}"]`);l&&l.focus()}});
$('#v-apply').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='back')apGo(AP.step-1);
 if(a==='edit')apGo(+b.dataset.step);
 if(a==='rm'){const i=+b.dataset.i;delete AP.files[i];apSave();pages.apply.render();const l=$(`#v-apply [data-pick="${i}"]`);l&&l.focus()}
 if(a==='copy')copyText(AP.done.no)});
/* the file button is a label; Enter and Space open the file picker */
$('#v-apply').addEventListener('keydown',e=>{const l=e.target.closest&&e.target.closest('[data-pick]');if(l&&(e.key==='Enter'||e.key===' ')){e.preventDefault();$('#ap-doc'+l.dataset.pick).click()}});

/* ---------- office visit booking ---------- */
const AT={svc:'',office:'',date:'',time:'',err:'',done:null};
const SLOTS=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','14:00','14:30','15:00','15:30','16:00'];
const workDays=()=>{const out=[],d=today();while(out.length<10){d.setDate(d.getDate()+1);const w=d.getDay();if(w!==5&&w!==6)out.push(isoDay(d))}return out};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const isFull=(o,d,t)=>hash(o+d+t)%4===0||appts().some(a=>a.office===o&&a.date===d&&a.time===t);
const visitSvcs=()=>DATA.order.filter(k=>svc(k).visit);
const atFix=()=>{const vs=visitSvcs();if(!vs.includes(AT.svc))AT.svc=vs[0];
 const offs=DATA.offices.filter(o=>o.svc.includes(AT.svc));if(!offs.some(o=>o.id===AT.office))AT.office=offs[0]?offs[0].id:'';
 const ds=workDays();if(!ds.includes(AT.date))AT.date=ds[0];if(AT.time&&isFull(AT.office,AT.date,AT.time))AT.time=''};
pages.appointment={title:()=>tr(T.h_appt),
 enter(a,q){if(AT.done){AT.done=null;AT.time=''}if(q.s&&svc(q.s)&&svc(q.s).visit){AT.svc=q.s;AT.time=''}if(q.o){AT.office=q.o;AT.time=''}AT.err='';atFix()},
 render(){const v=$('#v-appointment');atFix();const head=phead(`<span>${tr(T.h_appt)}</span>`,tr(T.h_appt),tr(T.appt_lede));
  if(AT.done){const a=AT.done;v.innerHTML=head+`<section class="tight"><div class="wrap narrow"><div class="raised panel done"><span class="big-ic">${icon('check')}</span><h2 class="h3">${tr(T.ap_done)}</h2>
   <p class="label">${tr(T.ap_token)}</p><p class="appno">${num(a.token)}</p>
   <dl class="sum"><div><dt>${tr(T.ap_svc)}</dt><dd>${tr(svc(a.svc).title)}</dd></div><div><dt>${tr(T.ap_office)}</dt><dd>${officeName(a.office)}</dd></div><div><dt>${tr(T.ap_date)}</dt><dd>${fmtDate(a.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</dd></div><div><dt>${tr(T.ap_time)}</dt><dd>${t2(a.time)}</dd></div></dl>
   <p>${tr(T.ap_bring)}</p><p class="acts center"><a class="btn primary" href="#account">${tr(T.n_account)}</a>${btn(tr(T.another),{cls:'ghost',act:'another'})}</p></div></div></section>`;return}
  const offs=DATA.offices.filter(o=>o.svc.includes(AT.svc)),ds=workDays();
  const slot=t=>{const full=isFull(AT.office,AT.date,t);return `<label class="slot${full?' full':''}"><input type="radio" name="time" value="${t}"${AT.time===t?' checked':''}${full?' disabled':''}><span>${t2(t)}${full?`<small>${tr(T.ap_full)}</small>`:''}</span></label>`};
  v.innerHTML=head+`<section class="tight"><div class="wrap grid-side"><form id="at-form" class="raised panel" novalidate>
   <div class="cols">${fld({id:'at-svc',k:'svc',label:tr(T.ap_svc),opts:visitSvcs().map(k=>svc(k).title),val:visitSvcs().indexOf(AT.svc)})}
   ${fld({id:'at-off',k:'office',label:tr(T.ap_office),opts:offs.map(o=>[o.name[0]+', '+o.area[0],o.name[1]+', '+o.area[1]]),val:offs.findIndex(o=>o.id===AT.office)})}</div>
   <fieldset class="days"><legend>${tr(T.ap_date)}</legend><div class="chips scroll">${ds.map(d=>`<label class="day"><input type="radio" name="date" value="${d}"${AT.date===d?' checked':''}><span><small>${fmtDate(d,{weekday:'short'})}</small><b>${fmtDate(d,{day:'numeric'})}</b><small>${fmtDate(d,{month:'short'})}</small></span></label>`).join('')}</div></fieldset>
   <fieldset class="slots"><legend>${tr(T.ap_time)}</legend><p class="slot-h">${tr(T.morning)}</p><div class="chips">${SLOTS.filter(t=>t<'13').map(slot).join('')}</div><p class="slot-h">${tr(T.afternoon)}</p><div class="chips">${SLOTS.filter(t=>t>'13').map(slot).join('')}</div>
   ${AT.err?`<p class="err" role="alert">${tr(T[AT.err])}</p>`:''}</fieldset></form>
   <aside class="raised panel sum-card"><h2 class="h3">${tr(T.ap_sum)}</h2><dl class="sum"><div><dt>${tr(T.ap_svc)}</dt><dd>${tr(svc(AT.svc).title)}</dd></div><div><dt>${tr(T.ap_office)}</dt><dd>${officeName(AT.office)}</dd></div><div><dt>${tr(T.ap_date)}</dt><dd>${fmtDate(AT.date,{weekday:'long',day:'numeric',month:'long'})}</dd></div><div><dt>${tr(T.ap_time)}</dt><dd>${AT.time?t2(AT.time):tr(T.none_sel)}</dd></div></dl>
   ${btn(tr(T.ap_confirm)+' '+icon('check'),{cls:'primary wide',act:'confirm'})}<p class="note">${tr(T.off_sample)}</p></aside></div></section>`}};
$('#v-appointment').addEventListener('change',e=>{const t=e.target;
 if(t.name==='svc'){const vs=visitSvcs();if(t.value!=='')AT.svc=vs[+t.value];AT.time=''}
 else if(t.name==='office'){const offs=DATA.offices.filter(o=>o.svc.includes(AT.svc));if(t.value!=='')AT.office=offs[+t.value].id;AT.time=''}
 else if(t.name==='date'){AT.date=t.value;AT.time=''}
 else if(t.name==='time'){AT.time=t.value;AT.err=''}
 keepFocus(()=>pages.appointment.render())});
$('#v-appointment').addEventListener('submit',e=>e.preventDefault());
$('#v-appointment').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.dataset.act==='another'){AT.done=null;AT.time='';pages.appointment.render();$('#at-svc').focus();return}
 if(b.dataset.act==='confirm'){if(!AT.time){AT.err='ap_pick';pages.appointment.render();const r=$('#v-appointment .slots input:not([disabled])');r&&r.focus();return}
  const a={id:Date.now(),svc:AT.svc,office:AT.office,date:AT.date,time:AT.time,token:'ABCDEF'[hash(AT.office)%6]+'-'+(100+rand(900))};
  store.set('appts',[...store.get('appts',[]),a]);AT.done=a;pages.appointment.render();$('#v-appointment h1').focus();scrollTo({top:0,behavior:'instant'})}});

/* ---------- notices ---------- */
const NT={cat:'all',q:''};
const norm=s=>toAscii(String(s)).toLowerCase();
const ntMatch=n=>(NT.cat==='all'||n.cat===NT.cat)&&(!NT.q||norm(n.title.join(' ')+' '+n.body.flat().join(' ')).includes(norm(NT.q.trim())));
const ntList=()=>{const l=DATA.notices.filter(ntMatch).sort((a,b)=>a.date<b.date?1:-1);
 $('#nt-count').textContent=L?`${l.length} ${tr(T.n_count)}`:`${num(l.length)}${tr(T.n_count)}`;
 $('#nt-list').innerHTML=l.length?l.map(n=>`<li><a href="#notice/${n.id}"><span class="tag">${tr(DATA.noticeCats[n.cat])}</span><b>${tr(n.title)}</b><time datetime="${n.date}">${fmtDate(n.date)}</time>${n.att?`<small>${icon('doc')} ${tr(T.n_att)}</small>`:''}</a></li>`).join(''):`<li class="empty">${tr(T.n_none)}</li>`};
pages.notices={title:()=>tr(T.notices),
 enter(a,q){if(q.c&&DATA.noticeCats[q.c])NT.cat=q.c},
 render(){const cats=['all',...Object.keys(DATA.noticeCats)];
  $('#v-notices').innerHTML=phead(`<span>${tr(T.notices)}</span>`,tr(T.notices),tr(T.n_lede))+`<section class="tight"><div class="wrap">
  <div class="toolbar"><div class="chips" role="group" aria-label="${tr(T.notices)}">${cats.map(c=>`<button type="button" class="chip" data-cat="${c}" aria-pressed="${NT.cat===c}">${c==='all'?tr(T.n_all):tr(DATA.noticeCats[c])}</button>`).join('')}</div>
  <div class="fld search"><label for="nt-q" class="vh">${tr(T.n_search)}</label><input id="nt-q" type="search" value="${esc(NT.q)}" placeholder="${tr(T.n_search)}"></div></div>
  <p class="count" id="nt-count" aria-live="polite"></p><ul class="nlist" id="nt-list"></ul><p class="note">${tr(T.n_sample)}</p></div></section>`;ntList()}};
$('#v-notices').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;NT.cat=b.dataset.cat;$$('#v-notices [data-cat]').forEach(x=>x.setAttribute('aria-pressed',x===b));ntList()});
$('#v-notices').addEventListener('input',e=>{if(e.target.id!=='nt-q')return;NT.q=e.target.value;ntList()});

let NID='';
pages.notice={title:()=>{const n=DATA.notices.find(x=>x.id===NID);return n?tr(n.title):''},
 enter(a){NID=a},
 render(){const n=DATA.notices.find(x=>x.id===NID),v=$('#v-notice');if(!n){v.innerHTML='';return}
  const i=DATA.notices.indexOf(n),others=DATA.notices.filter(x=>x!==n&&x.cat===n.cat).slice(0,3);
  v.innerHTML=phead(`<a href="#notices">${tr(T.notices)}</a> / <span>${tr(DATA.noticeCats[n.cat])}</span>`,tr(n.title),'',`<p class="meta"><span class="tag">${tr(DATA.noticeCats[n.cat])}</span> ${tr(T.published)}: <time datetime="${n.date}">${fmtDate(n.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</time></p>`)
  +`<section class="tight"><div class="wrap narrow"><article class="raised panel prose">${n.body.map(p=>`<p>${tr(p)}</p>`).join('')}
  ${n.att?`<div class="att"><span>${icon('doc')} ${tr(n.att)}</span>${btn(icon('dl')+' '+tr(T.dl),{cls:'sm',act:'att'})}</div>`:''}<p class="note">${tr(T.n_sample)}</p></article>
  ${others.length?`<h2 class="h3 sec-h">${tr(T.allnotices)}</h2><ul class="nlist">${others.map(o=>`<li><a href="#notice/${o.id}"><b>${tr(o.title)}</b><time datetime="${o.date}">${fmtDate(o.date)}</time></a></li>`).join('')}</ul>`:''}
  <p class="acts"><a class="btn ghost" href="#notices">${icon('arrow')} ${tr(T.nt_back)}</a></p></div></section>`;void i}};
$('#v-notice').addEventListener('click',e=>{if(!e.target.closest('[data-act=att]'))return;const n=DATA.notices.find(x=>x.id===NID);
 dlSample(n.id+'.txt',[tr(T.org),tr(n.title),fmtDate(n.date),'',...n.body.map(tr),'',tr(T.n_sample)])});

/* ---------- offices ---------- */
const OF={d:-1,q:''};
const ofList=()=>{const l=DATA.offices.filter(o=>(OF.d<0||o.d===OF.d)&&(!OF.q||norm(o.name.join(' ')+' '+o.area.join(' ')).includes(norm(OF.q.trim()))));
 $('#of-list').innerHTML=l.length?l.map(o=>{const vs=o.svc.find(k=>svc(k).visit);return `<li class="ocard"><h3>${tr(o.name)}</h3><p>${icon('pin')} ${tr(o.area)}, ${tr(DATA.divisions[o.d])}</p><p>${icon('cal')} ${tr(T.off_hours)}</p>
  <p class="label">${tr(T.off_svc)}</p><p class="tags">${o.svc.map(k=>`<a class="tag" href="#service/${k}">${tr(svc(k).title)}</a>`).join('')}</p>${vs?`<a class="btn sm" href="#appointment?s=${vs}&o=${o.id}">${icon('cal')} ${tr(T.book)}</a>`:''}</li>`}).join(''):`<li class="empty">${tr(T.off_none)}</li>`};
pages.offices={title:()=>tr(T.h_offices),
 enter(a,q){if(q.d!=null&&q.d!==''&&DATA.divisions[+q.d])OF.d=+q.d},
 render(){$('#v-offices').innerHTML=phead(`<span>${tr(T.h_offices)}</span>`,tr(T.h_offices),tr(T.off_lede))+`<section class="tight"><div class="wrap">
  <div class="toolbar">${fld({id:'of-d',k:'d',label:tr(T.div),opts:DATA.divisions,val:OF.d<0?'':OF.d,opt:1}).replace(`<option value="">${tr(T.choose)}</option>`,`<option value="">${tr(T.all_div)}</option>`)}
  <div class="fld search"><label for="of-q">${tr(T.off_search)}</label><input id="of-q" type="search" value="${esc(OF.q)}"></div></div>
  <ul class="ogrid" id="of-list" aria-live="polite"></ul><p class="note">${tr(T.off_sample)}</p>
  <p class="hotline">${tr(T.stuck)} <a class="hot" href="tel:16107">${tr(T.hotnum)}</a></p></div></section>`;ofList()}};
$('#v-offices').addEventListener('change',e=>{if(e.target.id==='of-d'){OF.d=e.target.value===''?-1:+e.target.value;ofList()}});
$('#v-offices').addEventListener('input',e=>{if(e.target.id==='of-q'){OF.q=e.target.value;ofList()}});

/* ---------- fees and forms ---------- */
const FE={svc:'licence',sel:{}};
const feSvcs=()=>DATA.order.filter(k=>svc(k).fees.length);
const feTotal=()=>{const s=svc(FE.svc),sel=FE.sel[FE.svc]||[];const t=sel.reduce((a,i)=>a+s.fees[i][2],0);$('#fe-total').textContent=money(t)};
pages.fees={title:()=>tr(T.h_fees),
 render(){const s=svc(FE.svc),sel=FE.sel[FE.svc]||[];
  $('#v-fees').innerHTML=phead(`<span>${tr(T.h_fees)}</span>`,tr(T.h_fees),tr(T.fees_lede))+`<section class="tight"><div class="wrap grid2">
  <div class="raised panel"><h2 class="h3">${tr(T.calc)}</h2><p class="meta">${tr(T.calc_lede)}</p>
   ${fld({id:'fe-svc',k:'svc',label:tr(T.ap_svc),opts:feSvcs().map(k=>svc(k).title),val:feSvcs().indexOf(FE.svc)})}
   <fieldset class="choice"><legend class="vh">${tr(s.title)}</legend>${s.fees.map((r,i)=>`<label><input type="checkbox" name="fe" value="${i}"${sel.includes(i)?' checked':''}><span>${tr(r[0])}<small>${tr(r[1])}</small></span><b>${money(r[2])}</b></label>`).join('')}</fieldset>
   <p class="total"><span>${tr(T.total)}</span><output id="fe-total" aria-live="polite"></output></p>
   ${s.form?`<a class="btn primary" href="#apply/${FE.svc}">${tr(T.apply)} ${icon('arrow')}</a>`:''}</div>
  <div class="raised panel"><h2 class="h3">${tr(T.forms_h)}</h2><ul class="list">${DATA.forms.map((f,i)=>`<li><div class="row static"><small>${tr(svc(f.svc).title)}</small><b>${tr(f.name)}</b></div>${btn(icon('dl')+' '+tr(T.dl),{cls:'sm ghost',act:'form',attrs:`data-i="${i}"`})}</li>`).join('')}</ul><p class="note">${tr(T.forms_note)}</p></div></div>
  <div class="wrap"><h2 class="sec-h">${tr(T.fee)}</h2><div class="feegrid">${feSvcs().map(k=>{const x=svc(k);return `<div class="raised"><h3><a href="#service/${k}">${tr(x.title)}</a></h3><table class="stack"><thead><tr><th>${tr(T.c_type)}</th><th>${tr(T.c_valid)}</th><th>${tr(T.c_fee)}</th></tr></thead><tbody>${x.fees.map(r=>`<tr><td data-l="${tr(T.c_type)}">${tr(r[0])}</td><td data-l="${tr(T.c_valid)}">${tr(r[1])}</td><td data-l="${tr(T.c_fee)}">${money(r[2])}</td></tr>`).join('')}</tbody></table></div>`}).join('')}</div>
  <p class="note">${tr(T.fee_note)}</p></div></section>`;feTotal()}};
$('#v-fees').addEventListener('change',e=>{const t=e.target;
 if(t.id==='fe-svc'&&t.value!==''){FE.svc=feSvcs()[+t.value];keepFocus(()=>pages.fees.render());return}
 if(t.name==='fe'){FE.sel[FE.svc]=$$('#v-fees [name=fe]').filter(x=>x.checked).map(x=>+x.value);feTotal()}});
$('#v-fees').addEventListener('click',e=>{const b=e.target.closest('[data-act=form]');if(!b)return;const f=DATA.forms[+b.dataset.i];
 dlSample(`brta-form-${f.svc}-${+b.dataset.i+1}.txt`,[tr(T.org),tr(f.name),'',tr(T.forms_note)])});

/* ---------- help: questions, contact and a feedback form ---------- */
const HP={q:'',fb:{kind:'0',subject:'',msg:'',mob:''},errs:{},ref:''};
const hpList=()=>{const q=norm(HP.q.trim());let n=0;
 const html=DATA.order.map(k=>{const s=svc(k),f=s.faq.filter(([a,b])=>!q||norm(a.join(' ')+' '+b.join(' ')).includes(q));n+=f.length;
  return f.length?`<h3 class="faq-h"><a href="#service/${k}">${tr(s.title)}</a></h3>${f.map(([a,b])=>`<details${q?' open':''}><summary>${tr(a)}</summary><p>${tr(b)}</p></details>`).join('')}`:''}).join('');
 $('#hp-list').innerHTML=n?html:`<p class="empty">${tr(T.faq_none)}</p>`};
pages.help={title:()=>tr(T.h_help),
 render(){const F=HP.fb,E=HP.errs;
  const form=HP.ref?`<div class="okbox" role="status"><span class="big-ic">${icon('check')}</span><p>${tr(T.fb_ok)} <b>${num(HP.ref)}</b> ${tr(T.fb_ok2)}</p>${btn(tr(T.fb_again),{cls:'ghost sm',act:'again'})}</div>`
   :`<form id="hp-form" novalidate>${fld({id:'hp-kind',k:'kind',label:tr(T.fb_kind),opts:T.fb_kinds,val:F.kind})}${fld({id:'hp-subject',k:'subject',label:tr(T.fb_subject),val:F.subject,err:E.subject,attrs:'maxlength="120"'})}
    ${fld({id:'hp-msg',k:'msg',label:tr(T.fb_msg),ta:1,rows:5,val:F.msg,err:E.msg,attrs:'maxlength="1000"'})}<p class="meta right" id="hp-cnt">${num(F.msg.length)}/${num(1000)} ${tr(T.chars)}</p>
    ${fld({id:'hp-mob',k:'mob',label:tr(T.fb_mob),type:'tel',val:F.mob,err:E.mob,opt:1,attrs:'inputmode="tel" autocomplete="tel"'})}${btn(tr(T.fb_send)+' '+icon('arrow'),{type:'submit',cls:'primary'})}</form>`;
  $('#v-help').innerHTML=phead(`<span>${tr(T.h_help)}</span>`,tr(T.h_help),tr(T.help_lede))+`<section class="tight"><div class="wrap grid-side">
  <div><div class="fld search"><label for="hp-q">${tr(T.faq_search)}</label><input id="hp-q" type="search" value="${esc(HP.q)}"></div><div id="hp-list" class="faqs"></div><p class="note">${tr(T.note)}</p></div>
  <aside><div class="raised panel"><h2 class="h3">${tr(T.contact)}</h2><p>${tr(T.stuck)}</p><a class="hot" href="tel:16107">${tr(T.hotnum)}</a><p class="meta">${icon('cal')} ${tr(T.off_hours)}</p><p><a href="#offices">${tr(T.alloffices)} ${icon('arrow')}</a></p></div>
  <div class="raised panel"><h2 class="h3">${tr(T.feedback)}</h2>${form}</div></aside></div></section>`;hpList()}};
$('#v-help').addEventListener('input',e=>{const t=e.target;if(t.id==='hp-q'){HP.q=t.value;hpList();return}
 if(t.name&&t.name in HP.fb){HP.fb[t.name]=t.value;if(HP.errs[t.name]){delete HP.errs[t.name];clearFld(t)}if(t.name==='msg')$('#hp-cnt').textContent=`${num(t.value.length)}/${num(1000)} ${tr(T.chars)}`}});
$('#v-help').addEventListener('change',e=>{if(e.target.name==='kind')HP.fb.kind=e.target.value});
$('#v-help').addEventListener('submit',e=>{e.preventDefault();const F=HP.fb,E={};
 if(!F.subject.trim())E.subject='err_req';if(!F.msg.trim())E.msg='err_req';if(F.mob.trim()&&!okMob(F.mob))E.mob='smsErr';HP.errs=E;
 if(Object.keys(E).length){pages.help.render();focusFirstBad($('#hp-form'));return}
 HP.ref='FB-'+isoDay(today()).replace(/-/g,'').slice(2)+'-'+(1000+rand(9000));HP.fb={kind:'0',subject:'',msg:'',mob:''};pages.help.render();$('#v-help .okbox').focus&&$('#v-help .okbox').setAttribute('tabindex','-1');$('#v-help .okbox').focus()});
$('#v-help').addEventListener('click',e=>{if(!e.target.closest('[data-act=again]'))return;HP.ref='';pages.help.render();$('#hp-subject').focus()});

/* ---------- page not found ---------- */
pages.notfound={title:()=>tr(T.h_404),
 render(){$('#v-notfound').innerHTML=phead(`<span>${tr(T.h_404)}</span>`,tr(T.h_404),tr(T.p_404),`<p class="acts"><a class="btn primary" href="#home">${tr(T.gohome)}</a></p>`)+`<section class="tight"><div class="wrap"><ul class="tiles">${DATA.order.map(tileHTML).join('')}</ul></div></section>`}};
