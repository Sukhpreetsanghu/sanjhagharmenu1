// Script Properties needed: ADMIN_PASSWORD (12+ characters)
const HEAD=['item_id','category','item_name','punjabi_name','price','available','featured','sort_order'];
const sheet=()=>SpreadsheetApp.getActive().getSheetByName('MENU');
const json=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function readItems(){const v=sheet().getDataRange().getValues(),h=v.shift();
  return v.filter(r=>r[0]).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));}
function doGet(){const c=CacheService.getScriptCache();let s=c.get('menu');
  if(!s){s=JSON.stringify({ok:true,items:readItems()});if(s.length<30000)c.put('menu',s,60);}
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);}
// Stops spreadsheet formula injection
const clean=v=>{const s=String(v==null?'':v).trim().slice(0,200);return /^[=+\-@]/.test(s)?"'"+s:s;};
function doPost(e){
  const lock=LockService.getScriptLock();
  try{
    lock.waitLock(10000);
    const b=JSON.parse(e.postData.contents),c=CacheService.getScriptCache();
    if(b.action==='login'){
      const fails=Number(c.get('fails')||0);
      if(fails>=5)return json({ok:false,error:'Too many attempts. Wait 15 minutes.'});
      const pw=PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
      if(!pw||b.password!==pw){c.put('fails',String(fails+1),900);return json({ok:false,error:'Wrong password'});}
      const token=Utilities.getUuid();c.put('t_'+token,'1',21600);c.remove('fails');
      return json({ok:true,token});
    }
    if(!b.token||!c.get('t_'+b.token))return json({ok:false,error:'Please log in again'});
    if(b.action==='list')return json({ok:true,items:readItems()});
    const sh=sheet(),ids=sh.getDataRange().getValues().map(r=>String(r[0]));
    const row=ids.indexOf(String(b.item_id||b.item&&b.item.item_id))+1;
    if(b.action==='delete'){if(row<2)throw new Error('Item not found');sh.deleteRow(row);}
    else if(b.action==='save'){
      const i=b.item;
      if(!clean(i.item_name)||!clean(i.category))throw new Error('Name and category are required');
      const price=String(i.price).trim().toUpperCase();
      if(price!=='MRP'&&!(Number(price)>0))throw new Error('Price must be a positive number or MRP');
      const rec={item_id:i.item_id||'SG-'+Utilities.getUuid().slice(0,8),category:clean(i.category),item_name:clean(i.item_name),
        punjabi_name:clean(i.punjabi_name),price:price==='MRP'?'MRP':Number(price),
        available:i.available===true,featured:i.featured===true,sort_order:Number(i.sort_order)||ids.length};
      const values=[HEAD.map(k=>rec[k])];
      if(i.item_id){if(row<2)throw new Error('Item not found');sh.getRange(row,1,1,HEAD.length).setValues(values);}
      else sh.appendRow(values[0]);
    } else throw new Error('Unknown action');
    c.remove('menu');return json({ok:true});
  }catch(err){return json({ok:false,error:err.message});}
  finally{lock.releaseLock();}
}
