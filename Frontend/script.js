// Change this to your deployed backend URL after deployment
const API_URL = 'https://fridge-to-recipe-y2ae.onrender.com/api';
let VOCAB = [];
let MATCHES = [];
const QUICK = ['aloo','pyaaz','tamatar','anda','paneer','chawal','atta','dahi','matar','gajar','lehsun','hari mirch','bread','doodh','besan','suji'];
const ALIAS = {onion:'pyaaz',pyaz:'pyaaz',tomato:'tamatar',tamatar:'tamatar',potato:'aloo',rice:'chawal',egg:'anda',eggs:'anda',milk:'doodh',curd:'dahi',yogurt:'dahi',garlic:'lehsun',ginger:'adrak',peas:'matar',carrot:'gajar',cucumber:'kheera',spinach:'palak',lemon:'nimbu',sugar:'cheeni',flour:'atta','wheat flour':'atta',semolina:'suji',rava:'suji',cumin:'jeera','green chilli':'hari mirch','green chili':'hari mirch',okra:'bhindi','bottle gourd':'lauki',peanuts:'moongfali',poha:'poha',beans:'rajma','chickpeas':'chana',lentils:'toor dal',noodles:'noodles'};

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k,d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};
const have = new Set(store.get('f2r_have', []));
let shop = store.get('f2r_shop', []);
const norm = s => { s = s.toLowerCase().trim().replace(/\s+/g,' '); return ALIAS[s] || s; };
const save = () => { store.set('f2r_have', [...have]); store.set('f2r_shop', shop); refresh(); };

let tt;
function toast(m){ const t=$('#toast'); t.textContent=m; t.hidden=false; clearTimeout(tt); tt=setTimeout(()=>t.hidden=true,1800); }

// Matching happens on the backend: POST /api/recipes/match
async function refresh(){
  if (!have.size){ MATCHES = []; render(); return; }
  try{
    const res = await fetch(API_URL + '/recipes/match', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ingredients:[...have]})
    });
    if (!res.ok) throw new Error('Server error');
    const data = await res.json();
    MATCHES = data.map(m => ({r:{...m, id:m._id, ing:m.ingredients}, got:m.have, miss:m.missing, pct:m.matchPercent}));
  }catch(e){ MATCHES = []; toast('Cannot reach the server. Is the backend running?'); }
  render();
}

function results(){
  const maxT = Number($('#time').value), veg = $('#veg').checked;
  let list = MATCHES.filter(s => (!veg || s.r.veg) && (!maxT || s.r.time <= maxT));
  if ($('#sort').value === 'time') list.sort((a,b) => a.r.time - b.r.time || b.pct - a.pct);
  return list;
}

function renderFridge(){
  $('#mine').innerHTML = have.size
    ? [...have].map(i => `<span class="chip mine">${esc(i)} <button class="x" data-rm="${esc(i)}" aria-label="Remove ${esc(i)}" style="color:#fff">×</button></span>`).join('')
    : '<span class="none">Your fridge is empty. Add something below.</span>';
  $('#quick').innerHTML = QUICK.map(i => `<button class="chip ${have.has(i)?'have':''}" data-q="${esc(i)}" aria-pressed="${have.has(i)}">${esc(i)}</button>`).join('');
}

function render(){
  renderFridge();
  $('#listCount').textContent = shop.length;
  const list = results();
  if (!have.size){
    $('#count').textContent = '';
    $('#grid').innerHTML = '<div class="empty">Add ingredients to see what you can cook.</div>';
    return;
  }
  const ready = list.filter(s => s.pct === 100).length;
  $('#count').textContent = `${list.length} recipes found, ${ready} ready to cook now`;
  $('#grid').innerHTML = list.length ? list.map(s => `
    <div class="card" role="button" tabindex="0" data-id="${s.r.id}" aria-label="Open ${esc(s.r.name)}">
      <div class="top"><div class="em">${s.r.emoji}</div>
        <div><h3>${esc(s.r.name)}</h3><div class="meta">${s.r.time} min, ${s.r.veg ? 'vegetarian' : 'non-vegetarian'}</div></div></div>
      <div class="pct"><span>${s.pct}% match</span><span class="badge">${s.miss.length ? 'Missing ' + s.miss.length : 'Ready to cook'}</span></div>
      <div class="meter"><i class="${s.pct>=70?'':s.pct>=40?'mid':'low'}" style="width:${s.pct}%"></i></div>
      <div class="meta">${s.miss.length ? 'Buy: ' + esc(s.miss.join(', ')) : 'You have everything.'}</div>
    </div>`).join('')
    : '<div class="empty">No recipes fit these filters. Try a longer time limit or add more ingredients.</div>';
}

function addIngredients(text){
  const parts = text.split(',').map(norm).filter(Boolean);
  let unknown = [];
  parts.forEach(p => { have.add(p); if (!VOCAB.includes(p)) unknown.push(p); });
  save(); render();
  if (unknown.length) toast(`Added. No recipe uses: ${unknown.join(', ')}`);
}

function openRecipe(id){
  const s = MATCHES.find(m => String(m.r.id) === String(id));
  if (!s) return;
  const r = s.r;
  $('#rBody').innerHTML = `
    <div style="font-size:2.6rem">${r.emoji}</div>
    <h2>${esc(r.name)}</h2>
    <div class="meta">${r.time} min, ${r.veg ? 'vegetarian' : 'non-vegetarian'}, ${s.pct}% match</div>
    <h4>You have</h4>
    <div class="chips">${s.got.map(i => `<span class="chip ok">${esc(i)}</span>`).join('') || '<span class="none">Nothing yet</span>'}</div>
    <h4>You need to buy</h4>
    <div class="chips">${s.miss.map(i => `<span class="chip miss">${esc(i)}</span>`).join('') || '<span class="none">Nothing. You can cook this now.</span>'}</div>
    <h4>Method</h4>
    <ol>${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="actions">
      ${s.miss.length ? '<button class="btn" id="toList">Add missing to shopping list</button>' : ''}
      <button class="btn alt" id="rClose">Close</button>
    </div>`;
  $('#rDlg').showModal();
  $('#rClose').onclick = () => $('#rDlg').close();
  const b = $('#toList');
  if (b) b.onclick = () => {
    s.miss.forEach(i => { if (!shop.includes(i)) shop.push(i); });
    save(); render(); $('#rDlg').close(); toast('Added to shopping list');
  };
}

function openList(){
  $('#lBody').innerHTML = `
    <h2>Shopping list</h2>
    ${shop.length ? `<ul class="shop">${shop.map(i => `<li><span>${esc(i)}</span><span><button class="btn alt" style="padding:4px 10px" data-got="${esc(i)}">Got it</button></span></li>`).join('')}</ul>`
      : '<p class="none" style="margin-top:10px">Nothing to buy. Open a recipe and add its missing items.</p>'}
    <div class="actions">
      ${shop.length ? '<button class="btn" id="copyL">Copy list</button><button class="btn alt" id="clearL">Clear list</button>' : ''}
      <button class="btn alt" id="lClose">Close</button>
    </div>`;
  if (!$('#lDlg').open) $('#lDlg').showModal();
  $('#lClose').onclick = () => $('#lDlg').close();
  const c = $('#copyL'), x = $('#clearL');
  if (c) c.onclick = async () => { try{ await navigator.clipboard.writeText(shop.join('\n')); toast('List copied'); }catch(e){ toast('Could not copy. Select the text instead.'); } };
  if (x) x.onclick = () => { shop = []; save(); render(); openList(); };
}

// Events
$('#addBtn').onclick = () => { const v = $('#ing').value; if (v.trim()){ addIngredients(v); $('#ing').value = ''; } $('#ing').focus(); };
$('#ing').addEventListener('keydown', e => { if (e.key === 'Enter') $('#addBtn').click(); });
$('#clearBtn').onclick = () => { have.clear(); save(); render(); };
$('#mine').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b){ have.delete(b.dataset.rm); save(); render(); } });
$('#quick').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = b.dataset.q; have.has(i) ? have.delete(i) : have.add(i); save(); render(); });
$('#grid').addEventListener('click', e => { const c = e.target.closest('[data-id]'); if (c) openRecipe(c.dataset.id); });
$('#grid').addEventListener('keydown', e => { if ((e.key==='Enter'||e.key===' ') && e.target.matches('.card')){ e.preventDefault(); openRecipe(e.target.dataset.id); } });
['#sort','#time','#veg'].forEach(s => $(s).addEventListener('change', render));
$('#listBtn').onclick = openList;
$('#lBody').addEventListener('click', e => { const b = e.target.closest('[data-got]'); if (b){ shop = shop.filter(i => i !== b.dataset.got); save(); render(); openList(); } });
[$('#rDlg'), $('#lDlg')].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

fetch(API_URL + '/recipes/ingredients').then(r => r.json()).then(v => {
  VOCAB = v;
  $('#vocab').innerHTML = VOCAB.map(x => `<option value="${esc(x)}">`).join('');
}).catch(() => {});
refresh();