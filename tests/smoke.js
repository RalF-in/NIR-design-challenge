/* Smoke test: loads index.html in jsdom, visits every page in Bangla and English,
   walks through sign in, an application, an office visit booking and the feedback form,
   and fails on any script error, empty page or leftover "undefined" text. */
const path=require('path'),fs=require('fs');
const {JSDOM,VirtualConsole,ResourceLoader}=require('jsdom');
const root=path.resolve(__dirname,'..');
const errors=[];let checks=0;
const ok=(c,msg)=>{checks++;if(!c){errors.push('FAIL: '+msg);console.log('  ✗ '+msg)}};
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{if(/Not implemented: (navigation|HTMLCanvas|window.scrollTo|window.computedStyle\(elt, pseudoElt\))/.test(e.message))return;errors.push('jsdom: '+e.message+(e.detail?' '+(e.detail.stack||e.detail):''))});
vc.on('error',e=>errors.push('console.error: '+e));
const BASE='http://localhost:8080/';
class Local extends ResourceLoader{fetch(url){if(url.startsWith(BASE)){const f=path.join(root,decodeURIComponent(url.slice(BASE.length).split(/[?#]/)[0]));return Promise.resolve(fs.readFileSync(f))}return Promise.resolve(Buffer.from(''))}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
 const dom=await JSDOM.fromFile(path.join(root,'index.html'),{runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,url:BASE+'index.html',
  beforeParse(w){
   w.matchMedia=q=>({matches:/reduce/.test(q),media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
   w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
   w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};
   const ctx=new Proxy({},{get:(t,k)=>k==='canvas'?{width:0,height:0}:k==='getImageData'?()=>({data:new Uint8ClampedArray(4)}):k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):typeof k==='string'?(()=>{}):undefined,set:()=>true});
   w.HTMLCanvasElement.prototype.getContext=()=>ctx;
   w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};
   w.addEventListener('error',e=>errors.push('window error: '+(e.error&&e.error.stack||e.message)));
  }});
 const w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)],run=s=>w.eval(s);
 await new Promise(r=>w.addEventListener('load',r));await sleep(50);
 const go=async h=>{run(`goTo(${JSON.stringify(h)})`);await sleep(30)};
 const view=()=>$$('main>.view.on');
 const pageOk=(h)=>{const v=view();ok(v.length===1,`${h}: one view shown (got ${v.length})`);if(!v[0])return;
  const h1=v[0].querySelector('h1');ok(h1&&h1.textContent.trim().length>1,`${h}: has a heading`);
  ok(!/undefined|\[object|NaN/.test(v[0].textContent),`${h}: no undefined/NaN text`);
  ok(d.title&&!/undefined/.test(d.title),`${h}: page title "${d.title}"`)};
 const type=(sel,val)=>{const el=$(sel);ok(!!el,'field exists '+sel);if(!el)return;el.value=val;el.dispatchEvent(new w.Event('input',{bubbles:true}));el.dispatchEvent(new w.Event('change',{bubbles:true}))};
 const submit=sel=>{const f=$(sel);ok(!!f,'form exists '+sel);f&&f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}))};
 const click=sel=>{const b=typeof sel==='string'?$(sel):sel;ok(!!b,'button exists '+sel);b&&b.click()};
 const DATA=run('DATA');
 const routes=['#home',...DATA.order.map(k=>'#service/'+k),'#licence','#track','#notices','#notice/'+DATA.notices[0].id,'#offices','#offices?d=1','#fees','#help','#login','#no-such-page','#service/nothing'];

 for(const lang of [0,1]){
  console.log(lang?'English':'Bangla');
  if(run('L')!==lang){click('.tools [data-lang]');await sleep(30)}
  ok(d.documentElement.lang===(lang?'en':'bn'),'language set');
  for(const h of routes){await go(h);pageOk(h)}
  await go('#no-such-page');ok($('#v-notfound').classList.contains('on'),'unknown page shows not found');
  await go('#service/fitness');ok($('#svc-h1').textContent.length>2&&$$('#steps li').length===DATA.services.fitness.steps.length,'service page shows its own steps');
  await go('#account');ok($('#v-login').classList.contains('on')&&/next=/.test(w.location.hash),'account asks to sign in first');
 }

 console.log('Flows');
 /* home search with the sample plate */
 await go('#home');
 type('#q','');submit('#find');ok(!$('#find .err').hidden,'empty search shows an error');
 click('#find .try');await sleep(400);ok($('#res').classList.contains('on')&&$('#res .bars'),'sample search shows a result');
 /* sign in */
 await go('#apply/licence');ok($('#v-login').classList.contains('on'),'apply needs sign in');
 type('#lg-mob','123');submit('#lg-form');ok($('#lg-mob[aria-invalid=true]'),'bad mobile is flagged');
 type('#lg-mob','01712345678');submit('#lg-form');ok($('#lg-code'),'code step shown');
 type('#lg-code','000000');submit('#lg-form');ok($('#lg-code[aria-invalid=true]'),'wrong code is flagged');
 type('#lg-code','123456');submit('#lg-form');ok($('#lg-name'),'name step shown');
 type('#lg-name','Rahim Uddin');submit('#lg-form');await sleep(40);
 ok($('#v-apply').classList.contains('on'),'after sign in it goes back to the application');
 ok($('.tools .acct').classList.contains('in'),'account button shows signed in');
 /* application */
 submit('#ap-form');ok($$('#ap-form [aria-invalid=true]').length>=4,'empty step one shows errors');
 type('#ap-name','Rahim Uddin');type('#ap-nid','1234567890');type('#ap-dob','2015-01-01');type('#ap-district','0');type('#ap-addr','House 1, Road 2, Dhaka');
 submit('#ap-form');ok($('#ap-dob[aria-invalid=true]'),'under 18 is flagged');
 type('#ap-dob','1990-05-05');submit('#ap-form');ok(run('AP.step')===1,'step two reached');
 for(const f of DATA.services.licence.form)type('#ap-f-'+f.k,'0');
 submit('#ap-form');ok(run('AP.step')===2,'step three reached');
 submit('#ap-form');ok($$('#ap-form .uploads li.bad').length>0,'missing documents are flagged');
 DATA.services.licence.docs.forEach(([, ,req],i)=>{if(!req)return;const inp=$('#ap-doc'+i);const file=new w.File(['x'],'doc'+i+'.pdf',{type:'application/pdf'});Object.defineProperty(inp,'files',{value:[file],configurable:true});inp.dispatchEvent(new w.Event('change',{bubbles:true}))});
 const big=$('#ap-doc0');Object.defineProperty(big,'files',{value:[new w.File([new Uint8Array(3*1024*1024)],'big.pdf',{type:'application/pdf'})],configurable:true});big.dispatchEvent(new w.Event('change',{bubbles:true}));
 ok(run("AP.errs.doc0")==='up_size','big file is refused');
 const f0=$('#ap-doc0');Object.defineProperty(f0,'files',{value:[new w.File(['x'],'nid.jpg',{type:'image/jpeg'})],configurable:true});f0.dispatchEvent(new w.Event('change',{bubbles:true}));
 submit('#ap-form');ok(run('AP.step')===3,'review step reached');
 ok(/Rahim Uddin/.test($('#ap-form').textContent),'review shows the name');
 submit('#ap-form');ok($('#ap-agree[aria-invalid=true]'),'confirm box is required');
 const ag=$('#ap-agree');ag.checked=true;ag.dispatchEvent(new w.Event('change',{bubbles:true}));submit('#ap-form');
 const no=run('AP.done&&AP.done.no');ok(/^\d{12}$/.test(no||''),'application number made: '+no);
 await go('#track?no='+no);await sleep(400);ok(/application|আবেদন/i.test($('#res3').textContent)&&$('#res3 .track'),'track page shows the new application');
 ok($('#trk-more').textContent.includes(run('num')(no))||$('#trk-more').textContent.includes(no),'track page lists your applications');
 /* office visit */
 await go('#appointment?s=licence');pageOk('#appointment');
 click('#v-appointment [data-act=confirm]');ok(/err/.test($('#v-appointment .slots').innerHTML),'a time must be picked');
 const slot=$('#v-appointment .slots input:not([disabled])');slot.checked=true;slot.dispatchEvent(new w.Event('change',{bubbles:true}));
 click('#v-appointment [data-act=confirm]');ok(run('AT.done&&AT.done.token'),'visit booked with a token');
 await go('#account');pageOk('#account');ok($$('#v-account .list li').length>=2,'account lists applications and visits');
 click('#v-account [data-act=ask]');click('#v-account [data-act=yes]');ok(run("store.get('appts',[]).length")===0,'visit cancelled');
 /* fees calculator */
 await go('#fees');const cb=$$('#v-fees [name=fe]');cb.forEach(c=>{c.checked=true;c.dispatchEvent(new w.Event('change',{bubbles:true}))});
 ok(/\d|[০-৯]/.test($('#fe-total').textContent)&&$('#fe-total').textContent!==run('money(0)'),'fee total adds up: '+$('#fe-total').textContent);
 /* notices filter and search */
 await go('#notices');click('#v-notices [data-cat=exam]');ok($$('#nt-list li a').length===DATA.notices.filter(n=>n.cat==='exam').length,'notice category filter');
 type('#nt-q','zzzz');ok(/empty/.test($('#nt-list').innerHTML),'notice search with no match');
 /* offices */
 await go('#offices?d=0');ok($$('#of-list .ocard').length===DATA.offices.filter(o=>o.d===0).length,'offices filtered by division');
 /* help feedback */
 await go('#help');submit('#hp-form');ok($$('#hp-form [aria-invalid=true]').length===2,'feedback needs subject and details');
 type('#hp-subject','Card not received');type('#hp-msg','My smart card has not arrived yet.');submit('#hp-form');ok($('#v-help .okbox'),'feedback reference shown');
 type('#hp-q','smart');ok($$('#hp-list details').length>0,'question search finds answers');
 /* language switch keeps the page */
 await go('#account');click('.tools [data-lang]');await sleep(30);ok($('#v-account').classList.contains('on'),'language switch keeps the page');pageOk('#account after switch');
 /* sign out */
 click('#v-account [data-act=signout]');await sleep(30);ok(!$('.tools .acct').classList.contains('in')&&$('#v-home').classList.contains('on'),'sign out goes home');

 const real=errors.filter(e=>!e.startsWith('FAIL'));
 console.log(`\n${checks} checks, ${errors.length} problems`);errors.forEach(e=>console.log(e));
 w.close();process.exit(errors.length?1:0);
})().catch(e=>{console.error(e.name,e.message,e.stack);errors.forEach(x=>console.log(x));process.exit(1)});
