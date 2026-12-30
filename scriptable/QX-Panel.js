// QX面板 v2 - Scriptable 中号小组件，还原版
// 圈X远程重写: https://raw.githubusercontent.com/SylvanRoe/Scripting/main/DashBoard-Kit/qx_dashboard.conf
const IS_DARK = Device.isUsingDarkAppearance();
const BLUE = new Color(IS_DARK ? "#5aa9e6" : "#1a6fb5"), GREEN = new Color(IS_DARK ? "#2ecc8f" : "#0f8a5f"), ORANGE = new Color("#f39c4a"), WHITE = IS_DARK ? Color.white() : new Color("#16233a"), GRAY = new Color(IS_DARK ? "#9fb3c8" : "#5a6b7d"), CARD = new Color(IS_DARK ? "#1c2a42" : "#ffffff", 0.9);

async function getJSON(url) { try { const r = new Request(url); r.timeoutInterval = 5; return await r.loadJSON(); } catch (e) { return null; } }
const qx = await getJSON("http://qx.lan/api?action=status");
let latency = "--";
try { const t0 = Date.now(); const r = new Request("https://www.google.com/generate_204"); r.timeoutInterval = 5; await r.load(); latency = (Date.now() - t0) + " ms"; } catch(e) {}
const ip = await getJSON("http://ip-api.com/json/?lang=zh-CN&fields=status,country,city,isp,query,proxy,hosting,mobile");
const modeMap = { filter: "规则分流", all_proxy: "全部代理", all_direct: "全部直连" };
const mode = qx ? (modeMap[qx.running_mode] || qx.running_mode) : "未连接";
let node = "--", group = "";
if (qx && qx.policies) { const ks = Object.keys(qx.policies).filter(k => !["proxy","direct","reject"].includes(k.toLowerCase())); const all = ks.length ? ks : Object.keys(qx.policies); if (all.length) { group = all[0]; let v = qx.policies[all[0]]; node = Array.isArray(v) ? v[v.length-1] : (typeof v === "object" ? Object.values(v).pop() : v); } }
node = String(node).replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, "").trim();
let purity = "--"; if (ip && ip.status === "success") purity = String(ip.proxy || ip.hosting ? 45 : ip.mobile ? 85 : 92);
const now = new Date(), hh = String(now.getHours()).padStart(2,"0"), mm = String(now.getMinutes()).padStart(2,"0");

// 运行时长：首次运行时间存本地
const fm = FileManager.local(), startFile = fm.joinPath(fm.documentsDirectory(), "qx_start.txt");
if (!fm.fileExists(startFile)) fm.writeString(startFile, String(Date.now()));
const mins = Math.floor((Date.now() - Number(fm.readString(startFile))) / 60000);
const runtime = Math.floor(mins/60) + "h " + (mins%60) + "m";

const w = new ListWidget();
const grad = new LinearGradient();
grad.colors = IS_DARK ? [new Color("#101828"), new Color("#16233a")] : [new Color("#eef4fb"), new Color("#dde9f5")];
grad.locations = [0, 1];
w.backgroundGradient = grad;
w.setPadding(12, 14, 12, 14);

function txt(s, str, size, color, bold) { const t = s.addText(String(str)); t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); t.textColor = color || WHITE; t.lineLimit = 1; return t; }
function icon(s, name, size, color) { const sym = SFSymbol.named(name); sym.applyFont(Font.systemFont(size)); const img = s.addImage(sym.image); img.imageSize = new Size(size, size); img.tintColor = color; return img; }
function divider(s) { const d = s.addStack(); d.size = new Size(1, 34); d.backgroundColor = new Color(IS_DARK ? "#ffffff" : "#16233a", 0.12); }

// 顶栏
const top = w.addStack(); top.centerAlignContent();
icon(top, "paperplane.fill", 15, BLUE);
txt(top, " Quantumult X", 16, WHITE, true);
txt(top, " ●", 9, qx ? GREEN : ORANGE);
top.addSpacer();
icon(top, "clock", 12, BLUE); txt(top, " " + runtime + "  ", 12, GRAY);
icon(top, "arrow.clockwise", 12, BLUE); top.addSpacer(8);
const pill = top.addStack(); pill.backgroundColor = new Color(IS_DARK ? "#23406b" : "#cfe3f7"); pill.cornerRadius = 10; pill.setPadding(3, 9, 3, 9);
txt(pill, mode, 11, BLUE, true);
w.addSpacer(9);

// 中卡
const card = w.addStack(); card.backgroundColor = CARD; card.cornerRadius = 16; card.setPadding(10, 12, 10, 12); card.centerAlignContent();
const left = card.addStack(); left.layoutVertically(); left.size = new Size(56, 0);
const pl = left.addStack(); pl.centerAlignContent(); pl.addSpacer(); txt(pl, purity, 26, BLUE, true); pl.addSpacer();
const gl = left.addStack(); gl.centerAlignContent(); gl.addSpacer(); txt(gl, "纯净指数", 9, GRAY); gl.addSpacer();
card.addSpacer(); divider(card); card.addSpacer();
const mid = card.addStack(); mid.layoutVertically(); mid.size = new Size(150, 0);
const mp = mid.addStack(); mp.centerAlignContent(); mp.addSpacer(); txt(mp, ip ? ip.query : "--", 15, WHITE, true); mp.addSpacer();
const mi = mid.addStack(); mi.centerAlignContent(); mi.addSpacer(); txt(mi, ip ? ip.isp : "--", 11, GRAY); mi.addSpacer();
card.addSpacer(); divider(card); card.addSpacer();
const right = card.addStack(); right.layoutVertically(); right.size = new Size(72, 0);
const r1 = right.addStack(); r1.centerAlignContent(); r1.addSpacer(); icon(r1, "globe", 11, ORANGE); txt(r1, " " + (ip ? ip.city : "--"), 11, WHITE, true); r1.addSpacer();
right.addSpacer(4);
const r2 = right.addStack(); r2.centerAlignContent(); icon(r2, "bolt.fill", 9, GREEN); txt(r2, " 延迟 " + latency, 9, WHITE, true);
w.addSpacer(10);

// 底栏
const bot = w.addStack(); bot.centerAlignContent();
const items = [["network", "出口", ip ? ip.country : "--", WHITE],
               ["server.rack", "类型", ip ? (ip.hosting ? "机房IP" : ip.proxy ? "代理IP" : "住宅IP") : "--", WHITE],
               ["waveform.path.ecg", "模式", mode, WHITE],
               ["square.stack.3d.up", "状态", qx ? "● 在线" : "离线", qx ? GREEN : ORANGE]];
items.forEach(([ic, k, v, c], i) => {
  if (i) { bot.addSpacer(); divider(bot); bot.addSpacer(); }
  const s = bot.addStack(); s.layoutVertically(); s.centerAlignContent();
  const h = s.addStack(); h.centerAlignContent(); h.addSpacer(); icon(h, ic, 11, BLUE); txt(h, " " + k, 11, GRAY); h.addSpacer();
  s.addSpacer(2);
  const vv = s.addStack(); vv.addSpacer(); txt(vv, v, 12, c, true); vv.addSpacer();
});

w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
