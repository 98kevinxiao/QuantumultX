/*
 * 百度贴吧净化 - jsonjq 五条规则的脚本版 (兼容 build 848 以下的旧版 Quantumult X)
 * 逻辑与 ddgksf2013 TieBaAds.conf 中的 jsonjq 表达式一致
 */
(function () {
  var url = $request.url;
  var body = $response.body;
  if (!body) { $done({}); return; }
  var data;
  try { data = JSON.parse(body); } catch (e) { $done({}); return; }

  if (url.indexOf('/c/f/search/discover') !== -1) {
    // .data.discover_list = []
    if (data.data && typeof data.data === 'object') data.data.discover_list = [];
  } else if (url.indexOf('/c/f/sidebar/home') !== -1) {
    // del(.game_center, .tools, .vip_banner, .task_list)
    delete data.game_center; delete data.tools;
    delete data.vip_banner; delete data.task_list;
  } else if (url.indexOf('/c/u/user/profile') !== -1) {
    // del(.duxiaoman, .namoaixud, .namoaixud_entry, .recom_naws_list, .duxiaoman_entry, .vip_banner)
    // | .zone_info |= map(select(.type == "common_func" or .type == "auxiliary_func"))
    ['duxiaoman','namoaixud','namoaixud_entry','recom_naws_list','duxiaoman_entry','vip_banner']
      .forEach(function (k) { delete data[k]; });
    if (Array.isArray(data.zone_info)) {
      data.zone_info = data.zone_info.filter(function (i) {
        return i && (i.type === 'common_func' || i.type === 'auxiliary_func');
      });
    }
  } else if (url.indexOf('/c/f/forum/forumGuide') !== -1) {
    // .hot_search = []
    data.hot_search = [];
  } else if (url.indexOf('/mo/q/search/startPage') !== -1) {
    // del(.data)
    delete data.data;
  }
  $done({ body: JSON.stringify(data) });
})();
