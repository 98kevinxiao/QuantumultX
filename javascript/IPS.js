// Quantumult X 节点 IP 信息脚本（ip-api.com）
// 用法：圈X 设置 → 其他设置 → GeoIP 查询，URL 填
// http://ip-api.com/json/?lang=zh-CN&fields=status,country,countryCode,regionName,city,timezone,isp,org,as,query,proxy,hosting,mobile
// 脚本路径填本文件链接

(function () {
  if (!$response || $response.statusCode !== 200 || !$response.body) {
    $done(null);
    return;
  }

  var obj;
  try {
    obj = JSON.parse($response.body);
  } catch (e) {
    $done(null);
    return;
  }
  if (!obj || obj.status === "fail") {
    $done(null);
    return;
  }

  // 国家代码转国旗：区域指示符拼接，不用维护 240 行对照表
  function flag(code) {
    if (!code || code.length !== 2) return "🏳️";
    if (code === "TW") return "🇨🇳";
    return String.fromCodePoint(
      0x1f1e6 + code.charCodeAt(0) - 65,
      0x1f1e6 + code.charCodeAt(1) - 65
    );
  }

  var city = obj.city || obj.regionName || "未知城市";
  var org = obj.org || obj.isp || "未知服务商";

  // IP 类型标签（需 fields 带 proxy,hosting,mobile；没带则不显示）
  var tags = [];
  if (obj.mobile) tags.push("移动网络");
  if (obj.proxy) tags.push("代理/VPN");
  if (obj.hosting) tags.push("机房");
  if (!obj.mobile && !obj.proxy && !obj.hosting &&
      ("proxy" in obj || "hosting" in obj)) tags.push("住宅/宽带");

  var title = flag(obj.countryCode) + " " + (obj.country || "未知国家");
  var subtitle = city + " ➠ (" + org + ")™" +
    (tags.length ? " · " + tags.join("/") : "");
  var description =
    "服务商:" + (obj.isp || org) + "\n" +
    (obj.as ? "ASN:" + obj.as + "\n" : "") +
    "地区:" + (obj.regionName || city) + "\n" +
    "IP:" + (obj.query || "") + "\n" +
    "时区:" + (obj.timezone || "");

  $done({ title: title, subtitle: subtitle, ip: obj.query, description: description });
})();
