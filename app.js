'use strict';
const $=id=>document.getElementById(id);const fresh=()=>({week:0,weeks:defaultWeeks.map(w=>[...w]),checked:[[],[],[],[]],done:[[],[],[],[]],extras:[[],[],[],[]],basics:false,hide:false});let state=fresh();try{const saved=JSON.parse(localStorage.getItem('family-table-v1'));if(saved&&Array.isArray(saved.weeks)&&saved.weeks.length===4)state={...state,...saved};}catch{}let view='planner';const storeNames=['Costco','Save-On-Foods','Whole Foods','Other'];const save=()=>{try{localStorage.setItem('family-table-v1',JSON.stringify(state));}catch{}};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const qty=(n,u)=>{if(u==='g'&&n>=1000)return `${+(n/1000).toFixed(2)} kg`;if(u==='mL'&&n>=1000)return `${+(n/1000).toFixed(2)} L`;return `${+n.toFixed(2)} ${u==='each'?'':u}`.trim()};function grocery(){const all={};for(const id of state.weeks[state.week])for(const [k,v] of Object.entries(meals[id][2]))all[k]=(all[k]||0)+v;if(state.basics)for(const[k,v]of Object.entries(basics))all[k]=(all[k]||0)+v;return [...Object.entries(all).map(([id,n])=>({id,name:inventory[id][0],quantity:qty(n,inventory[id][1]),store:inventory[id][2]})),...state.extras[state.week].map(e=>({...e,quantity:'',store:'Other'}))];}
function render(){save();$('tabs').innerHTML=defaultWeeks.map((_,i)=>`<button data-week="${i}" class="${i===state.week?'active':''}" aria-pressed="${i===state.week}">Week ${i+1}</button>`).join('');$('mealprogress').textContent=`${state.done[state.week].length}/7 cooked`;$('days').innerHTML=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=>{let selected=state.weeks[state.week][i];return `<div class="day ${state.done[state.week].includes(i)?'done':''}"><span class="label">${d}</span><div><select data-day="${i}" aria-label="${d} dinner">${meals.map((m,j)=>`<option value="${j}" ${j===selected?'selected':''}>${esc(m[0])}</option>`).join('')}</select><small>${esc(meals[selected][1])}</small></div><input type="checkbox" data-done="${i}" aria-label="Mark ${d} cooked" ${state.done[state.week].includes(i)?'checked':''}></div>`}).join('');$('basics').checked=state.basics;$('hide').checked=state.hide;renderShop();}
function renderShop(){save();const items=grocery(),checks=state.checked[state.week],done=items.filter(x=>checks.includes(x.id)).length;$('shopcount').textContent=`${done}/${items.length} checked`;$('bar').style.width=`${items.length?done/items.length*100:0}%`;$('shopping').innerHTML=storeNames.map(store=>{const group=items.filter(x=>x.store===store&&(!state.hide||!checks.includes(x.id))).sort((a,b)=>a.name.localeCompare(b.name));return group.length?`<div class="shopgroup"><h3>${esc(store)}</h3>${group.map(x=>`<label class="shopitem ${checks.includes(x.id)?'checked':''}"><input type="checkbox" data-item="${esc(x.id)}" ${checks.includes(x.id)?'checked':''}><span>${esc(x.name)}</span><small class="qty">${esc(x.quantity)}</small>${store==='Other'?`<button type="button" data-remove="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">×</button>`:''}</label>`).join('')}</div>`:''}).join('')||'<p class="muted">Everything is checked or no groceries are needed.</p>';}
function toast(t){$('toast').textContent=t;$('toast').classList.remove('hidden');setTimeout(()=>$('toast').classList.add('hidden'),2300)}function toggle(arr,val,on){return on?[...new Set([...arr,val])]:arr.filter(x=>x!==val)}
$('tabs').addEventListener('click',e=>{if(e.target.dataset.week!==undefined){state.week=+e.target.dataset.week;render()}});$('days').addEventListener('change',e=>{let d=e.target.dataset;if(d.day!==undefined){const before=new Map(grocery().map(x=>[x.id,x.quantity]));state.weeks[state.week][+d.day]=+e.target.value;state.done[state.week]=toggle(state.done[state.week],+d.day,false);const after=new Map(grocery().map(x=>[x.id,x.quantity]));state.checked[state.week]=state.checked[state.week].filter(k=>before.get(k)===after.get(k));render()}else if(d.done!==undefined){state.done[state.week]=toggle(state.done[state.week],+d.done,e.target.checked);render()}});$('shopping').addEventListener('change',e=>{if(e.target.dataset.item!==undefined){state.checked[state.week]=toggle(state.checked[state.week],e.target.dataset.item,e.target.checked);renderShop()}});$('shopping').addEventListener('click',e=>{if(e.target.dataset.remove){e.preventDefault();state.extras[state.week]=state.extras[state.week].filter(x=>x.id!==e.target.dataset.remove);renderShop()}});$('basics').onchange=e=>{const before=new Map(grocery().map(x=>[x.id,x.quantity]));state.basics=e.target.checked;const after=new Map(grocery().map(x=>[x.id,x.quantity]));state.checked[state.week]=state.checked[state.week].filter(k=>before.get(k)===after.get(k));for(let i=0;i<4;i++)if(i!==state.week)state.checked[i]=state.checked[i].filter(k=>!(k in basics));renderShop()};$('hide').onchange=e=>{state.hide=e.target.checked;renderShop()};$('add').onsubmit=e=>{e.preventDefault();const name=$('extra').value.trim();if(!name)return;state.extras[state.week].push({id:'extra-'+Date.now(),name});$('extra').value='';renderShop()};$('clear').onclick=()=>{state.checked[state.week]=[];renderShop()};$('resetWeek').onclick=()=>{if(confirm('Restore this week’s default meals and clear its meal and grocery checkmarks? Extra grocery items will remain.')){state.weeks[state.week]=[...defaultWeeks[state.week]];state.done[state.week]=[];state.checked[state.week]=[];render()}};$('nextWeek').onclick=()=>{state.week=(state.week+1)%4;render()};$('print').onclick=()=>window.print();$('copy').onclick=async()=>{const items=grocery().filter(x=>!state.checked[state.week].includes(x.id));const content=`Week ${state.week+1} shopping list\n`+storeNames.map(s=>{const g=items.filter(x=>x.store===s);return g.length?`\n${s}\n`+g.map(x=>`- ${x.name}${x.quantity?' — '+x.quantity:''}`).join('\n'):''}).join('\n');try{await navigator.clipboard.writeText(content);toast('Shopping list copied')}catch{const el=document.createElement('textarea');el.value=content;document.body.append(el);el.select();try{document.execCommand('copy');toast('Shopping list copied')}catch{toast('Unable to copy; use Print instead')}el.remove()}};function library(){let q=$('search').value.toLowerCase();$('cards').innerHTML=meals.filter(m=>[m[0],m[1],...Object.keys(m[2]).map(k=>inventory[k][0])].join(' ').toLowerCase().includes(q)).map(m=>`<article class="mealcard"><div class="eyebrow">${esc(m[1])}</div><h3>${esc(m[0])}</h3><p>${Object.keys(m[2]).map(k=>esc(inventory[k][0])).join(' · ')||'Use available leftovers'}</p></article>`).join('')||'<p>No matching meals.</p>'}function switchView(v){view=v;$('planner').classList.toggle('hidden',v!=='planner');$('library').classList.toggle('hidden',v!=='library');$('planNav').classList.toggle('active',v==='planner');$('libNav').classList.toggle('active',v==='library');$('heading').textContent=v==='planner'?"What's for dinner?":'Our dinner repertoire';if(v==='library')library()};$('planNav').onclick=()=>switchView('planner');$('libNav').onclick=()=>switchView('library');$('search').oninput=library;
/* Store-focused grocery view and searchable meal picker. */
let selectedStore='All',shopQuery='',pickerDay=-1;
const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const shortStores={'All':'All','Costco':'Costco','Save-On-Foods':'Save-On','Whole Foods':'Whole Foods','Other':'Other'};
function selectedItems(items=grocery()){return items.filter(x=>selectedStore==='All'||x.store===selectedStore)}
const originalRender=render;
render=function(){
  originalRender();
  $('days').querySelectorAll('select[data-day]').forEach(select=>{
    const i=+select.dataset.day,m=meals[state.weeks[state.week][i]];
    const button=document.createElement('button');button.type='button';button.className='mealchoice';button.dataset.pick=i;
    button.setAttribute('aria-label',dayNames[i]+': '+m[0]+'. Change dinner');
    button.innerHTML='<span><strong>'+esc(m[0])+'</strong><span class="mealmeta">'+esc(m[1])+'</span></span><span class="chev" aria-hidden="true">⌄</span>';
    select.before(button);
    const checkbox=select.closest('.day').querySelector('[data-done]');
    const label=document.createElement('label');label.className='donecheck';checkbox.before(label);label.append(checkbox);
  });
};
renderShop=function(){
  save();
  const focused=document.activeElement?.dataset?.item;
  const items=grocery(),checks=state.checked[state.week],done=items.filter(x=>checks.includes(x.id)).length;
  $('shopcount').textContent=done+'/'+items.length+' checked';
  $('bar').style.width=(items.length?done/items.length*100:0)+'%';
  const stores=['All',...storeNames.filter(s=>s!=='Other'||items.some(x=>x.store===s))];
  if(!stores.includes(selectedStore))selectedStore='All';
  $('storeTabs').style.gridTemplateColumns='repeat('+stores.length+', minmax(0, 1fr))';
  $('storeTabs').innerHTML=stores.map(s=>{
    const g=items.filter(x=>s==='All'||x.store===s),left=g.filter(x=>!checks.includes(x.id)).length;
    return '<button type="button" data-store="'+esc(s)+'" class="'+(s===selectedStore?'active':'')+'" aria-pressed="'+(s===selectedStore)+'">'+esc(shortStores[s])+'<span>'+left+' left</span></button>';
  }).join('');
  const selected=selectedItems(items),left=selected.filter(x=>!checks.includes(x.id)).length;
  $('shopSummary').textContent='Week '+(state.week+1)+' · '+(selectedStore==='All'?'All stores':selectedStore)+' · '+left+' items remaining';
  $('copy').textContent=selectedStore==='All'?'Copy all remaining':'Copy '+shortStores[selectedStore]+' list';
  const shown=selected.filter(x=>(!state.hide||!checks.includes(x.id))&&x.name.toLowerCase().includes(shopQuery));
  $('shopping').innerHTML=storeNames.map(s=>{
    const group=shown.filter(x=>x.store===s).sort((a,b)=>Number(checks.includes(a.id))-Number(checks.includes(b.id))||a.name.localeCompare(b.name));
    if(!group.length)return '';
    return '<div class="shopgroup"><h3>'+esc(s)+'<small>'+group.length+' shown</small></h3>'+group.map(x=>{
      const checked=checks.includes(x.id);
      return '<label class="shopitem '+(checked?'checked':'')+'"><input type="checkbox" data-item="'+esc(x.id)+'" '+(checked?'checked':'')+'><span>'+esc(x.name)+'</span><small class="qty">'+esc(x.quantity)+'</small>'+(s==='Other'?'<button type="button" data-remove="'+esc(x.id)+'" aria-label="Remove '+esc(x.name)+'">×</button>':'')+'</label>';
    }).join('')+'</div>';
  }).join('')||'<div class="empty">'+(shopQuery?'No matching items.':left===0?'All done for this store!':'No groceries to show.')+'</div>';
  if(focused){const input=[...$('shopping').querySelectorAll('[data-item]')].find(el=>el.dataset.item===focused);if(input)input.focus({preventScroll:true});}
};
$('storeTabs').onclick=e=>{const b=e.target.closest('[data-store]');if(b){selectedStore=b.dataset.store;renderShop();const next=[...$('storeTabs').querySelectorAll('button')].find(el=>el.dataset.store===selectedStore);next?.focus({preventScroll:true})}};
$('shopSearch').oninput=e=>{shopQuery=e.target.value.trim().toLowerCase();renderShop()};
$('clear').onclick=()=>{if(confirm('Clear all grocery checkmarks for this week?')){state.checked[state.week]=[];renderShop()}};
$('copy').onclick=async()=>{
  const remaining=selectedItems().filter(x=>!state.checked[state.week].includes(x.id));
  const content='Week '+(state.week+1)+' shopping list\n'+storeNames.map(s=>{const g=remaining.filter(x=>x.store===s);return g.length?'\n'+s+'\n'+g.map(x=>'- '+x.name+(x.quantity?' — '+x.quantity:'')).join('\n'):''}).join('\n');
  try{await navigator.clipboard.writeText(content);toast('Shopping list copied')}catch{const el=document.createElement('textarea');el.value=content;document.body.append(el);el.select();try{if(!document.execCommand('copy'))throw Error();toast('Shopping list copied')}catch{toast('Unable to copy; use Print instead')}el.remove()}
};
$('print').onclick=()=>{const prev=shopQuery;shopQuery='';$('shopSearch').value='';renderShop();window.print();shopQuery=prev;$('shopSearch').value=prev;renderShop()};
function pickerList(){
  const q=$('pickerSearch').value.trim().toLowerCase(),current=state.weeks[state.week][pickerDay];
  const categories=[...new Set(meals.map(m=>m[1]))].sort();
  $('pickerResults').innerHTML=categories.map(c=>{
    const options=meals.map((m,i)=>({m,i})).filter(({m})=>m[1]===c&&[m[0],m[1],...Object.keys(m[2]).map(k=>inventory[k][0])].join(' ').toLowerCase().includes(q));
    if(!options.length)return '';
    return '<div class="pickgroup">'+esc(c)+'</div>'+options.map(({m,i})=>'<button type="button" class="pickmeal '+(i===current?'current':'')+'" data-meal="'+i+'"><span>'+esc(m[0])+'<small>'+esc(Object.keys(m[2]).slice(0,4).map(k=>inventory[k][0]).join(' · ')||'Use what you have')+'</small></span><span class="pickmark">'+(i===current?'Selected ✓':'Choose →')+'</span></button>').join('');
  }).join('')||'<div class="empty">No matching dinners.</div>';
}
$('days').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;pickerDay=+b.dataset.pick;$('pickerTitle').textContent=dayNames[pickerDay]+' dinner';$('pickerSearch').value='';pickerList();$('mealPicker').showModal();$('pickerSearch').focus()});
$('pickerSearch').oninput=pickerList;
$('closePicker').onclick=()=>$('mealPicker').close();
$('mealPicker').addEventListener('click',e=>{if(e.target===$('mealPicker'))$('mealPicker').close()});
$('pickerResults').onclick=e=>{const b=e.target.closest('[data-meal]');if(!b)return;const select=$('days').querySelector('select[data-day="'+pickerDay+'"]');$('mealPicker').close();if(select&&select.value!==b.dataset.meal){select.value=b.dataset.meal;select.dispatchEvent(new Event('change',{bubbles:true}))}const btn=$('days').querySelector('[data-pick="'+pickerDay+'"]');btn?.focus({preventScroll:true})};
$('mealPicker').addEventListener('close',()=>{$('days').querySelector('[data-pick="'+pickerDay+'"]')?.focus({preventScroll:true})});

/* The mobile planner defaults to a compact full-week view. */
let mobileView='week';
const mobileMQ=window.matchMedia('(max-width: 760px)');
const baseSwitch=switchView;
function syncMobileNav(){
  $('planner').dataset.mobileView=mobileView;
  const isShop=view==='planner'&&mobileView==='shop'&&mobileMQ.matches;
  $('planNav').classList.toggle('active',view==='planner'&&!isShop);
  $('shopNav').classList.toggle('active',isShop);
  $('libNav').classList.toggle('active',view==='library');
  for(const id of ['planNav','shopNav','libNav'])$(''+id).setAttribute('aria-pressed',$(id).classList.contains('active')?'true':'false');
}
function openSection(target){
  mobileView=target==='shop'?'shop':'week';
  baseSwitch(target==='library'?'library':'planner');
  syncMobileNav();
  window.scrollTo({top:0,behavior:'instant'});
}
$('planNav').onclick=()=>openSection('week');
$('shopNav').onclick=()=>openSection('shop');
$('shopShortcut').onclick=()=>openSection('shop');
$('libNav').onclick=()=>openSection('library');
mobileMQ.addEventListener?.('change',syncMobileNav);
const priorShopRender=renderShop;
renderShop=function(){
  priorShopRender();
  const checks=state.checked[state.week],left=grocery().filter(x=>!checks.includes(x.id)).length;
  $('navCount').textContent=String(left);
  $('shopShortcutCount').textContent=left+' left →';
};
$('copyWeek').onclick=async()=>{
  const content='Week '+(state.week+1)+' · Dinner plan\n'+state.weeks[state.week].map((id,i)=>dayNames[i]+': '+meals[id][0]).join('\n');
  try{await navigator.clipboard.writeText(content);toast('Week copied')}catch{const el=document.createElement('textarea');el.value=content;document.body.append(el);el.select();try{if(!document.execCommand('copy'))throw Error();toast('Week copied')}catch{toast('Unable to copy the week')}el.remove()}
};
render();syncMobileNav();

/* Export the full selected store scope, regardless of the search field. */
function shoppingDownloadText(items,checked,week,scope,hideChecked){
  const rows=items.filter(x=>!hideChecked||!checked.includes(x.id));
  const heading='Family Table — Week '+(week+1)+' shopping list'+(scope==='All'?'':' — '+scope);
  const sections=storeNames.map(store=>{
    const group=rows.filter(x=>x.store===store).sort((a,b)=>Number(checked.includes(a.id))-Number(checked.includes(b.id))||a.name.localeCompare(b.name));
    if(!group.length)return '';
    return store+'\n'+group.map(x=>(checked.includes(x.id)?'[x] ':'[ ] ')+x.name.replace(/[\r\n]+/g,' ')+(x.quantity?' — '+x.quantity:'')).join('\n');
  }).filter(Boolean);
  return [heading,rows.length+' items · estimated quantities for six people',...sections.length?sections:['No items to download in this selection.']].join('\n\n')+'\n';
}
$('downloadList').onclick=()=>{
  const content=shoppingDownloadText(selectedItems(),state.checked[state.week],state.week,selectedStore,state.hide);
  const scope=selectedStore==='All'?'all-stores':selectedStore.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='family-table-week-'+(state.week+1)+'-'+scope+'.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  toast('Shopping list exported');
};
