const $=s=>document.querySelector(s);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(t,fn,label)=>{const b=el('button',t);b.onclick=fn;if(label)b.setAttribute('aria-label',label);return b};
const yes=v=>String(v).toUpperCase()==='TRUE';
const money=p=>isNaN(p)?p:'₹'+p;

// Slideshow
let s=0,timer;
function slide(n){s=(n+SLOGANS.length)%SLOGANS.length;$('#slogan').textContent=SLOGANS[s];
 $('#dots').replaceChildren(...SLOGANS.map((_,i)=>el('i',null,i===s?'on':'')))}
slide(0);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>slide(s+1),7000);
$('#prev').onclick=()=>{clearInterval(timer);slide(s-1)};
$('#next').onclick=()=>{clearInterval(timer);slide(s+1)};
$('#slogan').onclick=()=>clearInterval(timer);

document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>$('#'+b.dataset.open).showModal());
$('#review').onclick=()=>{const u=CONFIG.GOOGLE_REVIEW_URL;
 if(u.startsWith('https://'))open(u,'_blank','noopener');else $('#rmsg').textContent='Review link coming soon.'};

// Menu
let items=[],filter='';
function parseCSV(t){const rows=[];let r=[],c='',q=false;t=t.replace(/^\uFEFF/,'');
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
  else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}
  else if(ch==='\n'){r.push(c);rows.push(r);r=[];c=''}else if(ch!=='\r')c+=ch}
 if(c||r.length){r.push(c);rows.push(r)}
 const h=rows.shift();return rows.map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]])))}
async function load(){
 try{
  if(CONFIG.API_URL){const d=await(await fetch(CONFIG.API_URL)).json();if(!d.ok)throw 0;items=d.items}
  else items=parseCSV(await(await fetch('SanjhaGhar.csv')).text());
  items.sort((a,b)=>a.sort_order-b.sort_order);chips();render();
 }catch(e){$('#menu').replaceChildren(el('p','The menu could not load. Please check your connection or ask our staff.'),btn('Try again',load))}
}
function chips(){const cats=[...new Set(items.map(i=>i.category))];
 $('#cats').replaceChildren(...['All','Featured',...cats].map(c=>btn(c,()=>{filter=(c==='All'?'':c);render();$('#top').scrollIntoView()})))}
function render(){
 const q=$('#search').value.trim().toLowerCase().normalize('NFC');
 const list=items.filter(i=>(!filter||(filter==='Featured'?yes(i.featured):i.category===filter))&&(i.item_name+' '+i.punjabi_name).toLowerCase().normalize('NFC').includes(q));
 const out=[];let cat,grid;
 for(const i of list){
  if(i.category!==cat){cat=i.category;grid=el('div',null,'grid');out.push(el('h2',cat),grid)}
  const on=yes(i.available),card=el('article',null,on?'card':'card off'),info=el('div');
  info.append(el('b',i.item_name+(yes(i.featured)?' ★':'')),el('div',i.punjabi_name),el('strong',money(i.price)));
 if(!on)info.append(el('div','Currently unavailable'));
card.append(info);grid.append(card)}
 $('#menu').replaceChildren(...(out.length?out:[el('p',filter==='Featured'?'No featured items yet.':'No items found.')]))}
$('#search').oninput=()=>{filter='';render()};

// // Cart
// function change(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];drawCart()}
// function chosen(){return items.filter(i=>cart[i.item_id]&&yes(i.available)).map(i=>({...i,q:cart[i.item_id]}))}
// const sum=l=>l.reduce((a,i)=>a+(isNaN(i.price)?0:i.price*i.q),0);
// const note=l=>l.some(i=>isNaN(i.price))?' + MRP items':'';
// function drawCart(){
//  try{localStorage.setItem('sg-cart',JSON.stringify(cart))}catch(e){}
//  const l=chosen();$('#count').textContent=l.reduce((a,i)=>a+i.q,0);
//  $('#lines').replaceChildren(...l.map(i=>{const row=el('div',null,'line'),c=el('div',null,'row');
//   c.append(btn('−',()=>change(i.item_id,-1),'Decrease'),el('b',i.q),btn('+',()=>change(i.item_id,1),'Increase'),btn('✕',()=>change(i.item_id,-i.q),'Remove'));
//   row.append(el('span',`${i.item_name} (${money(i.price)}) = ${isNaN(i.price)?'MRP':money(i.price*i.q)}`),c);return row}));
//  if(!l.length)$('#lines').append(el('p','Your cart is empty.'));
//  $('#total').textContent=`Items: ${$('#count').textContent} · Total: ₹${sum(l)}${note(l)}`;$('#order').disabled=!l.length}
// $('#cartbtn').onclick=()=>{drawCart();$('#cart').showModal()};
// $('#order').onclick=()=>{const l=chosen();
//  const msg=['*SANJHA GHAR – Order*',...l.map(i=>`${i.q} × ${i.item_name} @ ${money(i.price)}`),`Total: ₹${sum(l)}${note(l)}`].join('\n');
//  open(`https://wa.me/${CONFIG.WHATSAPP}?text=${encodeURIComponent(msg)}`,'_blank','noopener')};
load();
