// 本地IP概览 - Scriptable 中号小组件
const IS_DARK = Device.isUsingDarkAppearance();
const GREEN = new Color(IS_DARK ? "#4ade80" : "#1a7a4a"), DARK = new Color(IS_DARK ? "#f2f2f2" : "#222222"), GRAY = new Color(IS_DARK ? "#b8b8b8" : "#666666"), RED = new Color(IS_DARK ? "#ff8fab" : "#a03060");
async function getJSON(url) { try { const r = new Request(url); r.timeoutInterval = 6; return await r.loadJSON(); } catch (e) { return null; } }
let localIP = null;
const lip = await getJSON("https://myip.ipip.net/json");
if (lip && lip.data && lip.data.ip) localIP = lip.data.ip;
if (!localIP) { const bz = await getJSON("https://api.bilibili.com/x/web-interface/zone"); if (bz && bz.data && bz.data.addr) localIP = bz.data.addr; }
const ip = await getJSON("http://ip-api.com/json/" + (localIP || "") + "?lang=zh-CN&fields=status,country,regionName,city,lat,lon,isp,org,as,query,proxy,hosting,mobile");

const w = new ListWidget();
w.setPadding(10, 16, 10, 16);

// 地图背景：OSM 瓦片
if (ip && ip.lat) {
  try {
    const z = 11, n = Math.pow(2, z);
    const fx = (ip.lon + 180) / 360 * n;
    const latRad = ip.lat * Math.PI / 180;
    const fy = (1 - Math.log(Math.tan(latRad) + 1/Math.cos(latRad)) / Math.PI) / 2 * n;
    const tx = Math.floor(fx), ty = Math.floor(fy);
    async function tile(dx, dy) { const r = new Request(`https://tile.openstreetmap.org/${z}/${tx+dx}/${ty+dy}.png`); r.headers = { "User-Agent": "Scriptable-IPWidget" }; try { return await r.loadImage(); } catch(e) { return null; } }
    const imgs = {};
    for (const dx of [-1,0,1]) for (const dy of [-1,0,1]) imgs[dx+","+dy] = await tile(dx, dy);
    const ctx = new DrawContext(); ctx.size = new Size(680, 320); ctx.opaque = true; ctx.respectScreenScale = true;
    // 把经纬度点对准右侧中心 (560,160)，瓦片按 400px 显示
    const scale = 400 / 256;
    const px = (fx - tx) * 256 * scale, py = (fy - ty) * 256 * scale;
    for (const dx of [-1,0,1]) for (const dy of [-1,0,1]) { const im = imgs[dx+","+dy]; if (im) ctx.drawImageInRect(im, new Rect(560 - px + dx*400, 160 - py + dy*400, 400, 400)); }
    for (let i=0;i<680;i++){ const a = i<227?0.97:Math.max(0.05,0.97-(i-227)/453*0.92); ctx.setFillColor(new Color(IS_DARK ? "#111111" : "#ffffff", a)); ctx.fillRect(new Rect(i,0,1,320)); }
    // 定位针
    ctx.setFillColor(new Color("#e74c3c")); ctx.fillEllipse(new Rect(560-11, 160-28, 22, 22));
    ctx.setFillColor(Color.white()); ctx.fillEllipse(new Rect(560-4, 160-21, 8, 8));
    w.backgroundImage = ctx.getImage();
  } catch (e) { w.backgroundColor = IS_DARK ? new Color("#111111") : Color.white(); }
} else w.backgroundColor = IS_DARK ? new Color("#111111") : Color.white();

function txt(s, str, size, color, bold) { const t = s.addText(String(str)); t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); t.textColor = color || DARK; t.lineLimit = 1; return t; }
function icon(s, name, size, color) { const sym = SFSymbol.named(name); sym.applyFont(Font.systemFont(size)); const img = s.addImage(sym.image); img.imageSize = new Size(size, size); img.tintColor = color; }
function row(ic, label, value) {
  const r = w.addStack(); r.centerAlignContent();
  icon(r, ic, 15, DARK); txt(r, " " + label + "  ", 13, GRAY); txt(r, value, 15, DARK, true);
  w.addSpacer(4);
}

txt(w, "本地 IP 信息", 18, GREEN, true);
w.addSpacer(6);
if (ip && ip.status === "success") {
  const carrierRaw = String(ip.isp || ip.org || "");
  const carrier = /telecom|chinanet|电信/i.test(carrierRaw) ? "中国电信" : /unicom|联通/i.test(carrierRaw) ? "中国联通" : /mobile|移动/i.test(carrierRaw) ? "中国移动" : carrierRaw;
  row("antenna.radiowaves.left.and.right", "运营商", carrier);
  row("mappin.and.ellipse", "位置", ip.country + " · " + ip.city);
  row("globe", "IP", ip.query);
  row("building.2", "ASN", ip.as.split(" ")[0] + "  " + String(ip.org || ip.isp).replace(/\s*(Cloud|Infrastructure|Inc\.?|LLC|Ltd\.?).*$/i, ""));
  // 风险条
  const risk = ip.hosting ? 68 : ip.proxy ? 55 : ip.mobile ? 20 : 8;
  const ctx = new DrawContext(); ctx.size = new Size(300, 14); ctx.opaque = false; ctx.respectScreenScale = true;
  const gradColors = ["#2ecc71","#f1c40f","#e67e22","#e74c3c"];
  for (let i = 0; i < 300; i++) {
    const t = i / 300 * 3, idx = Math.min(2, Math.floor(t));
    ctx.setFillColor(new Color(gradColors[idx]));
    ctx.fillRect(new Rect(i, 4, 1, 6));
  }
  ctx.setFillColor(DARK);
  ctx.fillEllipse(new Rect(300 * risk / 100 - 7, 0, 14, 14));
  const barImg = w.addImage(ctx.getImage()); barImg.imageSize = new Size(300, 14);
  w.addSpacer(5);
  const type = ip.hosting ? "机房 / 商用 IP" : ip.proxy ? "代理 / VPN IP" : ip.mobile ? "移动网络 IP" : "住宅 / 宽带 IP";
  const r = w.addStack(); r.centerAlignContent();
  icon(r, "shield.fill", 15, RED); txt(r, " " + type + " · 风险 " + risk + "%", 15, RED, true);
} else {
  txt(w, "获取失败，检查网络", 15, GRAY);
}
w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
