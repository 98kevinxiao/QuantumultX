/*
 * 推特官方 App 净化 (实验版)
 * 原理: 过滤 api.x.com / api.twitter.com 时间线响应里的推广与推荐模块
 * 基于网页版 twitterweb.ads.js 的过滤思路, 针对 App 的 GraphQL 与 /2/timeline 结构
 * 不发任何外部请求, 纯本地处理
 */
(function () {
  var body = $response.body;
  if (!body) { $done({}); return; }
  var data;
  try { data = JSON.parse(body); } catch (e) { $done({}); return; }

  var removed = 0;
  var BAD_ENTRY = /^(promoted|suggest[-_]?who[-_]?to[-_]?follow|who[-_]?to[-_]?follow|follow[-_]?module|premium[-_].*upsell|verified[-_]?orgs[-_]?upsell|superfollow[-_]?upsell|subscribe[-_]?upsell|jobs[-_]?upsell|community[-_]?(suggest|to[-_]?join)|communities[-_]?to[-_]?join|explore[-_]?communities|discover[-_]?more)/i;
  var BAD_HEADER = /^(who to follow|推荐关注|推薦關注|おすすめユーザー|discover more|发现更多|發現更多|もっと見つける)$/i;

  function hasPromoted(obj, depth) {
    if (!obj || typeof obj !== 'object' || depth > 6) return false;
    if ('promotedMetadata' in obj || 'promoted_metadata' in obj || 'TweetPromotedMetadata' in obj) return true;
    for (var k in obj) {
      var v = obj[k];
      if (v && typeof v === 'object' && hasPromoted(v, depth + 1)) return true;
    }
    return false;
  }

  function isBadEntry(el) {
    if (!el || typeof el !== 'object') return false;
    var id = el.entryId || el.entry_id || '';
    if (id && BAD_ENTRY.test(id)) return true;
    // 只对“条目型”元素做推广深查, 避免误删整段 instructions
    var entryLike = ('entryId' in el) || ('sortIndex' in el) || ('content' in el && el.content && ('itemContent' in el.content || 'items' in el.content));
    if (entryLike && hasPromoted(el, 0)) return true;
    // 模块型: 标题是推荐关注/发现更多
    var header = el.content && el.content.header && el.content.header.text;
    if (header && BAD_HEADER.test(String(header).trim())) return true;
    return false;
  }

  function walk(node) {
    if (Array.isArray(node)) {
      var out = [];
      for (var i = 0; i < node.length; i++) {
        var el = node[i];
        if (isBadEntry(el)) { removed++; continue; }
        out.push(walk(el));
      }
      return out;
    }
    if (node && typeof node === 'object') {
      var res = {};
      for (var k in node) res[k] = walk(node[k]);
      return res;
    }
    return node;
  }

  var cleaned = walk(data);
  console.log('[twitter-app] removed ' + removed + ' entries from ' + $request.url.split('?')[0]);
  $done({ body: JSON.stringify(cleaned) });
})();
