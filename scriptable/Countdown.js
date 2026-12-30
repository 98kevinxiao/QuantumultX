// 倒计时 - Scriptable 中号小组件：生日 + 纪念日
const WHITE = Color.white(), GRAY = new Color("#c9b8d9"), PINK = new Color("#ff8fab"), GOLD = new Color("#ffd166");
const now = new Date(); now.setHours(0,0,0,0);
function nextDate(m, d) { let t = new Date(now.getFullYear(), m-1, d); if (t < now) t = new Date(now.getFullYear()+1, m-1, d); return t; }
function days(t) { return Math.round((t - now) / 86400000); }
const birth = nextDate(11, 23), anni = nextDate(1, 30);
const anniYears = anni.getFullYear() - 2020;
const together = Math.round((now - new Date(2020, 0, 30)) / 86400000);

const w = new ListWidget();
const grad = new LinearGradient();
grad.colors = [new Color("#2a1a3a"), new Color("#3d2340")];
grad.locations = [0, 1];
w.backgroundGradient = grad;
w.setPadding(12, 16, 10, 16);

function txt(s, str, size, color, bold) { const t = s.addText(String(str)); t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size); t.textColor = color || WHITE; t.lineLimit = 1; return t; }
function icon(s, name, size, color) { const sym = SFSymbol.named(name); sym.applyFont(Font.systemFont(size)); const img = s.addImage(sym.image); img.imageSize = new Size(size, size); img.tintColor = color; }

const top = w.addStack(); top.centerAlignContent();
icon(top, "heart.fill", 14, PINK);
txt(top, " 倒计时", 18, WHITE, true);
top.addSpacer();
txt(top, "在一起 " + together + " 天", 14, WHITE, true);
w.addSpacer(8);

function row(ic, color, title, dateStr, d, target) {
  const r = w.addStack(); r.centerAlignContent();
  r.backgroundColor = new Color("#ffffff", 0.07); r.cornerRadius = 14; r.setPadding(8, 12, 8, 12);
  icon(r, ic, 20, color);
  r.addSpacer(10);
  const s = r.addStack(); s.layoutVertically(); s.size = new Size(170, 0);
  txt(s, title, 15, WHITE, true);
  txt(s, dateStr, 11, GRAY);
  s.addSpacer(4);
  const bar = s.addStack(); bar.size = new Size(150, 5); bar.backgroundColor = new Color("#ffffff", 0.15); bar.cornerRadius = 3;
  const fill = bar.addStack(); fill.size = new Size(Math.max(6, 150 * (1 - d/365)), 5); fill.backgroundColor = color; fill.cornerRadius = 3;
  r.addSpacer();
  if (d === 0) txt(r, "就是今天 🎉", 18, color, true);
  else { txt(r, d, 28, color, true); txt(r, " 天", 13, GRAY); }
}
row("gift.fill", PINK, "生日 · " + (birth.getFullYear()-2001) + " 岁", "11 月 23 日", days(birth), birth);
w.addSpacer(10);
row("heart.circle.fill", GOLD, "纪念日 · " + anniYears + " 周年", "1 月 30 日", days(anni), anni);

w.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
