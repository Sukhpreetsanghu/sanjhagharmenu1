const $=s=>document.querySelector(s);
const TEXT=['item_name','punjabi_name','category','price','sort_order'],BOOL=['available','featured'];
let token='',items=[],current='';
async function api(body){
 if(!CONFIG.API_URL)throw new Error('Set API_URL in js/config.js first');
 const d=await(await fetch(CONFIG.API_URL,{method:'POST',body:JSON.stringify({...body,token})})).json();
 if(!d.ok)throw new Error(d.error);return d}
async function run(fn,out='#msg'){$(out).textContent='Working…';try{await fn();$(out).textContent=''}catch(e){$(out).textContent=e.message}}
async function refresh(){items=(await api({action:'list'})).items.sort((a,b)=>a.sort_order-b.sort_order);draw()}
function draw(){const q=$('#find').value.toLowerCase();
 $('#list').replaceChildren(...items.filter(i=>(i.item_name+i.category).toLowerCase().includes(q)).map(i=>{
  const b=document.createElement('button');b.textContent='Edit';b.onclick=()=>edit(i);
  const d=document.createElement('div'),t=document.createElement('span');d.className='line';
  t.textContent=`${i.item_name} · ${i.category} · ${i.price}${String(i.available).toUpperCase()==='TRUE'?'':' · unavailable'}`;d.append(t,b);return d}));
 $('#cl').replaceChildren(...[...new Set(items.map(i=>i.category))].map(c=>new Option(c,c)))}
function edit(i){current=i.item_id||'';TEXT.forEach(k=>$('#'+k).value=i[k]??'');
 BOOL.forEach(k=>$('#'+k).checked=String(i[k]).toUpperCase()==='TRUE');$('#err').textContent='';$('#del').hidden=!current;$('#edit').showModal()}
$('#go').onclick=()=>run(async()=>{token=(await api({action:'login',password:$('#pw').value})).token;$('#pw').value='';$('#login').hidden=true;$('#panel').hidden=false;await refresh()});
$('#new').onclick=()=>edit({available:true});
$('#find').oninput=draw;
$('#save').onclick=()=>run(async()=>{const item={item_id:current};TEXT.forEach(k=>item[k]=$('#'+k).value);BOOL.forEach(k=>item[k]=$('#'+k).checked);
 await api({action:'save',item});$('#edit').close();await refresh()},'#err');
let armed=false;
$('#del').onclick=()=>{if(!armed){armed=true;$('#del').textContent='Tap again to delete';setTimeout(()=>{armed=false;$('#del').textContent='Delete'},4000);return}
 run(async()=>{await api({action:'delete',item_id:current});$('#edit').close();await refresh()},'#err')};
