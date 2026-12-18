// 北大美食探索指南 v2：搜尋、分類、評分/車程篩選、隨機抽籤、詳情彈窗、Leaflet 互動地圖
const DATA = window.restaurants || [];
let cat = '全部';
const $ = id => document.getElementById(id);
const cats = ['全部', ...new Set(DATA.map(d => d.category))];
$('cats').innerHTML = cats.map(c =>
  `<button class="chip${c === '全部' ? ' on' : ''}" data-c="${c}">${c}</button>`).join('');
document.querySelectorAll('.chip').forEach(b => b.onclick = () => {
  cat = b.dataset.c;
  document.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
  render();
});
function filtered() {
  const q = $('q').value.trim(), r = +$('rating').value, t = +$('time').value;
  return DATA.filter(d =>
    (cat === '全部' || d.category === cat) &&
    (!q || d.name.includes(q) || d.category.includes(q) || (d.address || '').includes(q)) &&
    (r === 0 || (d.rating && d.rating >= r)) &&
    (d.est_scooter_min == null || d.est_scooter_min <= t));
}
// 互動地圖：Leaflet + OpenStreetMap（免 API 金鑰，依 AGENTS.md 第 8 節規劃）
const CAMPUS = [24.94514, 121.37317];
const map = L.map('map', { scrollWheelZoom: true }).setView(CAMPUS, 15);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);
L.marker(CAMPUS, {
  icon: L.divIcon({ className: '', html: '<div class="campus-pin">🏫</div>',
    iconSize: [42, 42], iconAnchor: [21, 21] })
}).addTo(map).bindPopup('<strong>國立臺北大學三峽校區</strong>');
const pinLayer = L.layerGroup().addTo(map);
const pinIcon = d => L.divIcon({
  className: '',
  html: `<div class="food-pin${d.rating ? '' : ' basic'}"><span>🍽️</span></div>`,
  iconSize: [34, 34], iconAnchor: [17, 32], popupAnchor: [0, -30]
});
function drawMap(list) {
  pinLayer.clearLayers();
  const pts = list.filter(d => d.lat && d.lng);
  pts.forEach(d => {
    const marker = L.marker([d.lat, d.lng], { icon: pinIcon(d), title: d.name });
    marker.bindPopup(`
      <strong>${d.name}</strong><br>
      ${d.category}｜${d.rating ? '⭐ ' + d.rating : '評分待補'}｜🛵 約 ${d.est_scooter_min ?? '—'} 分鐘<br>
      ${d.address || ''}<br>
      <button data-detail="${d.id}">查看詳情</button>`);
    marker.on('popupopen', e => {
      const btn = e.popup.getElement().querySelector('[data-detail]');
      if (btn) btn.onclick = () => openModal(d.id);
    });
    marker.addTo(pinLayer);
  });
  if (pts.length) {
    const bounds = L.latLngBounds(pts.map(d => [d.lat, d.lng]).concat([CAMPUS]));
    map.fitBounds(bounds.pad(0.12));
  }
}
document.getElementById('locateCampus').onclick = () => map.flyTo(CAMPUS, 15);
function render() {
  const list = filtered();
  $('count').textContent = `目前共找到 ${list.length} 家推薦美食（點擊卡片看詳情）`;
  $('empty').hidden = list.length > 0;
  drawMap(list);
  $('grid').innerHTML = list.map(d => `
    <button class="card" data-id="${d.id}">
      <span class="badge">${d.category}</span>
      <span class="badge">${d.rating ? '⭐ ' + d.rating : '評分待補'}</span>
      <span class="badge">🛵 約 ${d.est_scooter_min ?? '—'} 分鐘</span>
      <h3>${d.name}</h3><p>${d.description}</p>
      <p class="addr">📍 ${d.address || '地址整理中'}</p><strong>查看詳情 ➔</strong>
    </button>`).join('');
  document.querySelectorAll('.card').forEach(c => c.onclick = () => openModal(c.dataset.id));
}
function openModal(id) {
  const d = DATA.find(x => x.id === id); if (!d) return;
  const notes = (d.review_notes || []).map(n => `<li>${n}</li>`).join('');
  const srcs = (d.sources || []).map(s => `<li><a href="${s}" target="_blank" rel="noopener">資料來源</a></li>`).join('');
  $('modalBody').innerHTML = `
    <span class="badge">${d.category}</span>
    <span class="badge">${d.rating ? '⭐ ' + d.rating + '（' + (d.rating_source || '公開資訊') + '）' : '評分待補'}</span>
    <h2>${d.name}</h2><p>${d.description}</p>
    ${d.pros ? `<h3>👍 AI 摘要：優點</h3><p>${d.pros}</p><h3>👎 AI 摘要：缺點</h3><p>${d.cons}</p>`
             : `<h3>✨ 已整理評論筆記（截至 ${d.snapshot_date}）</h3><ul>${notes || '<li>整理中</li>'}</ul>
                <p class="muted">AI 優缺點摘要將由 Colab 批次產生後更新。</p>`}
    ${srcs ? `<ul>${srcs}</ul>` : ''}
    <p>📍 ${d.address || '地址整理中'}｜🛵 預估騎車約 ${d.est_scooter_min ?? '—'} 分鐘</p>
    <a class="maps" href="${d.googleMapsUrl}" target="_blank" rel="noopener">在 Google Maps 搜尋此店家 ↗</a>`;
  $('modal').hidden = false;
}
$('close').onclick = () => $('modal').hidden = true;
$('modal').onclick = e => { if (e.target === $('modal')) $('modal').hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('modal').hidden = true; });
$('reset').onclick = () => { $('q').value = ''; $('rating').value = '0'; $('time').value = '30';
  cat = '全部'; document.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x.dataset.c === '全部')); render(); };
['q', 'rating', 'time'].forEach(id => $(id).oninput = render);
$('randomBtn').onclick = () => {
  const list = filtered(); if (!list.length) { $('pick').textContent = '目前條件下沒有店，先放寬篩選吧。'; return; }
  let n = 0;
  const timer = setInterval(() => {
    const d = list[Math.floor(Math.random() * list.length)];
    $('pick').textContent = '🎲 ' + d.name;
    if (++n > 12) { clearInterval(timer);
      $('pick').innerHTML = `🎉 今天就吃：<a href="#" id="pickLink">${d.name}</a>（${d.category}，預估騎車 ${d.est_scooter_min} 分鐘）`;
      $('pickLink').onclick = e => { e.preventDefault(); openModal(d.id); };
      if (d.lat && d.lng) map.flyTo([d.lat, d.lng], 17);
    }
  }, 90);
};
render();
