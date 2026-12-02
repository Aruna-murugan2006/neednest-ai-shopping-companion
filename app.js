const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
/* Sample catalogue. Replace with a retailer or affiliate API in production.
   [name, category, price, list price, store, delivery, emoji, tags] */
const P=[
['Cotton straight kurta','Fashion',799,1299,'Myntra',49,'👚','ethnic festive college wedding women'],
['Printed ethnic set','Fashion',1899,2999,'Myntra',0,'👗','ethnic festive wedding women'],
['Men’s festive kurta','Fashion',1099,1799,'Flipkart',40,'👘','ethnic festive wedding men'],
['Slim-fit formal shirt','Fashion',699,1199,'Amazon',40,'👔','formal interview office men'],
['Formal trousers','Fashion',999,1599,'Flipkart',40,'👖','formal interview office casual'],
['Relaxed denim jeans','Fashion',1199,1999,'Amazon',0,'👖','casual college party'],
['Oversized graphic tee','Fashion',449,799,'Flipkart',40,'👕','casual college'],
['Party dress','Fashion',1599,2499,'Myntra',0,'👗','party women'],
['Everyday white sneakers','Footwear',1499,2499,'Amazon',0,'👟','casual college party'],
['Formal derby shoes','Footwear',1699,2799,'Flipkart',0,'👞','formal interview office wedding'],
['Embellished flats','Footwear',649,999,'Myntra',49,'🥿','ethnic festive wedding party college'],
['Analog wrist watch','Accessories',899,1999,'Amazon',0,'⌚','formal interview party casual'],
['Jhumka earrings','Accessories',299,599,'Myntra',49,'💎','ethnic festive wedding'],
['Laptop backpack','Accessories',1099,1899,'Flipkart',0,'🎒','college office casual'],
['Wireless earbuds','Electronics',1299,2999,'Amazon',0,'🎧','study music college'],
['Smartphone 5G','Electronics',13999,17999,'Flipkart',0,'📱','mobile phone camera'],
['Student laptop','Electronics',36990,45990,'Amazon',0,'💻','coding study computer'],
['Mechanical keyboard','Electronics',2199,3499,'Amazon',0,'⌨️','coding study'],
['Compact study table','Study Room',2999,4999,'Flipkart',199,'🪑','desk study furniture essential'],
['Ergonomic chair','Study Room',3499,5999,'Amazon',199,'💺','study furniture essential'],
['LED desk lamp','Study Room',699,1299,'Amazon',40,'💡','study light essential'],
['Wall bookshelf','Study Room',899,1499,'Flipkart',60,'📚','study storage'],
['Cork pin board','Study Room',399,699,'Amazon',40,'📌','study decor'],
['Warm fairy lights','Home Decor',249,499,'Flipkart',40,'✨','decor light bedroom living'],
['Indoor plant with pot','Home Decor',349,599,'Amazon',60,'🪴','decor study living bedroom'],
['Cotton bedsheet set','Home Decor',799,1499,'Flipkart',0,'🛏️','bedroom essential'],
['Cushion cover set','Home Decor',499,899,'Myntra',49,'🛋️','living decor bedroom'],
['Blackout curtains','Home Decor',999,1699,'Amazon',0,'🪟','bedroom living essential'],
['Skincare starter kit','Beauty',599,899,'Myntra',49,'🧴','daily college'],
['Steel water bottle','Daily Needs',399,699,'Amazon',40,'🍶','college office study']
].map((a,id)=>({id,n:a[0],c:a[1],p:a[2],m:a[3],s:a[4],d:a[5],e:a[6],t:a[7]}));
const CATS={Fashion:['👗','rose'],Footwear:['👟','sky'],Accessories:['⌚','peach'],Electronics:['🎧','lil'],'Study Room':['📚','mint'],'Home Decor':['🪴','coral'],Beauty:['🧴','rose'],'Daily Needs':['🛍️','sky']};
const STORE={Amazon:'https://www.amazon.in/s?k=',Flipkart:'https://www.flipkart.com/search?q=',Myntra:'https://www.myntra.com/'};
const link=p=>STORE[p.s]+(p.s==='Myntra'?p.n.toLowerCase().replace(/[^a-z]+/g,'-'):encodeURIComponent(p.n));

let memory={};
const load=()=>{try{return JSON.parse(localStorage.getItem('neednest'))||memory}catch{return memory}};
const blank={user:null,profiles:{},saved:[],recent:[],watch:{},plans:[],budget:5000};
const S=Object.assign({},blank,load());
const save=()=>{memory=S;try{localStorage.setItem('neednest',JSON.stringify(S))}catch{}};
let F={q:'',c:'',max:'',sort:'pop'}, compare=[], chat=[{b:1,h:'Hi, I’m Nest AI. Tell me what you need and your budget, for example “study lamp under 1000”.'}], timer, tt;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)}

/* search */
const STOP=new Set('i need want a an the for under below within my me show find some with of to in on and rs inr budget rupees please buy'.split(' '));
function parse(text){let s=text.toLowerCase().replace(/,/g,'');const m=s.match(/(?:under|below|within|budget|₹|rs\.?)\s*₹?\s*(\d+)\s*(k\b)?/);let max=null;if(m){max=+m[1]*(m[2]?1000:1);s=s.replace(m[0],' ')}
 const words=s.split(/[^a-z]+/).filter(w=>w.length>1&&!STOP.has(w));return{words,max}}
function find(text){const{words,max}=parse(text);let list=P.map(p=>{const h=(p.n+' '+p.c+' '+p.t).toLowerCase().split(/[^a-z]+/);return{p,k:words.filter(w=>h.some(x=>x===w||x===w.replace(/s$/,'')||x===w+'s')).length}});
 if(words.length){const best=Math.max(...list.map(x=>x.k));list=best?list.filter(x=>x.k===best):[]}
 return{max,items:list.map(x=>x.p).filter(p=>!max||p.p+p.d<=max)}}

/* components */
const card=p=>`<article class="card"><button class="pic" data-a="view" data-id="${p.id}" style="background:var(--${CATS[p.c][1]})" aria-label="View ${esc(p.n)}">${p.e}<span class="badge">${Math.round((1-p.p/p.m)*100)}% off</span></button>
<div class="body"><h3>${esc(p.n)}</h3><div class="mute">${p.c} · ${p.s}</div><div class="price">${inr(p.p)}<s>${inr(p.m)}</s></div><div class="mute">Sample price · ${p.d?'+ '+inr(p.d)+' delivery':'free delivery'}</div>
<div class="row"><button data-a="save" data-id="${p.id}" aria-pressed="${S.saved.includes(p.id)}">${S.saved.includes(p.id)?'♥ Saved':'♡ Save'}</button><button data-a="watch" data-id="${p.id}">${S.watch[p.id]?'Watching':'Watch'}</button><button data-a="cmp" data-id="${p.id}">${compare.includes(p.id)?'✓ Comparing':'Compare'}</button></div></div></article>`;
const grid=(l,empty='Nothing here yet.')=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<div class="empty"><p>${empty}</p><a class="btn pri" href="#explore">Explore products</a></div>`;
const sec=(t,body,sub='')=>`<section><h2>${t}</h2>${sub?`<p class="mute">${sub}</p>`:''}${body}</section>`;
const ids=a=>a.map(i=>P[i]);
const total=l=>l.reduce((a,p)=>a+p.p+p.d,0);
const opts=(a,v)=>a.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('');
const planTable=l=>`<div class="scroll"><table><tr><th>Item</th><th>Store</th><th>Price</th><th>Delivery</th><th></th></tr>${l.map(p=>`<tr><td>${p.e} ${p.n}</td><td>${p.s}</td><td>${inr(p.p)}</td><td>${inr(p.d)}</td><td><a href="${link(p)}" target="_blank" rel="noopener">Search store ↗</a></td></tr>`).join('')}<tr><th>Total estimate</th><th></th><th colspan="3">${inr(total(l))}</th></tr></table></div>`;

/* pick one item per slot without exceeding the budget */
function pick(slots,budget,offset=0){const out=[];let left=budget;slots.forEach(pool=>{const fit=pool.filter(p=>p.p+p.d<=left&&!out.includes(p));if(fit.length){const p=fit[offset%fit.length];out.push(p);left-=p.p+p.d}});return out}

const views={
home(){const u=S.user,hi={Hindi:'Namaste',Tamil:'Vanakkam',Telugu:'Namaskaram',Bengali:'Nomoshkar',Marathi:'Namaskar'}[u.lang]||'Hello';
 const liked=P.filter(p=>(u.interests||[]).includes(p.c));
 return `<div class="hero"><div><p>${hi}, ${esc(u.name)}</p><h1>Your Needs. Your Style. Your Budget.</h1><p>Shop smarter. Style better. Spend wiser.</p>
<form class="search" data-f="search"><input name="q" id="hq" placeholder="Try “formal shirt under 1000”" aria-label="Search products"><button>Search</button></form>
<div class="row" style="margin-top:10px"><label class="btn">📷 Image search<input type="file" id="img" accept="image/*" hidden></label><button data-a="voice">🎙️ Voice search</button><a class="btn" href="#ai">Ask Nest AI</a></div></div>
<div class="art" aria-hidden="true">${['👗','🎧','👟','🪴','💻','⌚'].map(e=>`<span>${e}</span>`).join('')}</div></div>
${sec('Shop by category',`<div class="cats">${Object.entries(CATS).map(([n,[e,c]])=>`<button class="tile" style="background:var(--${c})" data-a="cat" data-v="${n}"><b>${e}</b>${n}</button>`).join('')}</div>`)}
${liked.length?sec('Picked for your interests',grid(liked.slice(0,4))):''}
${sec('Popular picks',grid(ids([0,14,8,20])),'A curated sample selection, not live sales data.')}
${sec('Within your '+inr(S.budget)+' budget',grid(P.filter(p=>p.p+p.d<=S.budget).sort((a,b)=>b.p-a.p).slice(0,4),'No sample products fit this budget. Raise it in Profile.'))}
${sec('Best-value discoveries',grid([...P].sort((a,b)=>a.p/a.m-b.p/b.m).slice(0,4)),'Biggest gap between list price and sample price.')}
${sec('Fashion and occasions',`<div class="cats">${['College','Interview','Wedding','Party','Festive','Casual'].map((o,i)=>`<button class="tile" style="background:var(--${['sky','lil','rose','coral','peach','mint'][i]})" data-a="occ" data-v="${o}">${o} looks</button>`).join('')}</div>`)}
<section class="grid"><div class="banner" style="background:var(--mint)"><h3>Study room makeover</h3><p>Desk, chair and light planned around one budget.</p><a class="btn" href="#room">Design my room</a></div><div class="banner" style="background:var(--lil)"><h3>Plan before you spend</h3><p>See delivery charges and the real total first.</p><a class="btn" href="#budget">Open Budget Planner</a></div></section>
${sec('Recently viewed',grid(ids(S.recent).slice(0,4),'Products you open will appear here.'))}
${sec('Saved products and plans',grid(ids(S.saved).slice(0,4),'Tap ♡ Save on any product.')+(S.plans.length?`<p><a href="#saved">${S.plans.length} saved shopping plan(s)</a></p>`:''))}
${sec('Price-drop opportunities',watchList())}
${sec('How NeedNest works',`<div class="grid">${[['1. Tell us','Say what you need and what you can spend.'],['2. Compare','See options with delivery included in the total.'],['3. Buy at the store','Continue to the retailer. NeedNest never takes payment.']].map(x=>`<div class="box"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>`)}
${sec('Why shop with NeedNest',`<div class="grid">${[['Budget first','Totals include delivery estimates.','sky'],['Less confusion','Compare up to three products side by side.','peach'],['Your choice','You decide where and whether to buy.','mint']].map(x=>`<div class="banner" style="background:var(--${x[2]})"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>`)}
${sec('What shoppers might say',`<div class="grid">${[['“I could see the full cost before opening any store.”','Student persona'],['“One plan for the whole study corner saved me tab-hopping.”','Hosteller persona'],['“Outfit ideas stayed inside my limit.”','First-job persona']].map(x=>`<div class="box"><span class="note">Illustrative demo, not a real review</span><p>${x[0]}</p><div class="mute">${x[1]}</div></div>`).join('')}</div>`)}
${sec('Questions',[['Can I buy inside NeedNest?','No. You continue to the retailer to purchase.'],['Are these prices live?','No. This prototype uses sample products and prices. Check the retailer for current ones.'],['Is the login real?','No. It is a demo login and no SMS is sent.'],['Where is my data?','Only in this browser. Clear it from Profile.']].map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join(''))}
<section class="banner" style="background:var(--rose)"><h2>Get price-drop notifications</h2><form class="search" data-f="news"><input type="email" id="em" required placeholder="you@example.com" aria-label="Email"><button class="pri">Opt in</button></form><p class="mute">Demo only. Nothing is sent or stored.</p></section>`},

explore(){let l=F.q?find(F.q).items:[...P];const m=F.q&&parse(F.q).max;
 if(F.c)l=l.filter(p=>p.c===F.c);if(F.max)l=l.filter(p=>p.p+p.d<=+F.max);
 if(F.sort==='low')l.sort((a,b)=>a.p-b.p);if(F.sort==='high')l.sort((a,b)=>b.p-a.p);if(F.sort==='off')l.sort((a,b)=>a.p/a.m-b.p/b.m);
 return sec('Explore products',`<form class="fields" data-f="filter"><label>Search<input name="q" id="fq" value="${esc(F.q)}"></label><label>Category<select name="c" id="fc"><option value="">All</option>${opts(Object.keys(CATS),F.c)}</select></label><label>Max total (₹)<input type="number" min="0" name="max" id="fm" value="${esc(F.max)}"></label><label>Sort<select name="sort" id="fs">${[['pop','Recommended'],['low','Price: low to high'],['high','Price: high to low'],['off','Biggest discount']].map(o=>`<option value="${o[0]}" ${F.sort===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select></label><button class="pri">Apply</button><button type="button" data-a="reset">Reset</button></form><p class="mute">${l.length} result(s)${m?' within '+inr(m):''}</p>`+grid(l,'No match. Try a simpler word or a higher budget.'))},

ai(){return sec('Nest AI',`<div class="box"><div class="chat" id="chat">${chat.map(c=>`<div class="msg ${c.b?'':'me'}">${c.h}</div>`).join('')}</div><form class="search" data-f="chat"><input id="ci" placeholder="What do you need?" aria-label="Message" autocomplete="off"><button class="pri">Send</button></form></div>`,'Prototype: keyword and budget matching, not a language model yet.')},

style(){return sec('NestStyle AI',`<form class="fields" data-f="style"><label>Occasion<select id="so">${opts(['College','Interview','Wedding','Party','Festive','Casual'],S.occ)}</select></label><label>Style for<select id="sg">${opts(['Women','Men'],S.gender)}</select></label><label>Total budget (₹)<input type="number" id="sb" min="1" required value="${S.budget}"></label><button class="pri">Build outfits</button></form><div id="out"><div class="empty">Choose an occasion and build an outfit.</div></div>`,'Rule-based outfit builder using the sample catalogue.')},

room(){return sec('Room Designer',`<form class="fields" data-f="room"><label>Room<select id="rt">${opts(['Study','Bedroom','Living'])}</select></label><label>Colour mood<select id="rm">${opts(['Lavender calm','Mint fresh','Peach warm','Sky bright'])}</select></label><label>Budget (₹)<input type="number" id="rb" min="1" required value="10000"></label><button class="pri">Design room</button></form><div id="out"><div class="empty">Your room plan will appear here.</div></div>`,'Suggests items and a colour mood. 3D or photo previews would need a vision service.')},

budget(){const l=ids(S.saved),t=total(l),left=S.budget-t;return sec('Budget Planner',`<form class="fields" data-f="budget"><label>My budget (₹)<input type="number" id="bb" min="1" required value="${S.budget}"></label><button class="pri">Update</button></form>${l.length?`<div class="box"><meter min="0" max="${S.budget}" value="${Math.min(t,S.budget)}"></meter><p class="${left<0?'err':'ok'}">${left<0?'Over budget by '+inr(-left):inr(left)+' left to spend'}</p>${planTable(l)}<p class="row"><button class="pri" data-a="plan">Save this plan</button>${left<0?'<button data-a="trim">Remove costliest item</button>':''}</p></div>`:grid([],'Save products to add them to your plan.')}`,'Plans your saved products. Delivery figures are estimates.')},

watch(){return sec('Price Watchlist',watchList(true),'Price changes here are simulated. Real alerts need a price API and a server.')},

saved(){return sec('Saved Collections',grid(ids(S.saved),'Tap ♡ Save on any product.'))+sec('Shopping plans',S.plans.length?S.plans.map((p,i)=>`<div class="box" style="margin-bottom:12px"><h3>${esc(p.name)}</h3>${planTable(ids(p.ids))}<button data-a="delplan" data-id="${i}">Delete plan</button></div>`).join(''):'<div class="empty">Plans from Budget Planner, NestStyle or Room Designer land here.</div>')},

profile(){return sec('Profile and Settings',profileForm()+`<p class="row"><button data-a="theme">Switch light/dark</button><button data-a="logout">Log out</button><button data-a="wipe">Clear my data</button></p>`)},

help(){return sec('Help and about',`<div class="box"><p>NeedNest helps you discover and compare products, then sends you to the retailer to buy. It does not sell products or take payments.</p><p><b>Privacy:</b> this prototype keeps your details only in your browser.</p><p><b>Working now:</b> demo login, search, filters, compare, saving, budget totals, outfit and room suggestions, simulated price watch.</p><p><b>Needs a backend or API:</b> SMS OTP, live prices, image recognition, language-model chat, translations, notifications.</p></div>`)}
};
function watchList(full){const e=Object.entries(S.watch);if(!e.length)return grid([],'Tap Watch on a product to track it.');
 return `<div class="grid">${e.map(([id,w])=>{const p=P[id],hit=w.now<=w.target;return `<div class="box"><h3>${p.e} ${p.n}</h3><div class="price">${inr(w.now)}</div><p class="${hit?'ok':'mute'}">${hit?'Target reached (simulated)':'Target '+inr(w.target)}</p>${full?`<div class="row"><label>Target<input type="number" min="1" style="width:110px" data-t="${id}" id="t${id}" value="${w.target}"></label><button data-a="sim" data-id="${id}">Simulate price drop</button><button data-a="watch" data-id="${id}">Remove</button></div>`:'<a href="#watch">Manage</a>'}</div>`}).join('')}</div>`}
function profileForm(){const u=S.user||{};return `<form class="box" data-f="profile"><div class="fields"><label>Name<input id="pn" required maxlength="30" value="${esc(u.name==='Guest'?'':u.name)}"></label><label>Language<select id="pl">${opts(['English','Hindi','Tamil','Telugu','Bengali','Marathi'],u.lang)}</select></label><label>Monthly budget (₹)<input type="number" id="pb" min="1" required value="${S.budget}"></label></div><fieldset class="row" style="border:0;padding:0"><legend><b>Shopping interests</b></legend>${Object.keys(CATS).map(c=>`<label class="row"><input type="checkbox" name="int" value="${c}" ${(u.interests||[]).includes(c)?'checked':''}>${c}</label>`).join('')}</fieldset><p class="mute">Language currently changes the greeting only.</p><button class="pri">Save profile</button></form>`}

/* login */
let auth={step:'phone',phone:'',code:'',wait:0};
function loginView(){clearInterval(timer);
 const side=`<div class="hero"><div><h1>NeedNest</h1><p><b>Your Needs. Your Style. Your Budget.</b></p><p>Shop smarter. Style better. Spend wiser.</p></div></div>`;
 let f;
 if(auth.step==='phone')f=`<form class="box" data-f="phone" novalidate><h2>Welcome</h2><p class="note">Demo login. No SMS is sent.</p><label for="ph">Mobile number</label><div class="search"><select id="cc" aria-label="Country code"><option>+91</option><option>+1</option><option>+44</option><option>+971</option></select><input id="ph" inputmode="numeric" maxlength="15" placeholder="10-digit number"></div><div class="err" id="er"></div><div class="row"><button class="pri">Get demo code</button><button type="button" data-a="guest">Preview as guest</button></div></form>`;
 else if(auth.step==='otp')f=`<form class="box" data-f="otp" novalidate><h2>Enter code</h2><p class="note">No SMS was sent. Your demo code is <b id="demo">${auth.code}</b>.</p><label>6-digit code<input id="otp" inputmode="numeric" maxlength="6" autocomplete="off"></label><div class="err" id="er"></div><div class="row"><button class="pri">Verify</button><button type="button" id="rs" data-a="resend">Resend</button><button type="button" data-a="back">Change number</button></div></form>`;
 else f=`<div><h2>Set up your profile</h2>${profileForm()}</div>`;
 app.innerHTML=`<div class="wrap login">${side}${f}</div>`;
 if(auth.step==='otp'){const tick=()=>{const b=$('#rs');if(!b)return;b.disabled=auth.wait>0;b.textContent=auth.wait>0?`Resend in ${auth.wait}s`:'Resend code';auth.wait--};tick();timer=setInterval(tick,1000)}}
const newCode=()=>{auth.code=String(Math.floor(100000+Math.random()*900000));auth.wait=30};

const NAV=[['home','Home'],['explore','Explore Products'],['ai','Nest AI'],['style','NestStyle AI'],['room','Room Designer'],['budget','Budget Planner'],['watch','Price Watchlist'],['saved','Saved Collections'],['profile','Profile & Settings']];
function render(){if(!S.user)return loginView();clearInterval(timer);
 let r=location.hash.slice(1);if(!views[r])r='home';
 app.innerHTML=`<header><div class="wrap"><div class="bar"><a class="logo" href="#home">🪺 NeedNest</a><form data-f="search"><input name="q" id="tq" placeholder="Search products" aria-label="Search"><button>Go</button></form></div><nav>${NAV.map(n=>`<a href="#${n[0]}" ${n[0]===r?'aria-current="page"':''}>${n[1]}</a>`).join('')}</nav></div></header>
<main class="wrap">${views[r]()}${compare.length?`<p class="box row">${compare.length} selected to compare <button class="pri" data-a="showcmp">Compare now</button><button data-a="clearcmp">Clear</button></p>`:''}</main>
<footer><div class="wrap grid"><div><b class="logo">NeedNest</b><p class="mute">Your Needs. Your Style. Your Budget.</p></div><div><b>Help</b><p><a href="#help">Help and about</a><br><a href="#budget">Budget Planner</a></p></div><div><b>Please note</b><p class="mute">Prototype with sample products and prices. Not affiliated with the retailers named. Purchases happen on their sites.</p></div></div></footer>
${r==='ai'?'':'<a class="btn pri fab" href="#ai">✨ Nest AI</a>'}`;
 const c=$('#chat');if(c)c.scrollTop=c.scrollHeight}
const go=r=>{if(location.hash==='#'+r)render();else location.hash=r};
function dialog(h){const d=$('#dlg');d.innerHTML=h+'<p><button data-a="close">Close</button></p>';if(!d.open)d.showModal()}
function search(q){F={q,c:'',max:'',sort:'pop'};go('explore');setTimeout(()=>{const g=$('main .grid');if(!g)return;const h=g.innerHTML;g.innerHTML='<div class="skel"></div>'.repeat(4);setTimeout(()=>g.innerHTML=h,450)},30)}
function addPlan(name,l){S.plans.push({name,ids:l.map(p=>p.id)});save();toast('Plan saved to Saved Collections')}
let lastPlan=null;
function result(title,l,budget,extra=''){lastPlan={title,l};$('#out').innerHTML=l.length?`<div class="box">${extra}<h3>${title}</h3>${planTable(l)}<p class="ok">${inr(budget-total(l))} left</p><button class="pri" data-a="keep">Save this plan</button></div>`:'<div class="empty">Nothing fits that budget. Try a higher amount.</div>'}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=+b.dataset.id,v=b.dataset.v;
 if(a==='guest'){S.user={name:'Guest',lang:'English',interests:[],guest:true};save();go('home');render()}
 else if(a==='resend'){newCode();loginView();toast('New demo code shown on screen')}
 else if(a==='back'){auth.step='phone';loginView()}
 else if(a==='save'){S.saved=S.saved.includes(id)?S.saved.filter(x=>x!==id):[...S.saved,id];save();toast(S.saved.includes(id)?'Saved':'Removed from saved');render()}
 else if(a==='watch'){if(S.watch[id])delete S.watch[id];else S.watch[id]={now:P[id].p,target:Math.round(P[id].p*.9)};save();toast(S.watch[id]?'Added to watchlist':'Removed from watchlist');render()}
 else if(a==='sim'){S.watch[id].now=Math.round(S.watch[id].now*.93);save();render()}
 else if(a==='cmp'){if(compare.includes(id))compare=compare.filter(x=>x!==id);else if(compare.length<3)compare.push(id);else return toast('Compare up to 3 products');render()}
 else if(a==='clearcmp'){compare=[];render()}
 else if(a==='showcmp'){const l=ids(compare),low=Math.min(...l.map(p=>p.p+p.d));dialog(`<h2>Compare</h2><div class="scroll"><table><tr><th></th>${l.map(p=>`<th>${p.e} ${p.n}</th>`).join('')}</tr>${[['Store',p=>p.s],['Price',p=>inr(p.p)],['Delivery',p=>inr(p.d)],['Total',p=>inr(p.p+p.d)+(p.p+p.d===low?' <span class="ok">lowest</span>':'')],['Category',p=>p.c]].map(r=>`<tr><th>${r[0]}</th>${l.map(p=>`<td>${r[1](p)}</td>`).join('')}</tr>`).join('')}</table></div>`)}
 else if(a==='view'){const p=P[id];S.recent=[id,...S.recent.filter(x=>x!==id)].slice(0,8);save();render();dialog(`<div class="pic" style="background:var(--${CATS[p.c][1]})">${p.e}</div><h2>${p.n}</h2><p>${p.c} from ${p.s}</p><p class="price">${inr(p.p+p.d)}</p><p class="mute">Estimated total: ${inr(p.p)} + ${inr(p.d)} delivery. Sample figures, so check the store.</p><a class="btn pri" href="${link(p)}" target="_blank" rel="noopener">Search on ${p.s} ↗</a>`)}
 else if(a==='close')$('#dlg').close()
 else if(a==='cat'){F={q:'',c:v,max:'',sort:'pop'};go('explore')}
 else if(a==='occ'){S.occ=v;go('style')}
 else if(a==='reset'){F={q:'',c:'',max:'',sort:'pop'};render()}
 else if(a==='plan')addPlan('Budget plan '+(S.plans.length+1),ids(S.saved))
 else if(a==='keep'){if(lastPlan)addPlan(lastPlan.title,lastPlan.l)}
 else if(a==='trim'){const m=ids(S.saved).sort((x,y)=>y.p-x.p)[0];S.saved=S.saved.filter(x=>x!==m.id);save();render()}
 else if(a==='delplan'){S.plans.splice(id,1);save();render()}
 else if(a==='theme'){const r=document.documentElement,d=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=d?'light':'dark'}
 else if(a==='logout'){S.user=null;auth={step:'phone'};save();render()}
 else if(a==='wipe'){if(b.dataset.sure){Object.assign(S,structuredClone(blank));auth={step:'phone'};compare=[];save();render()}else{b.dataset.sure=1;b.textContent='Click again to clear everything'}}
 else if(a==='voice'){const R=window.SpeechRecognition||window.webkitSpeechRecognition,no=()=>toast('Voice search is unavailable here. Please type instead.');if(!R)return no();try{const r=new R();r.lang='en-IN';r.onresult=x=>search(x.results[0][0].transcript);r.onerror=no;r.start();toast('Listening…')}catch{no()}}
});
document.addEventListener('change',e=>{
 if(e.target.id==='img'&&e.target.files[0]){const url=URL.createObjectURL(e.target.files[0]);dialog(`<h2>Image search</h2><img src="${url}" alt="Your upload" style="max-height:220px;border-radius:16px"><p class="note">Image recognition is not connected yet. Tell us what is in the picture.</p><div class="row">${Object.keys(CATS).map(c=>`<button data-a="cat" data-v="${c}" onclick="document.getElementById('dlg').close()">${c}</button>`).join('')}</div>`)}
 if(e.target.dataset.t){const n=+e.target.value;if(n>0){S.watch[e.target.dataset.t].target=n;save();render()}}
});
document.addEventListener('submit',e=>{const f=e.target.dataset.f;if(!f)return;e.preventDefault();const val=i=>$('#'+i).value.trim();
 if(f==='phone'){const cc=val('cc'),n=val('ph');const ok=cc==='+91'?/^[6-9]\d{9}$/.test(n):/^\d{7,12}$/.test(n);if(!ok)return $('#er').textContent=cc==='+91'?'Enter a 10-digit number starting with 6, 7, 8 or 9.':'Enter 7 to 12 digits.';auth.phone=cc+n;auth.step='otp';newCode();loginView()}
 else if(f==='otp'){if(val('otp')!==auth.code)return $('#er').textContent='That code does not match. Check the code shown above.';const old=S.profiles[auth.phone];if(old){S.user=old;save();go('home');render();toast('Welcome back, '+old.name)}else{auth.step='new';loginView()}}
 else if(f==='profile'){const name=val('pn');if(!name)return toast('Enter your name');const first=!S.user;S.user={name,lang:val('pl'),interests:[...e.target.querySelectorAll('[name=int]:checked')].map(x=>x.value),phone:first?auth.phone:S.user.phone};S.budget=Math.max(1,+val('pb')||5000);if(S.user.phone)S.profiles[S.user.phone]=S.user;save();if(first)go('home');render();toast('Profile saved')}
 else if(f==='search'){search(e.target.q.value)}
 else if(f==='filter'){F={q:val('fq'),c:val('fc'),max:val('fm'),sort:val('fs')};render()}
 else if(f==='news'){e.target.reset();toast('Noted for this demo. No email will be sent.')}
 else if(f==='chat'){const q=val('ci');if(!q)return;const r=find(q),top=r.items.slice(0,3);chat.push({h:esc(q)});chat.push({b:1,h:top.length?`Here ${top.length>1?'are my picks':'is my pick'}${r.max?' within '+inr(r.max)+' including delivery':''}:<br>${top.map(p=>`<button data-a="view" data-id="${p.id}">${p.e} ${p.n}, ${inr(p.p+p.d)}</button>`).join(' ')}`:'I found no match in the sample catalogue. Try “kurta”, “laptop” or “study lamp”, or raise the budget.'});render();$('#ci').focus()}
 else if(f==='budget'){S.budget=Math.max(1,+val('bb'));save();render()}
 else if(f==='style'){const o=val('so').toLowerCase(),g=val('sg').toLowerCase(),b=+val('sb');const pool=c=>P.filter(p=>p.c===c&&p.t.split(' ').includes(o)&&!p.t.split(' ').includes(g==='men'?'women':'men')&&!(g==='men'&&/earrings|flats|dress/i.test(p.n)));
  const clothes=pool('Fashion');const slots=[clothes.filter(p=>!/jeans|trousers/i.test(p.n))];if(!['wedding','festive','party'].includes(o)||g==='men')slots.push(clothes.filter(p=>/jeans|trousers/i.test(p.n)));slots.push(pool('Footwear'),pool('Accessories'));result(`${val('so')} outfit`,pick(slots,b),b)}
 else if(f==='room'){const t=val('rt').toLowerCase(),b=+val('rb');const l=P.filter(p=>['Study Room','Home Decor'].includes(p.c)&&p.t.split(' ').includes(t)).sort((x,y)=>y.t.includes('essential')-x.t.includes('essential'));const col={Lavender:'lil',Mint:'mint',Peach:'peach',Sky:'sky'}[val('rm').split(' ')[0]];result(`${val('rt')} room plan`,pick(l.map(p=>[p]),b),b,`<div class="banner" style="background:var(--${col})"><b>${val('rm')}</b><br>Use this shade for one wall or the soft furnishings.</div>`)}
});
addEventListener('hashchange',()=>{if($('#dlg').open)$('#dlg').close();render();scrollTo(0,0)});
render();
