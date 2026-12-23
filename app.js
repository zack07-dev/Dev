const MENU=[
['ic','🍨',250,'آيس كريم فانيليا','Glace vanille','Vanilla ice cream'],
['ge','🍧',350,'جيلاتو فستق','Gelato pistache','Pistachio gelato'],
['ms','🥤',400,'ميلك شيك فراولة','Milkshake fraise','Strawberry milkshake'],
['wf','🧇',450,'وافل بالشوكولاتة','Gaufre chocolat','Chocolate waffle'],
['cr','🥞',400,'كريب نوتيلا','Crêpe Nutella','Nutella crepe'],
['ds','🍰',500,'تشيزكيك','Cheesecake','Cheesecake'],
['dr','🍋',200,'عصير ليمون','Citronnade','Lemonade']];
const T={ar:{table:'اختر الطاولة',name:'الاسم (اختياري)',send:'تأكيد الطلب (الدفع نقدا)',total:'المجموع',done:'تم إرسال طلبك رقم',busy:'الطاولة محجوزة، اختر أخرى',empty:'أضف منتجا واختر طاولة',err:'تعذر الاتصال، حاول مجددا',new:'جديد',accepted:'مقبول',preparing:'قيد التحضير',ready:'جاهز',delivered:'تم التسليم',cancelled:'ملغى',login:'دخول المدير',enter:'دخول',print:'طباعة',none:'لا توجد طلبات بعد',rev:'مبيعات اليوم',demo:'وضع تجريبي: يعمل على هذا الجهاز فقط',mute:'الصوت'},
fr:{table:'Choisissez une table',name:'Nom (facultatif)',send:'Commander (espèces)',total:'Total',done:'Commande envoyée n°',busy:'Table occupée, choisissez-en une autre',empty:'Ajoutez un produit et choisissez une table',err:'Connexion impossible, réessayez',new:'Nouvelle',accepted:'Acceptée',preparing:'En préparation',ready:'Prête',delivered:'Livrée',cancelled:'Annulée',login:'Accès gérant',enter:'Entrer',print:'Imprimer',none:'Aucune commande',rev:'Ventes du jour',demo:'Mode démo : cet appareil uniquement',mute:'Son'},
en:{table:'Choose a table',name:'Name (optional)',send:'Place order (cash)',total:'Total',done:'Order sent, number',busy:'Table taken, choose another',empty:'Add an item and choose a table',err:'Connection failed, try again',new:'New',accepted:'Accepted',preparing:'Preparing',ready:'Ready',delivered:'Delivered',cancelled:'Cancelled',login:'Manager login',enter:'Sign in',print:'Print',none:'No orders yet',rev:"Today's sales",demo:'Demo mode: this device only',mute:'Sound'}};
let lang=localStorage.lang||'ar';
const $=s=>document.querySelector(s), t=k=>T[lang][k];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pname=id=>MENU.find(m=>m[0]===id)[{ar:3,fr:4,en:5}[lang]];
const ACTIVE=['new','accepted','preparing','ready'];
const sb=CONFIG.url&&CONFIG.key?supabase.createClient(CONFIG.url,CONFIG.key):null;
const local=()=>JSON.parse(localStorage.orders||'[]');
const ok=r=>{if(r.error)throw r.error;return r.data};
const api={
 async busy(){return sb?ok(await sb.rpc('busy_tables')):local().filter(o=>ACTIVE.includes(o.status)).map(o=>o.table_no)},
 async place(table_no,name,items){
  if(sb)return ok(await sb.rpc('place_order',{p_table:table_no,p_name:name,p_items:items}));
  const a=local();if((await api.busy()).includes(table_no))throw{code:'23505'};
  const id=a.length+1;items=items.map(i=>({...i,price:MENU.find(m=>m[0]===i.id)[2]}));
  a.push({id,table_no,name,items,total:items.reduce((s,i)=>s+i.price*i.q,0),status:'new',created_at:new Date().toISOString()});
  localStorage.orders=JSON.stringify(a);return id},
 async list(){return sb?ok(await sb.from('orders').select('*').order('id',{ascending:false}).limit(200)):local().reverse()},
 async set(id,status){
  if(sb){ok(await sb.from('orders').update({status}).eq('id',id));return}
  const a=local();a.find(o=>o.id===id).status=status;localStorage.orders=JSON.stringify(a)}
};
function setLang(l){lang=localStorage.lang=l;applyLang();render()}
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
 $('#demo').hidden=!!sb}
function toast(m){const e=$('#toast');e.textContent=m;e.className='show';setTimeout(()=>e.className='',2500)}
