/* language, navigation, the mobile sheet and hash routing; the last lines start the page */

/* ---------- navigation lists ---------- */
const navItems=[['#home','home',T.n_home],['#track','track',T.n_track],['#notices','notices',T.notices],['#offices','offices',T.n_offices],['#fees','fees',T.n_fees],['#help','help',T.n_help]];
const sheetItems=[...navItems,['#appointment','appointment',T.n_appt],['#apply','apply',T.n_apply]];
const navGroup={service:'home',notice:'notices'};
const navHTML=list=>list.map(([h,v,t])=>`<li><a href="${h}" data-v="${v}">${tr(t)}</a></li>`).join('');

/* ---------- draw every text in the current language ---------- */
const render=()=>{
 document.documentElement.lang=L?'en':'bn';
 $$('[data-t]').forEach(el=>{const k=T[el.dataset.t];if(k)el.innerHTML=k[L]});
 $$('[data-ta]').forEach(el=>{const k=T[el.dataset.ta];if(k){el.setAttribute('aria-label',k[L]);if(el.hasAttribute('data-tip'))el.title=k[L]}});
 $$('[data-tp]').forEach(el=>{const k=T[el.dataset.tp];if(k)el.placeholder=k[L]});
 $$('[data-lang]').forEach(b=>{const s=b.hasAttribute('data-short');b.textContent=s?(L?'বাং':'EN'):(L?'বাংলা':'English');b.lang=L?'bn':'en';if(s){b.setAttribute('aria-label',L?'বাংলায় দেখুন':'Switch to English');b.title=b.getAttribute('aria-label')}});
 $$('.sizes button').forEach(b=>b.textContent=L?'A':'অ');
 $('#nav .navlist').innerHTML=navHTML(navItems);
 $('#sheet .navlist').innerHTML=navHTML(sheetItems)+`<li><a href="#login" data-acct data-v="account"><span class="acct-t"></span></a></li>`;
 $('#f-svc').innerHTML=DATA.order.map(k=>`<li><a href="#service/${k}">${tr(svc(k).title)}</a></li>`).join('');
 searches.forEach(S=>S.words());
 $$('form .err[data-why]').forEach(m=>{if(!m.hidden){m.querySelector('span').textContent=tr(T[m.dataset.why]);m.querySelector('.try').textContent=tr(T.trySample)}});
 themeLabel();
 for(const k in pages)pages[k].render();
 for(const id in last)show($('#'+id),last[id][0],last[id][1],true);
 updateAcct();
 if(cur)route(true)};
$$('[data-lang]').forEach(b=>b.onclick=()=>{L=L?0:1;store.set('lang',L);vt(render,'fade')});

/* ---------- mobile bar and sheet ---------- */
const sheet=$('#sheet'),scrim=$('#scrim');
const openSheet=o=>{sheet.classList.toggle('open',o);scrim.classList.toggle('open',o);$('#mb-menu').setAttribute('aria-expanded',o);if(o)sheet.querySelector('a').focus()};
$('#mb-menu').onclick=()=>openSheet(!sheet.classList.contains('open'));
$('#sheet-close').onclick=()=>{openSheet(false);$('#mb-menu').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('open')){openSheet(false);$('#mb-menu').focus()}});
sheet.addEventListener('click',e=>{if(e.target.closest('a'))openSheet(false)});
scrim.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openSheet(false)});
scrim.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
/* the search button goes to the search box on this page, or to the track page */
$('#mb-search').onclick=()=>{const box={home:'#q',service:'#q2',track:'#q3'}[cur&&cur.name];
 if(!box){goTo('#track');setTimeout(()=>$('#q3').focus({preventScroll:true}),reduce?0:450);return}
 scrollTo({top:0,behavior:reduce?'auto':'smooth'});setTimeout(()=>$(box).focus({preventScroll:true}),reduce?0:350)};
$('#totop').onclick=()=>{scrollTo({top:0,behavior:reduce?'auto':'smooth'});const h=$('.view.on h1');h&&h.focus({preventScroll:true})};

/* ---------- routing: #page/argument?key=value ---------- */
const NEEDS_LOGIN=['account','apply','appointment'];
const parse=hash=>{const h=String(hash||'').replace(/^#/,''),i=h.indexOf('?'),path=i<0?h:h.slice(0,i),qs=i<0?'':h.slice(i+1);
 const seg=path.split('/').filter(Boolean);let name=seg[0]||'home',arg=seg[1]?decodeURIComponent(seg[1]):'';const q={};
 qs.split('&').filter(Boolean).forEach(x=>{const j=x.indexOf('='),k=j<0?x:x.slice(0,j),v=j<0?'':x.slice(j+1);try{q[decodeURIComponent(k)]=decodeURIComponent(v.replace(/\+/g,' '))}catch(e){}});
 if(name==='main')name='home';
 if(name==='licence'){name='service';arg='licence'}
 if(name==='service'&&!svc(arg))name='notfound';
 if(name==='notice'&&!DATA.notices.some(n=>n.id===arg))name='notfound';
 if(!pages[name]||name==='notfound'){name='notfound';arg=''}
 return {name,arg,q,key:name+'/'+arg+'?'+qs}};
let cur=null,booted=false;
/* history calls can be refused (some browsers when opened from a file), so fall back to a plain hash change */
const setHash=(h,replace)=>{try{history[replace?'replaceState':'pushState'](null,'',h);return true}catch(e){replace?location.replace(h):(location.hash=h);return false}};
function route(keep){let r=parse(location.hash),warn=false;
 if(keep!==true){
  if(NEEDS_LOGIN.includes(r.name)&&!auth.user()){if(!setHash('#login?next='+encodeURIComponent(location.hash||'#'+r.name),1))return;r=parse(location.hash);warn=true}
  else if(r.name==='login'&&auth.user()){const n=r.q.next;if(!setHash(n&&n.startsWith('#')&&!n.startsWith('#login')?n:'#account',1))return;r=parse(location.hash)}}
 const prev=cur,changed=!prev||prev.name!==r.name,moved=!prev||prev.key!==r.key;cur=r;
 $$('main>.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+r.name));
 const p=pages[r.name];
 if(keep!==true&&moved){p.enter&&p.enter(r.arg,r.q);p.render()}
 const g=navGroup[r.name]||r.name;$$('nav a[data-v]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.v===g));
 const t=p.title&&p.title();document.title=(t?t+' · ':'')+tr(T.org);
 $('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
 resizeAll(changed);layoutRoad();go();
 if(keep!==true&&moved){scrollTo({top:0,behavior:'instant'});if(booted){const h=$('.view.on h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}}
 if(warn)toast(tr(T.need_login));
 drift()}
/* moving between pages grows the new one out from where you pressed */
const setOrigin=(x,y)=>{const r=document.documentElement.style;r.setProperty('--cx',Math.round(x)+'px');r.setProperty('--cy',Math.round(y)+'px')};
const goTo=(hash,x,y)=>{const same=cur&&parse(hash).key===cur.key;
 if(location.hash!==hash&&!setHash(hash))return;
 if(same){scrollTo({top:0,behavior:reduce?'auto':'smooth'});return}
 setOrigin(x==null?innerWidth/2:x,y==null?innerHeight*.35:y);
 if(document.startViewTransition&&!reduce){vt(()=>route(),'grow');return}
 route();if(reduce)return;const v=$('.view.on');v.classList.remove('enter');void v.offsetWidth;v.classList.add('enter')};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const h=a.getAttribute('href');if(h==='#main'||h.length<2)return;e.preventDefault();goTo(h,e.clientX||null,e.clientY||null)});
$$('.view').forEach(v=>v.addEventListener('animationend',e=>{if(e.target===v)v.classList.remove('enter')}));
addEventListener('popstate',()=>{if(document.startViewTransition&&!reduce)vt(()=>route(),'grow');else route()});
addEventListener('hashchange',()=>{if(!cur||parse(location.hash).key!==cur.key)route()});
$('#menu').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)};

/* ---------- start ---------- */
document.documentElement.style.setProperty('--fs',fs);document.documentElement.classList.toggle('hc',hc);
$$('.sizes button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fs===fs));$$('[data-hc]').forEach(b=>b.setAttribute('aria-pressed',hc));
applyTheme();setStill(reduce);render();route();booted=true;
document.fonts&&document.fonts.ready.then(()=>{layoutRoad();drift()});
