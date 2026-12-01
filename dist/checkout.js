/* =====================================================================
   Lucy Diamonds – proces objednávky (podle šablony Brave Shop)
   4 kroky: 1 Košík → 2 Doprava a platba → 3 Dodací údaje → 4 Shrnutí.
   Vpravo vždy souhrn objednávky na světle šedém podkladu.
   Načítá se po experience.js; přepisuje funkci checkout() z app.js.
   ===================================================================== */
(()=>{
const FREE=0,VAT=1.21; // doprava je u Lucy Diamonds vždy zdarma
const I={
 bag:'<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 truck:'<path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 store:'<path d="M4 10v10h16V10"/><path d="M3 10 5 4h14l2 6"/><path d="M9.5 20v-6h5v6"/>',
 box:'<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>',
 card:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
 bank:'<path d="M3 10h18L12 4 3 10Z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
 cash:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8 8-9-8Z"/><circle cx="8" cy="8.5" r="1.4"/>',
 trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
 star:'<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z"/>'
};
const tile=o=>`<span class="co-opt-ic">${ic(o.i)}</span>`; // loga dopravců (Česká pošta, DHL) doplní kodér
const ic=n=>`<svg class="co-ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]||''}</svg>`;
const STEPS=[['Košík','bag'],['Doprava a platba','truck'],['Dodací údaje','user'],['Shrnutí','list']];
/* Doprava a platba podle bylucy.braveshop.cz/doprava-platba a obchodních podmínek (stav 1. 12. 2026). */
const SHIP=[
 {id:'posta',t:'Česká pošta – doručení v ČR',n:'Zásilka pojištěná na hodnotu šperku, v dárkovém balení',p:0,i:'box',c:'CZ'},
 {id:'pickup',t:'Osobní odběr v showroomu',n:'Haštalská 760/27, Praha 1 · o vyzvednutí vás informujeme e-mailem',p:0,i:'store',c:'CZ SK EU'},
 {id:'dhl',t:'DHL – doručení do zahraničí',n:'EU a Velká Británie, zásilka pojištěná',p:0,i:'truck',c:'SK EU'}];
const PAY=[
 {id:'bank',t:'Bankovním převodem',n:'Splatnost do 5 dnů od potvrzení objednávky',p:0,i:'bank'},
 {id:'card',t:'Platební kartou online',n:'Přes platební bránu',p:0,i:'card'},
 {id:'cash',t:'Hotově na pobočce',n:'Haštalská 27, Praha 1 – šperk si zároveň prohlédnete',p:0,i:'cash',only:['pickup']}];
const COUNTRIES=[['CZ','Česká republika'],['SK','Slovensko'],['EU','Jiná země EU / Velká Británie']];
const D=()=>checkoutData;
const shipList=()=>SHIP.filter(s=>s.c.includes(D().country||'CZ'));
const payList=sid=>PAY.filter(p=>(!p.only||p.only.includes(sid))&&!(p.not||[]).includes(sid));
const shipCost=(s,total)=>!s?0:(total>=FREE&&!s.noFree?0:s.p);
function totals(){const total=cartTotal(),s=SHIP.find(x=>x.id===D().shipping),p=PAY.find(x=>x.id===D().payment);
 const discount=coupon==='LUCY5'?Math.round(total*.05):0;
 const points=state.orders.reduce((n,o)=>n+o.points,0),loyalty=D().usePoints&&state.user?Math.min(points,total-discount):0;
 const ship=shipCost(s,total),fee=p?p.p:0,final=total+ship+fee-discount-loyalty;
 return {total,s,p,discount,points,loyalty,ship,fee,final};}
const price=n=>n?currency(n):'Zdarma';
const qtyOf=()=>state.cart.reduce((n,l)=>n+l.qty,0);
const kusy=n=>n===1?'položka':n>1&&n<5?'položky':'položek';

/* ---------- krokovník ---------- */
function stepper(){const done=k=>k<checkoutStep;return `<ol class="co-steps" aria-label="Kroky objednávky">${STEPS.map(([t,i],k)=>{const n=k+1,st=n===checkoutStep?'is-current':done(n)?'is-done':'';
 const inner=`<span class="co-step-ic">${ic(done(n)?'check':i)}</span><span class="co-step-tx"><small>Krok ${n}</small>${t}</span>`;
 return `<li class="${st}" ${n===checkoutStep?'aria-current="step"':''}>${done(n)?`<button type="button" data-co-go="${n}">${inner}</button>`:`<span>${inner}</span>`}</li>`;}).join('')}</ol>`;}

/* ---------- souhrn vpravo ---------- */
function summary(){const t=totals();return `<aside class="co-summary" aria-label="Souhrn objednávky"><h2>${ic('bag')}Váš nákup</h2>
 <ul class="co-sum-items">${state.cart.map(l=>{const p=getProduct(l.id);return `<li><span class="co-sum-img">${img(p.images[0],p.name)}<b>${l.qty}</b></span><span class="co-sum-name">${esc(p.name)}<small>${variantDescription(l)}</small></span><span>${currency(p.price*l.qty)}</span></li>`;}).join('')}</ul>
 <dl class="co-sum-rows"><div><dt>Mezisoučet</dt><dd>${currency(t.total)}</dd></div>
 <div><dt>Doprava${t.s?`<small>${t.s.t}</small>`:''}</dt><dd>${t.s?price(t.ship):'<span class="muted">vyberete v kroku 2</span>'}</dd></div>
 <div><dt>Platba${t.p?`<small>${t.p.t}</small>`:''}</dt><dd>${t.p?price(t.fee):'<span class="muted">vyberete v kroku 2</span>'}</dd></div>
 ${t.discount?`<div class="co-minus"><dt>Sleva ${coupon}</dt><dd>−${currency(t.discount)}</dd></div>`:''}
 ${t.loyalty?`<div class="co-minus"><dt>Věrnostní body</dt><dd>−${currency(t.loyalty)}</dd></div>`:''}</dl>
 <div class="co-sum-total"><span>Celkem s DPH</span><strong>${currency(t.final)}</strong></div>
 <p class="co-sum-note">${currency(Math.round(t.final/VAT))} bez DPH · ilustrační ceny</p>
 ${t.total<FREE?`<div class="co-free"><p>${ic('truck')}Do dopravy zdarma zbývá <b>${currency(FREE-t.total)}</b></p><i><em style="width:${Math.min(100,t.total/FREE*100).toFixed(1)}%"></em></i></div>`:`<div class="co-free ok"><p>${ic('check')}Dopravu máte zdarma</p></div>`}
 <ul class="co-trust"><li>${ic('lock')}Pojištěná zásilka</li><li>${ic('star')}Certifikát pravosti</li><li>${ic('check')}Dárkové balení</li></ul></aside>`;}

/* ---------- krok 1: košík ---------- */
function stepCart(){const n=qtyOf();return `<div class="co-head"><h1>Nákupní košík</h1><span>${n} ${kusy(n)}</span></div>
 <ul class="co-items">${state.cart.map(l=>{const p=getProduct(l.id);return `<li class="co-item"><a class="co-item-img" href="#product/${p.id}">${img(p.images[0],p.name)}</a>
  <div class="co-item-main"><a href="#product/${p.id}"><b>${esc(p.name)}</b></a><small>${variantDescription(l)}</small><small class="co-stock">${ic(p.inStock?'check':'clock')}${p.inStock?'Skladem':esc(p.availability.replace('Doba dodání: ','Dodání '))}</small></div>
  <div class="co-item-unit"><small>Cena za kus</small>${currency(p.price)}</div>
  <div class="co-qty" role="group" aria-label="Počet kusů"><button type="button" data-co-qty="-1" data-key="${esc(l.key)}" aria-label="Ubrat kus" ${l.qty<=1?'disabled':''}>−</button><span>${l.qty}</span><button type="button" data-co-qty="1" data-key="${esc(l.key)}" aria-label="Přidat kus" ${l.qty>=p.stock?'disabled':''}>+</button></div>
  <div class="co-item-total">${currency(p.price*l.qty)}</div>
  <button type="button" class="co-remove" data-co-remove="${esc(l.key)}" aria-label="Odebrat ${esc(p.name)}">${ic('trash')}</button></li>`;}).join('')}</ul>
 <details class="co-coupon" ${coupon?'open':''}><summary>${ic('tag')}Mám slevový kód</summary><form id="coupon-form" class="co-coupon-form"><input name="coupon" placeholder="Zadejte kód" aria-label="Slevový kód" value="${esc(coupon)}"><button class="btn">Uplatnit</button></form><small class="muted">Ukázkový kód LUCY5 (−5 % na první nákup za odběr novinek).</small></details>
 ${state.user&&totals().points?`<label class="checkline co-points"><input type="checkbox" id="use-points" ${D().usePoints?'checked':''}> Použít ${totals().points} věrnostních bodů</label>`:''}
 <div class="co-nav"><a class="co-back" href="#catalog/all">${ic('back')}Pokračovat v nákupu</a><button type="button" class="btn dark co-cta" data-co-go="2">${ic('truck')}Pokračovat na dopravu a platbu${ic('arrow')}</button></div>`;}

/* ---------- krok 2: doprava a platba ---------- */
function opt(name,o,cur,total,isShip){const pr=isShip?shipCost(o,total):o.p;return `<label class="co-opt ${cur===o.id?'is-on':''}"><input type="radio" name="${name}" value="${o.id}" ${cur===o.id?'checked':''} required>${tile(o)}<span class="co-opt-tx"><b>${o.t}</b><small>${o.n}</small></span><span class="co-opt-pr ${pr?'':'free'}">${price(pr)}</span></label>`;}
function chosen(o,pr,key){return `<div class="co-chosen">${tile(o)}<span class="co-opt-tx"><b>${o.t}</b><small>${o.n}</small></span><span class="co-opt-pr ${pr?'':'free'}">${price(pr)}</span><button type="button" class="co-change" data-co-change="${key}">změnit</button></div>`;}
function stepShip(){const t=totals(),c=D().country||'CZ',s=t.s&&shipList().some(x=>x.id===t.s.id)?t.s:null,openS=!s||D()._editShip,p=s&&t.p&&payList(s.id).some(x=>x.id===t.p.id)?t.p:null,openP=!p||D()._editPay;
 return `<div class="co-head"><h1>Doprava a platba</h1></div><form class="co-form" data-form="co-ship">
 <section class="co-box"><h2>${ic('globe')}Země doručení</h2><div class="co-seg" role="radiogroup" aria-label="Země doručení">${COUNTRIES.map(([k,n])=>`<label><input type="radio" name="country" value="${k}" ${c===k?'checked':''}><span>${n}</span></label>`).join('')}</div></section>
 <section class="co-box"><h2>${ic('truck')}Doprava</h2>${openS?`<div class="co-opts">${shipList().map(o=>opt('shipping',o,s&&s.id,t.total,true)).join('')}</div>`:chosen(s,t.ship,'ship')}
  <p class="co-note">Šperky skladem odesíláme do 3 dnů od potvrzení objednávky a platby, ostatní ve lhůtě 3–6 týdnů. Vždy v dárkovém balení.</p></section>
 <section class="co-box ${s?'':'is-off'}"><h2>${ic('card')}Platba</h2>${!s?`<p class="muted co-hint">Nejdřív vyberte dopravu — možnosti platby se nabídnou podle ní.</p>`:openP?`<div class="co-opts">${payList(s.id).map(o=>opt('payment',o,p&&p.id,t.total,false)).join('')}</div>`:chosen(p,t.fee,'pay')}</section>
 <div class="co-nav"><button type="button" class="co-back" data-co-go="1">${ic('back')}Zpět do košíku</button><button class="btn dark co-cta" ${s&&p?'':'disabled'}>${ic('user')}Pokračovat na dodací údaje${ic('arrow')}</button></div></form>`;}

/* ---------- krok 3: dodací údaje ---------- */
const v=k=>esc(D()[k]||'');
function stepInfo(){const c=D().country||'CZ',u=state.user;return `<div class="co-head"><h1>Dodací údaje</h1></div>
 ${u?`<div class="co-account is-in">${ic('user')}<p>Přihlášeni jako <b>${esc(u.name)}</b> (${esc(u.email)}). Údaje jsme předvyplnili.</p></div>`:`<div class="co-account"><span class="co-account-ic">${ic('star')}</span><div><h2>Nakupte chytřeji s účtem</h2><p>Rychlejší pokladna, předvyplněné údaje, historie objednávek a sledování zásilek.</p><div class="co-account-btns"><button type="button" class="btn" data-action="account">${ic('user')}Přihlásit se / vytvořit účet</button><span class="muted">nebo pokračujte bez registrace</span></div></div></div>`}
 <form class="co-form" data-form="co-info">
 <section class="co-box"><h2>${ic('user')}Kontaktní údaje</h2><div class="co-grid">
  <label class="field">Jméno<input name="firstName" required autocomplete="given-name" value="${v('firstName')||esc(u?.name||'')}"></label>
  <label class="field">Příjmení<input name="lastName" required autocomplete="family-name" value="${v('lastName')}"></label>
  <label class="field">E-mail<input name="email" type="email" required autocomplete="email" value="${v('email')||esc(u?.email||'')}"></label>
  <label class="field">Telefon<span class="co-tel"><select name="prefix" aria-label="Předvolba"><option ${D().prefix==='+421'?'':'selected'}>+420</option><option ${D().prefix==='+421'?'selected':''}>+421</option></select><input name="phone" type="tel" required autocomplete="tel-national" pattern="[0-9 ]{9,12}" placeholder="123 456 789" value="${v('phone')}"></span></label></div>
  <p class="co-note">Země doručení: <b>${COUNTRIES.find(x=>x[0]===c)[1]}</b> — změníte ji v kroku <button type="button" class="text-link" data-co-go="2">Doprava a platba</button>.</p></section>
 <section class="co-box"><h2>${ic('store')}Fakturační adresa</h2><div class="co-grid">
  <label class="field co-wide">Ulice a číslo popisné<input name="address" required autocomplete="street-address" value="${v('address')}"></label>
  <label class="field">Město<input name="city" required autocomplete="address-level2" value="${v('city')}"></label>
  <label class="field">PSČ<input name="zip" required autocomplete="postal-code" pattern="[0-9 ]{5,6}" value="${v('zip')}"></label></div>
  <label class="checkline"><input type="checkbox" name="isCompany" data-co-toggle="co-company" ${D().isCompany?'checked':''}> Nakupuji na firmu</label>
  <div class="co-grid" id="co-company" ${D().isCompany?'':'hidden'}><label class="field co-wide">Firma<input name="company" autocomplete="organization" value="${v('company')}"></label><label class="field">IČ<input name="ico" inputmode="numeric" value="${v('ico')}"></label><label class="field">DIČ<input name="dic" value="${v('dic')}"></label></div>
  <label class="checkline"><input type="checkbox" name="otherAddress" data-co-toggle="co-other" ${D().otherAddress?'checked':''}> Chci doručit na jinou adresu</label>
  <div class="co-grid" id="co-other" ${D().otherAddress?'':'hidden'}><label class="field co-wide">Jméno a příjmení příjemce<input name="dName" value="${v('dName')}"></label><label class="field co-wide">Ulice a číslo popisné<input name="dAddress" value="${v('dAddress')}"></label><label class="field">Město<input name="dCity" value="${v('dCity')}"></label><label class="field">PSČ<input name="dZip" value="${v('dZip')}"></label></div>
  <label class="field">Poznámka k objednávce (nepovinné)<textarea name="note" rows="3">${v('note')}</textarea></label></section>
 <div class="co-nav"><button type="button" class="co-back" data-co-go="2">${ic('back')}Zpět na dopravu a platbu</button><button class="btn dark co-cta">${ic('list')}Přejít na shrnutí${ic('arrow')}</button></div></form>`;}

/* ---------- krok 4: shrnutí ---------- */
function stepReview(){const t=totals(),d=D(),c=COUNTRIES.find(x=>x[0]===(d.country||'CZ'))[1];
 const blk=(title,i,go,body)=>`<section class="co-box co-rev"><div class="co-rev-head"><h2>${ic(i)}${title}</h2><button type="button" class="co-change" data-co-go="${go}">${ic('edit')}upravit</button></div>${body}</section>`;
 return `<div class="co-head"><h1>Shrnutí objednávky</h1></div>
 ${blk('Položky','bag',1,`<ul class="co-rev-items">${state.cart.map(l=>{const p=getProduct(l.id);return `<li><span class="co-sum-img">${img(p.images[0],p.name)}</span><span>${esc(p.name)}<small>${variantDescription(l)}</small></span><span>${l.qty} ks</span><b>${currency(p.price*l.qty)}</b></li>`;}).join('')}</ul>`)}
 ${blk('Doprava a platba','truck',2,`<dl class="co-dl"><div><dt>Země</dt><dd>${c}</dd></div><div><dt>Doprava</dt><dd>${t.s.t}</dd></div><div><dt>Platba</dt><dd>${t.p.t}</dd></div></dl>`)}
 ${blk('Dodací údaje','user',3,`<div class="co-addr"><p><b>${v('firstName')} ${v('lastName')}</b><br>${v('email')}<br>${v('prefix')} ${v('phone')}</p><p><small>Fakturační adresa</small>${d.isCompany&&d.company?`${v('company')}<br>IČ ${v('ico')}${d.dic?`, DIČ ${v('dic')}`:''}<br>`:''}${v('address')}<br>${v('zip')} ${v('city')}</p>${d.otherAddress&&d.dAddress?`<p><small>Doručit na</small>${v('dName')}<br>${v('dAddress')}<br>${v('dZip')} ${v('dCity')}</p>`:''}</div>${d.note?`<p class="co-note">Poznámka: ${v('note')}</p>`:''}`)}
 <form class="co-form" data-form="co-complete"><div class="notice">Jde o ukázkovou objednávku. Neprovádí se platba ani expedice.</div>
  <label class="checkline"><input type="checkbox" required> Souhlasím s <a href="#page/obchodnipodminky">obchodními podmínkami</a> a beru na vědomí <a href="#page/zpracovani-osobnich-udaju">zpracování osobních údajů</a>.</label>
  <label class="checkline"><input type="checkbox" name="news"> Chci dostávat novinky e-mailem (1× měsíčně).</label><p class="co-note">Dárkový poukaz Lucy Diamonds uplatníte zadáním čísla poukazu do poznámky v kroku Dodací údaje.</p>
  <div class="co-nav"><button type="button" class="co-back" data-co-go="3">${ic('back')}Zpět na dodací údaje</button><button class="btn dark co-cta co-final">${ic('lock')}Odeslat objednávku · ${currency(t.final)}${ic('arrow')}</button></div></form>`;}

/* ---------- stránka ---------- */
checkout=function(){
 if(!state.cart.length)return `<section class="co co-empty-wrap">${stepper()}<div class="co-empty">${ic('bag')}<h1>Košík je prázdný</h1><p>Vyberte si něco z nabídky a vraťte se sem.</p><a class="btn dark co-cta" href="#catalog/all">${ic('bag')}Přejít do nabídky${ic('arrow')}</a></div></section>`;
 const t=totals();if(checkoutStep>2&&!(t.s&&t.p))checkoutStep=2;if(checkoutStep>3&&!(D().email&&D().address))checkoutStep=3;
 const body=checkoutStep===1?stepCart():checkoutStep===2?stepShip():checkoutStep===3?stepInfo():stepReview();
 return `<section class="co" data-step="${checkoutStep}">${stepper()}<div class="co-grid-main"><div class="co-main">${body}</div>${summary()}</div></section>`;};
const scrollY0=(y,instant)=>{const l=window.__lenis;if(l)l.scrollTo(y,{immediate:!!instant,force:true,duration:.9});else window.scrollTo({top:y,behavior:instant?'instant':'smooth'});};
const redraw=(top)=>{document.title='Košík | Lucy Diamonds';const m=$('#main');if(location.hash!=='#checkout')return;m.innerHTML=checkout();if(top){const el=$('.co');const y=el?el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh'))||64)-20:0;scrollY0(Math.max(0,y));}};
const go=n=>{checkoutStep=n;D()._editShip=D()._editPay=false;redraw(true);};

document.addEventListener('click',e=>{const co=e.target.closest('.co');if(!co)return;
 const g=e.target.closest('[data-co-go]');if(g){e.preventDefault();go(Number(g.dataset.coGo));return;}
 const q=e.target.closest('[data-co-qty]');if(q){e.stopImmediatePropagation();const l=state.cart.find(x=>x.key===q.dataset.key);if(!l)return;const p=getProduct(l.id),others=state.cart.filter(x=>x.id===l.id&&x.key!==l.key).reduce((n,x)=>n+x.qty,0);l.qty=Math.max(1,Math.min(p.stock-others,l.qty+Number(q.dataset.coQty)));persist();redraw();return;}
 const r=e.target.closest('[data-co-remove]');if(r){e.stopImmediatePropagation();state.cart=state.cart.filter(l=>l.key!==r.dataset.coRemove);persist();redraw();toast('Položka byla odebrána z košíku.');return;}
 const ch=e.target.closest('[data-co-change]');if(ch){if(ch.dataset.coChange==='ship'){D()._editShip=true;}else D()._editPay=true;redraw();return;}
},true);
document.addEventListener('change',e=>{const f=e.target.closest('form[data-form="co-ship"]');if(f){const n=e.target.name;
  if(n==='country'){D().country=e.target.value;if(D().shipping&&!shipList().some(s=>s.id===D().shipping)){D().shipping='';D().payment='';}redraw();return;}
  if(n==='shipping'){D().shipping=e.target.value;D()._editShip=false;if(D().payment&&!payList(D().shipping).some(p=>p.id===D().payment))D().payment='';if(!D().payment)D()._editPay=true;redraw();return;}
  if(n==='payment'){D().payment=e.target.value;D()._editPay=false;redraw();return;}
  if(n==='point'){D().point=e.target.value;return;}}
 const tg=e.target.closest('[data-co-toggle]');if(tg){const box=document.getElementById(tg.dataset.coToggle);if(box)box.hidden=!tg.checked;}
 if(e.target.id==='use-points'&&e.target.closest('.co')){D().usePoints=e.target.checked;redraw();}});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset?.form;if(!['co-ship','co-info','co-complete'].includes(k))return;e.preventDefault();e.stopImmediatePropagation();
 if(!f.checkValidity()){f.reportValidity();return;}
 if(k==='co-ship'){const pt=f.querySelector('[name=point]');D().point=pt?pt.value:'';go(3);return;}
 if(k==='co-info'){const fd=new FormData(f);['isCompany','otherAddress'].forEach(x=>D()[x]=false);Object.assign(D(),Object.fromEntries(fd));D().isCompany=fd.has('isCompany');D().otherAddress=fd.has('otherAddress');go(4);return;}
 const t=totals(),number='LD-'+String(Date.now()).slice(-7);
 state.orders.unshift({number,date:new Date().toLocaleDateString('cs-CZ'),total:t.final,points:Math.floor(t.final/100)-t.loyalty,items:state.cart.map(l=>({...l}))});
 const mail=D().email,shipT=t.s.t,payT=t.p.t;state.cart=[];checkoutData={};coupon='';checkoutStep=1;persist();
 $('#main').innerHTML=`<section class="co co-done"><ol class="co-steps all-done">${STEPS.map(([s],k)=>`<li class="is-done"><span><span class="co-step-ic">${ic('check')}</span><span class="co-step-tx"><small>Krok ${k+1}</small>${s}</span></span></li>`).join('')}</ol>
 <div class="co-thanks"><span class="co-thanks-ic">${ic('check')}</span><p class="eyebrow">Objednávka ${number}</p><h1>Děkujeme, objednávka je odeslaná</h1><p>Potvrzení jsme poslali na <b>${esc(mail)}</b>. Doprava: ${shipT} · platba: ${payT} · celkem <b>${currency(t.final)}</b>.</p><p class="muted">Jde o ukázku – žádná platba ani skutečná objednávka nevznikla. Přehled najdete v ukázkovém účtu v tomto prohlížeči.</p><div class="co-account-btns"><a class="btn dark co-cta" href="#catalog/all">${ic('bag')}Pokračovat v nákupu${ic('arrow')}</a><a class="text-link" href="#account">Moje objednávky ↗</a></div></div></section>`;
 scrollY0(0,true);document.title='Objednávka odeslána | Lucy Diamonds';},true);
/* košík v bočním panelu vede do kroku 1 */
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#checkout"]');if(a){checkoutStep=1;if(location.hash==='#checkout'){e.preventDefault();redraw(true);}}},true);
if(location.hash==='#checkout')redraw();
addEventListener('hashchange',()=>{if(location.hash==='#checkout')setTimeout(()=>{document.title='Košík | Lucy Diamonds'},0);});
})();
