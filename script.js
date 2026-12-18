// 北大美食探索指南 v2：搜尋、分類、評分/車程篩選、隨機抽籤、詳情彈窗、Q 版美食地圖
const DATA = window.restaurants || [];
let cat = '全部';
const $ = id => document.getElementById(id);
const cats = ['全部', ...new Set(DATA.map(d => d.category))];
$('cats').innerHTML = cats.map(c =>
  `<button class="chip${c === '全部' ? ' on' : ''}" data-c="${c}">${c}</button>`).join('');
document.querySelectorAll('#cats .chip').forEach(b => b.onclick = () => {
  cat = b.dataset.c;
  document.querySelectorAll('#cats .chip').forEach(x => x.classList.toggle('on', x === b));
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
// Q 版美食地圖：只留道路、食物店家與臺北大學（依 AGENTS.md 暖色 Q 版規範）
const CAMPUS = [24.94514, 121.37317];
const BOUNDS = { minLat: 24.930, maxLat: 24.954, minLng: 121.362, maxLng: 121.386 };
const X = lng => 40 + (lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng) * 920;
const Y = lat => 580 - (lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat) * 540;
let mapScale = 1;
// 主要道路（以經緯度節點描繪路型，只畫道路本身）
const ROADS = [
  { name: '大學路', w: 26, pts: [[24.9438,121.362],[24.9438,121.370],[24.9439,121.376],[24.9442,121.386]] },
  { name: '學成路', w: 24, pts: [[24.936,121.3745],[24.942,121.3748],[24.948,121.3755],[24.954,121.3765]] },
  { name: '學勤路', w: 22, pts: [[24.954,121.381],[24.949,121.381],[24.944,121.380],[24.938,121.379]] },
  { name: '國際一街', w: 16, pts: [[24.9423,121.369],[24.9423,121.374],[24.9424,121.378]] },
  { name: '國際二街', w: 16, pts: [[24.9436,121.369],[24.9436,121.374],[24.9437,121.377]] },
  { name: '大觀路', w: 18, pts: [[24.938,121.368],[24.942,121.372],[24.945,121.375],[24.949,121.378]] },
  { name: '大德路', w: 16, pts: [[24.940,121.378],[24.944,121.378],[24.948,121.379]] },
  { name: '佳園路', w: 16, pts: [[24.938,121.382],[24.944,121.383],[24.950,121.384]] },
  { name: '三樹路', w: 16, pts: [[24.936,121.362],[24.940,121.368],[24.944,121.374]] }
];
const ICONS = { '火鍋':'🍲','小火鍋':'🍲','牛肉麵':'🍜','麵食':'🍜','義式料理':'🍝','義式／甜點':'🍰',
  '日式料理':'🍣','日式豬排':'🍱','日式洋食／餐酒館':'🍱','中式料理':'🥟','台式小吃':'🍚',
  '早午餐／宵夜':'🌙','早午餐／飲料':'🥪','咖啡':'☕','咖啡／早午餐':'☕','牛排':'🥩',
  '燒肉':'🔥','麻辣燙':'🌶️','咖哩':'🍛','餐廳':'🍽️' };
function roadPath(pts) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[1]).toFixed(1)},${Y(p[0]).toFixed(1)}`).join(' ');
}
function drawMap(list) {
  const cx = X(CAMPUS[1]), cy = Y(CAMPUS[0]);
  const w = 1000 / mapScale, h = 620 / mapScale;
  $('map').setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
  const roads = ROADS.map(r => `
    <path class="road-case" d="${roadPath(r.pts)}" stroke-width="${r.w + 7}"/>
    <path class="road-line" d="${roadPath(r.pts)}" stroke-width="${r.w}"/>
    <text class="road-name" x="${X(r.pts[1][1]) + 8}" y="${Y(r.pts[1][0]) - 10}">${r.name}</text>`).join('');
  const trees = [[24.947,121.368],[24.941,121.380],[24.950,121.372],[24.939,121.376],[24.946,121.384]]
    .map(p => `<text class="tree" x="${X(p[1])}" y="${Y(p[0])}">🌳</text>`).join('');
  const campus = `
    <ellipse class="campus-shape" cx="${cx}" cy="${cy}" rx="105" ry="72"/>
    <text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="44">🏫</text>
    <text class="campus-label" x="${cx}" y="${cy + 30}" text-anchor="middle">臺北大學</text>`;
  const pins = list.filter(d => d.lat && d.lng).map(d => {
    const x = X(d.lng), y = Y(d.lat), icon = ICONS[d.category] || '🍽️';
    return `
    <g class="store-pin${d.rating ? '' : ' basic'}" data-id="${d.id}">
      <title>${d.name}${d.rating ? ' ⭐' + d.rating : ''}</title>
      <circle class="bubble" cx="${x}" cy="${y}" r="${d.rating ? 19 : 15}"/>
      <text x="${x}" y="${y + 6}" text-anchor="middle" font-size="${d.rating ? 19 : 15}">${icon}</text>
      ${d.rating ? `<text class="store-name" x="${x + 23}" y="${y + 5}">${d.name.split(' ')[0]}</text>` : ''}
    </g>`;
  }).join('');
  $('map').innerHTML = trees + roads + campus + pins +
    `<text x="${cx + w / 2 - 52}" y="${cy - h / 2 + 38}" font-size="18" font-weight="800" fill="#a9713d">↑ 北</text>`;
  document.querySelectorAll('.store-pin').forEach(p => p.onclick = () => openModal(p.dataset.id));
}
$('zoomIn').onclick = () => { mapScale = Math.min(2.6, mapScale * 1.35); render(); };
$('zoomOut').onclick = () => { mapScale = Math.max(1, mapScale / 1.35); render(); };
$('locateCampus').onclick = () => { mapScale = 1.6; render(); };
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
  cat = '全部'; document.querySelectorAll('#cats .chip').forEach(x => x.classList.toggle('on', x.dataset.c === '全部')); render(); };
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
      mapScale = 2; render();
    }
  }, 90);
};
render();
