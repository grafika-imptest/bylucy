// Převod obsahu bylucy.braveshop.cz (raw/site.json + raw/img) do makety:
//   - dist/presets.js  … window.SHOP: kategorie, produkty, obsahové stránky, kontakty, doprava, platba
//   - dist/assets/m/   … fotky ve WebP: <name>.webp (max 1600 px) + <name>-s.webp (720 px)
// Fotky menší než 1200 px se berou z raw/upscaled/ (Magnific, ultra-sublime), pokud tam jsou.
//   node tools/build-data.mjs            (raw/ není v repozitáři – viz docs/PRO-KODERA.md)
import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,copyFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../package.json',import.meta.url));
let sharp;try{sharp=require('sharp')}catch{sharp=createRequire('C:/Users/Omen/Documents/claude/braveshop-redesign/package.json')('sharp')}
const ROOT=new URL('../',import.meta.url).pathname.replace(/^\/(\w:)/,'$1');
const RAW=ROOT+'raw/',OUT=ROOT+'dist/assets/m/';
const S=JSON.parse(readFileSync(RAW+'site.json','utf8'));
mkdirSync(OUT,{recursive:true});
const upscaled=existsSync(RAW+'upscaled')?readdirSync(RAW+'upscaled'):[];
const base=f=>f.replace(/^img\//,'').replace(/\.[a-z]+$/i,'');
const used=new Map(); // výstupní název -> zdrojový soubor
function asset(file,name=base(file)){if(!file)return null;used.set(name,file);return name}
const num=s=>Number(String(s).replace(/[^\d]/g,''))||0;
const lower1=s=>s?s[0].toLowerCase()+s.slice(1):s;

/* ---------- kategorie ---------- */
const CAT={'zasnubni-prsteny':'zasnubni','snubni-prsteny':'snubni','prsteny':'prsteny','nausnice':'nausnice','nahrdelniky-a-privesky':'nahrdelniky','naramky':'naramky'};
const categories={all:'Všechny šperky'};const categoryInfo={};
for(const c of S.categories){const k=CAT[c.slug];categories[k]=c.name;categoryInfo[k]={url:c.url,count:c.productCount,subtitle:c.homeCardSubtitle||null};}
categories.bubbles='Kolekce Bubbles';
const catImg={
 zasnubni:asset('img/cat-zasnubni-prsteny.jpg'),snubni:asset('img/cat-snubni-prsteny-banner.jpg'),prsteny:asset('img/cat-prsteny-banner.png'),
 nausnice:asset('img/cat-nausnice.jpg'),nahrdelniky:asset('img/cat-nahrdelniky-a-privesky.jpg'),naramky:asset('img/cat-naramky-banner.png'),
 bubbles:asset('img/collection-bubbles.jpg'),all:asset('img/hero-3.png')};
const catBanner={...catImg,nausnice:asset('img/cat-nausnice-banner.png'),nahrdelniky:asset('img/cat-nahrdelniky-a-privesky-banner.png'),zasnubni:asset('img/hero-1.jpg')};

/* ---------- produkty ---------- */
const GOLD=[['Bílé zlato','gold-white'],['Žluté zlato','gold-yellow'],['Růžové zlato','gold-rose']];
const products=[];
for(const [slug,list] of Object.entries(S.products)){const cat=CAT[slug];
 for(const p of list){
  const rows=Object.fromEntries(p.specs.flatMap(g=>g.rows.map(r=>[r.name,r.value])));
  const gold=/,/.test(rows['Barva zlata']||'')?'Kombinace zlata':rows['Barva zlata']||'';
  // barevné varianty se stejnou cenou (jiná barva zlata, stejný kámen) – v maketě volba v detailu
  const sameStone=s=>s.replace(/^(bílé|žluté|růžové) zlato,?\s*/,'');
  const golds=[gold,...(p.otherColorsOrStones||[]).filter(o=>num(o.price)===num(p.price)&&sameStone(o.subtitle)===sameStone(p.subtitle)).map(o=>o.subtitle.split(',')[0].replace(/^./,c=>c.toUpperCase()))].filter((g,i,a)=>GOLD.some(x=>x[0]===g)&&a.indexOf(g)===i);
  const type=cat==='snubni'?(/^Pánský/.test(p.name)?'Pro něj':'Pro ni'):cat==='nahrdelniky'?(/^Přívěsek/.test(p.name)?'Přívěsky':'Náhrdelníky'):(GOLD.find(g=>g[0]===gold)?gold:'Kombinace zlata');
  const sizes=(p.options||[]).find(o=>o.label==='Velikost prstenu')?.values||[];
  const engraving=(p.options||[]).some(o=>o.label==='Rytina');
  const inStock=/^Skladem/.test(p.availability);
  products.push({id:p.slug,name:p.name,subtitle:p.subtitle,code:p.code,price:num(p.price),old:p.priceOld?num(p.priceOld):undefined,
   tag:p.labels?.[0]||'',category:cat,type,gold,golds:golds.length?golds:[gold].filter(Boolean),stone:rows['Druh kamene']||'Bez kamene',material:rows['Materiál']||'',
   collections:(p.collections||[]).map(c=>c.name),availability:p.availability.replace(/^Doba dodání:\s*/,'Doba dodání: '),inStock,stock:inStock?3:9,
   sizes,engraving,lead:p.shortDescription?.[0]||'',description:p.description||[],guide:p.descriptionNote?.[0]||null,
   specs:p.specs.map(g=>({group:g.group,rows:g.rows.map(r=>[r.name,r.value])})),services:p.services||[],
   images:p.gallery.map(g=>asset(g.file)),url:p.url});
 }}
const getP=id=>products.find(p=>p.id===id);

/* ---------- obsahové stránky ---------- */
const pageIds=Object.keys(S.pages);
const catByUrl=Object.fromEntries(Object.entries(categoryInfo).map(([k,v])=>[v.url,k]));
function link(href=''){
 if(/^(tel:|mailto:|https?:)/.test(href))return href;
 const path=href.replace(/^https?:\/\/bylucy\.braveshop\.cz/,'').split('#')[0].replace(/\/$/,'')||'/';
 if(path==='/')return '#home';const id=path.slice(1);
 if(pageIds.includes(id))return '#page/'+id+(href.includes('#schuzka')?'':'');
 if(catByUrl[path])return '#catalog/'+catByUrl[path];
 if(path==='/kolekce-bubbles'||path==='/kolekce')return '#catalog/bubbles';
 if(getP(id))return '#product/'+id;
 if(/zpracovani-osob/.test(href))return '#page/zpracovani-osobnich-udaju';
 return '#catalog/all';}
const skipCls=/contact__option|legal-toc|legal-related|cookie-cat__count|browser-grid|lucy-guide-tabs|lucy-guide-chips|pill--instock|legal-meta/;
function pageBlocks(p){const out=[];
 p.sections.forEach((sec,si)=>{
  if(sec.heading&&!(p.url==='/kontakty'&&sec.anchor==='schuzka'))out.push({t:'h2',text:sec.heading});
  if(p.url==='/kontakty'&&sec.anchor==='schuzka'){out.push({t:'form',text:sec.heading});return}
  for(const b of sec.blocks){
   if(b.t==='h1')continue;
   if(b.t==='text'&&(b.cls==='eyebrow'||b.cls==='lucy-eyebrow')&&si===0)continue;
   if(['legend','label'].includes(b.t))continue;
   if(b.t==='text'&&(!b.cls||skipCls.test(b.cls))&&b.tag!=='summary')continue;
   if(b.t==='img'){if(b.image)out.push({t:'img',src:asset(b.image.file),alt:b.alt||'',w:b.image.width,h:b.image.height,vector:!!b.image.vector});continue}
   if(b.t==='table'){out.push({t:'table',caption:b.caption||'',rows:b.rows});continue}
   if(b.t==='cta'){out.push({t:'cta',text:b.text,href:link(b.href)});continue}
   if(b.t==='text'&&b.tag==='summary'){out.push({t:'h2',text:b.text});continue}
   if(b.t==='text'){out.push({t:'eyebrow',text:b.text});continue}
   const item={t:b.t==='p'&&b.cls==='g-hero__lead'?'lead':b.t,text:b.text};
   if(b.list)item.list=b.list;
   if(b.links?.length)item.links=b.links.map(l=>({text:l.text,href:link(l.href)}));
   out.push(item);}
 });return out;}
const pages={};
for(const [id,p] of Object.entries(S.pages)){const eb=p.sections[0].blocks.find(b=>/eyebrow/.test(b.cls||''));pages[id]={title:p.h1,eyebrow:eb?.text||'Lucy Diamonds',blocks:pageBlocks(p)};}

/* ---------- úvodní stránka ---------- */
const H=S.home;
const slides=H.hero.map((h,i)=>({img:asset(h.image.file),eyebrow:h.eyebrow,title:h.title,text:h.text||'',cta:[h.cta.text,link(h.cta.url)],product:['prsten-alaya-bile-zlato','nahrdelnik-kapka-ruzove-zlato-turmalin','prsten-bubbles-35-zlute-zlato-london-topaz'][i]}));
const homeData={
 slides,
 chooseEyebrow:H.chooseCategories.eyebrow,chooseTitle:H.chooseCategories.title,
 categoryCards:[['zasnubni','Zásnubní prsteny','Pro tu jedinou otázku'],['snubni','Snubní prsteny','Pro ni i pro něj'],['prsteny','Prsteny','Pro každý den'],['nausnice','Náušnice','Pecky, kruhy, visací'],['nahrdelniky','Náhrdelníky a přívěsky','Na každý den i na výjimečné chvíle'],['naramky','Náramky','Na řetízku i na šňůrce']],
 collection:{eyebrow:H.collection.eyebrow,title:H.collection.title,text:H.collection.text,cta:H.collection.cta.text,img:asset(H.collection.image.file)},
 favorites:{eyebrow:H.favorites.eyebrow,title:H.favorites.title},
 services:{eyebrow:H.services.eyebrow,title:H.services.title,items:H.services.items.map(x=>({title:x.title,text:x.text,cta:x.cta.text,href:link(x.cta.url)}))},
 giftBox:{title:S.extras.giftBox.title,text:S.extras.giftBox.text,img:asset(S.extras.giftBox.image.file)},
 newsletterPopup:S.extras.newsletterPopup
};
asset('img/service-1.png');asset('img/service-3.png');asset('img/mega-teaser.jpg');asset('img/hero-2.png');
asset('img/page-o-spercich-1.webp');asset('img/page-velikost-prstenu-2.webp');asset('img/page-zakazkova-vyroba-1.jpg');

/* ---------- zápis dat ---------- */
const SHOP={key:'bylucy',name:'Lucy Diamonds',tagline:S.brand.tagline,meta:S.home.metaDescription,
 announcement:[...S.announcement.messages.map(m=>m.text),'Doprava zdarma po ČR i do EU','Dárkové balení a certifikát pravosti ke každému šperku'],categories,categoryInfo,categoryImages:catImg,categoryBanners:catBanner,
 subcategories:{zasnubni:['Bílé zlato','Žluté zlato','Růžové zlato'],snubni:['Pro ni','Pro něj'],prsteny:['Bílé zlato','Žluté zlato','Růžové zlato'],nausnice:['Bílé zlato','Žluté zlato','Růžové zlato'],nahrdelniky:['Náhrdelníky','Přívěsky'],naramky:['Bílé zlato','Žluté zlato','Růžové zlato']},
 golds:GOLD,products,pages,home:homeData,footer:S.footer,contacts:S.footer.contacts,contactPanel:S.nav.contactPanel,shipping:S.shipping,payment:S.payment,
 source:'https://bylucy.braveshop.cz/'};
/* ---------- obrázky ---------- */
let n=0,up=0;
for(const [name,file] of used){
 const raw=RAW+file,src0=upscaled.find(f=>base(f)===name);const src=src0?RAW+'upscaled/'+src0:raw;if(src0)up++;
 if(/\.svg$/i.test(file)){copyFileSync(raw,OUT+name+'.svg');continue}
 const img=()=>sharp(src).flatten({background:'#ffffff'});const m=await sharp(src).metadata();
 await img().resize({width:Math.min(1600,m.width)}).webp({quality:82}).toFile(OUT+name+'.webp');
 await img().resize({width:Math.min(720,m.width)}).webp({quality:80}).toFile(OUT+name+'-s.webp');n++;}

/* ---------- fotka „v akci“ pro hover karty ----------
   Z galerie (bez 1. packshotu) vybere snímek s největším podílem tónů pleti = šperk na ruce / na krku / v uchu.
   Když žádný snímek nemá aspoň 15 % pleti, použije 2. fotku galerie. Výsledek je v products[].hover. */
async function skin(name){const {data,info}=await sharp(OUT+name+'-s.webp').resize(80,80,{fit:'cover'}).raw().toBuffer({resolveWithObject:true});let s=0;for(let k=0;k<data.length;k+=info.channels){const r=data[k],g=data[k+1],b=data[k+2];if(r>150&&r>g+15&&g>b+5&&r<250)s++}return s/6400}
for(const p of products){let best=null,score=0;for(const im of p.images.slice(1)){const v=await skin(im);if(v>score){score=v;best=im}}p.hover=score>=.15?best:p.images[1]||null;}
writeFileSync(ROOT+'dist/presets.js',`/* Data e-shopu Lucy Diamonds převzatá z https://bylucy.braveshop.cz/ (stav 1. 12. 2026).\n   Generuje tools/build-data.mjs ze složky raw/ – ručně neupravovat, raději upravit generátor. */\nwindow.SHOP=${JSON.stringify(SHOP)};\n`);
console.log(`produktů ${products.length}, stránek ${Object.keys(pages).length}, obrázků ${n} (z toho upscale ${up})`);
