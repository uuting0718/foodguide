// 北大美食探索指南 v2：搜尋、分類、評分/車程篩選、隨機抽籤、詳情彈窗、相對位置地圖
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
let mapScale = 1;
function drawMap(list) {
  const pts = list.filter(d => d.lat && d.lng);
  const lats = pts.map(d => d.lat).concat(24.94514), lngs = pts.map(d => d.lng).concat(121.37317);
  const minLa = Math.min(...lats), maxLa = Math.max(...lats), minLn = Math.min(...lngs), maxLn = Math.max(...lngs);
  const X = v => 60 + (v - minLn) / ((maxLn - minLn) || 1) * 880;
  const Y = v => 470 - (v - minLa) / ((maxLa - minLa) || 1) * 420;
  const cx = X(121.37317), cy = Y(24.94514), w = 1000 / mapScale, h = 520 / mapScale;
  $('map').setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
  const roads = `
    <line class="road" x1="${X(121.366)}" y1="${Y(24.9438)}" x2="${X(121.383)}" y2="${Y(24.9438)}"/>
    <text class="road-label" x="${X(121.379)}" y="${Y(24.9438) - 10}">大學路</text>
    <line class="road" x1="${X(121.3735)}" y1="${Y(24.939)}" x2="${X(121.3755)}" y2="${Y(24.952)}"/>
    <text class="road-label" x="${X(121.3758)}" y="${Y(24.950)}">學成路</text>
    <line class="road" x1="${X(121.369)}" y1="${Y(24.9422)}" x2="${X(121.378)}" y2="${Y(24.9422)}"/>
    <text class="road-label" x="${X(121.3695)}" y="${Y(24.9422) - 10}">國際一街／二街</text>
    <line class="road" x1="${X(121.368)}" y1="${Y(24.940)}" x2="${X(121.376)}" y2="${Y(24.946)}"/>
    <text class="road-label" x="${X(121.3685)}" y="${Y(24.9405)}">大觀路</text>`;
  const pins = pts.map(d => `
    <g class="pin" data-id="${d.id}">
      <circle cx="${X(d.lng)}" cy="${Y(d.lat)}" r="${d.rating ? 9 : 7}"
        fill="${d.rating ? '#fb8c00' : '#bdbdbd'}" stroke="#fff" stroke-width="2">
        <title>${d.name}${d.rating ? ' ⭐' + d.rating : ''}</title></circle>
      ${d.rating ? `<text x="${X(d.lng) + 12}" y="${Y(d.lat) + 4}">${d.name.split(' ')[0]}</text>` : ''}
    </g>`).join('');
  $('map').innerHTML = roads + pins +
    `<circle cx="${cx}" cy="${cy}" r="14" fill="#1565c0" stroke="#fff" stroke-width="3"/>
     <text x="${cx + 18}" y="${cy + 6}" font-size="19" font-weight="800" fill="#0d47a1">🏫 臺北大學</text>
     <text x="${cx + w / 2 - 46}" y="${cy - h / 2 + 34}" font-size="17" font-weight="700" fill="#6d4c41">↑ 北</text>`;
  document.querySelectorAll('.pin').forEach(p => p.onclick = () => openModal(p.dataset.id));
}
$('zoomIn').onclick = () => { mapScale = Math.min(3, mapScale * 1.4); render(); };
$('zoomOut').onclick = () => { mapScale = Math.max(1, mapScale / 1.4); render(); };
$('zoomReset').onclick = () => { mapScale = 1; render(); };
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
    }
  }, 90);
};
render();
