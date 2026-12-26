/*
 * 中国移动净化 - jsonjq 三条规则的脚本版 (兼容 build 845 以下的旧版 Quantumult X)
 * 逻辑与 ddgksf2013 ChinaMobileAds.conf 中的 jsonjq 表达式一致
 */
(function () {
  var url = $request.url;
  var body = $response.body;
  if (!body) { $done({}); return; }
  var data;
  try { data = JSON.parse(body); } catch (e) { $done({}); return; }

  if (url.indexOf('ad.mcloud.139.com') !== -1) {
    // .body |= map(select(.adPosId != 66283))
    if (Array.isArray(data.body)) {
      data.body = data.body.filter(function (i) { return !i || i.adPosId !== 66283; });
    }
  } else if (url.indexOf('/fintech/wallet/v1/floor/banner') !== -1) {
    // .list = []
    if (Array.isArray(data.list)) data.list = [];
  } else if (url.indexOf('/fintech/wallet/v1/cornerContentQuery') !== -1) {
    // .list |= map(select(((.angularContent? | type) == "string" and .angularContent != "") | not))
    if (Array.isArray(data.list)) {
      data.list = data.list.filter(function (i) {
        return !(i && typeof i.angularContent === 'string' && i.angularContent !== '');
      });
    }
  }
  $done({ body: JSON.stringify(data) });
})();
