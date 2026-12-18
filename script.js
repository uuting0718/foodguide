*{box-sizing:border-box}body{margin:0;font-family:system-ui,"Noto Sans TC",sans-serif;background:#fff8ec;color:#3e2723}
.nav{position:sticky;top:0;background:#fff3d6;padding:12px 20px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;z-index:5}
.logo{font-weight:800}.logo span{color:#8d6e63;font-weight:500}
.badges{display:flex;gap:8px;flex-wrap:wrap}.badges span{background:#ffe0b2;border-radius:999px;padding:4px 12px;font-size:14px}
.hero{text-align:center;padding:36px 20px;background:linear-gradient(#fff3d6,#fff8ec)}
.hero h1{font-size:clamp(32px,6vw,54px);margin:8px 0}.slogan{font-weight:700;color:#e65100}
.hero .badges{justify-content:center;margin:14px 0}
button{cursor:pointer;border:0;border-radius:999px;padding:10px 18px;font-size:16px;background:#fb8c00;color:#fff}
.random{font-size:18px;font-weight:800;padding:14px 28px;box-shadow:0 4px 14px #fb8c0055}
#pick{font-size:19px;font-weight:800;color:#2e7d32;min-height:28px}
main{max-width:1100px;margin:auto;padding:16px}
.bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
input,select{padding:11px 16px;border-radius:999px;border:1px solid #d7ccc8;font-size:16px;background:#fff}
#q{flex:1;min-width:220px}.chip{background:#fff;color:#3e2723;border:1px solid #ffcc80}
.chip.on{background:#fb8c00;color:#fff}.count{color:#6d4c41}
#map{width:100%;height:520px;border-radius:20px;box-shadow:0 4px 18px #0002;z-index:1}
.muted{color:#795548;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;margin:16px 0}
.card{background:#fff;border-radius:20px;padding:18px;box-shadow:0 3px 12px #0001;text-align:left;color:inherit;width:100%}
.card h3{margin:8px 0}.badge{display:inline-block;background:#fff3e0;border-radius:999px;padding:2px 10px;font-size:13px;margin-right:6px}
.addr{color:#6d4c41;font-size:14px}footer{text-align:center;padding:28px 16px;color:#795548}
#modal{position:fixed;inset:0;background:#0008;display:flex;align-items:center;justify-content:center;padding:16px;z-index:10}
#modal[hidden]{display:none}.modal-card{background:#fff;border-radius:20px;max-width:560px;width:100%;max-height:88vh;overflow:auto;padding:24px;position:relative}
#close{position:absolute;right:14px;top:12px;background:#ffe0b2;color:#3e2723;width:38px;height:38px;padding:0;font-size:20px}
a.maps{display:inline-block;background:#fb8c00;color:#fff;text-decoration:none;border-radius:999px;padding:11px 20px;font-weight:700}
@media(max-width:480px){.grid{grid-template-columns:1fr}.nav{justify-content:center;text-align:center}}

.mapbar{align-items:center}.legend{font-size:14px;color:#6d4c41}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin:0 4px;vertical-align:-1px}
.dot.core{background:#fb8c00}.dot.basic{background:#bdbdbd}
.pin{cursor:pointer}.pin:hover circle{stroke:#e65100;stroke-width:3}
.pin text{font-size:13px;fill:#4e342e;paint-order:stroke;stroke:#fff8ec;stroke-width:3px}
.road{stroke:#fff;stroke-width:14;stroke-linecap:round;opacity:.9}
.road-label{font-size:14px;fill:#8d6e63;font-weight:700}

/* Leaflet 互動地圖：暖色 Q 版標記 */
.food-pin{background:#fb8c00;color:#fff;border:2px solid #fff;border-radius:50% 50% 50% 6px;
  width:34px;height:34px;display:flex;align-items:center;justify-content:center;font-size:17px;
  box-shadow:0 3px 8px #0004;transform:rotate(-45deg)}
.food-pin span{transform:rotate(45deg)}
.food-pin.basic{background:#bdbdbd}
.campus-pin{background:#1565c0;color:#fff;border:3px solid #fff;border-radius:50%;
  width:42px;height:42px;display:flex;align-items:center;justify-content:center;font-size:21px;
  box-shadow:0 3px 10px #0005}
.leaflet-popup-content{font-family:system-ui,"Noto Sans TC",sans-serif;font-size:15px;line-height:1.5}
.leaflet-popup-content button{margin-top:8px;padding:8px 16px;font-size:14px}
@media(max-width:480px){#map{height:420px}}
