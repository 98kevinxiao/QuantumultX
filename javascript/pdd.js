// 拼多多去广告（圈X版，萱萱由 son.zhiaon.top 模块转换）
// 首页/个人中心/搜索/订单等接口清理 + 扫码取件页面处理
const url = $request.url;
let body = $response.body || "";

function delPath(obj, path) {
  let cur = obj;
  for (let i = 0; i < path.length - 1; i++) {
    if (!cur || typeof cur !== "object") return;
    cur = cur[path[i]];
  }
  if (cur && typeof cur === "object") delete cur[path[path.length - 1]];
}

function linkName(link) {
  if (!link) return "";
  const m = String(link).match(/([a-z0-9_]+\.html)/i);
  return m ? m[1].toLowerCase() : String(link).replace(/^\//, "").split(/[?#]/)[0].toLowerCase();
}

function cleanTabs(list) {
  if (!Array.isArray(list)) return list;
  const keep = ["index.html", "chat_list.html", "personal.html"];
  const filtered = list.filter(t => t && keep.includes(linkName(t.link || t.url || t.page_url || t.route)));
  return filtered.length >= 2 ? filtered : list;
}

if (/m\.pinduoduo\.net\/mdkd\/package\?from_app_scan/.test(url)) {
  // 扫码取件页面：移除商品推荐及弹窗（原脚本逻辑）
  const oldChunk = "https://pfile.pddpic.com/mdkd/mdkd/_next/static/chunks/9410-b8806e870a26db7d.js";
  const newChunk = "https://kelee.one/Resource/JavaScript/PinDuoDuo/9410-b8806e870a26db7d.js";
  body = body.split(oldChunk).join(newChunk);
  // remove gif container
  let pos = body.indexOf("index_gif-container");
  while (pos !== -1) {
    const open = body.lastIndexOf("<div", pos);
    if (open === -1) break;
    let i = open, depth = 0, end = -1;
    while (i < body.length) {
      const nextOpen = body.indexOf("<div", i);
      const nextClose = body.indexOf("</div>", i);
      if (nextClose === -1) break;
      if (nextOpen !== -1 && nextOpen < nextClose) { depth++; i = nextOpen + 4; }
      else { depth--; i = nextClose + 6; if (depth === 0) { end = i; break; } }
    }
    if (end === -1) break;
    body = body.slice(0, open) + body.slice(end);
    pos = body.indexOf("index_gif-container", open);
  }
  // trim __NEXT_DATA__
  const idPos = body.indexOf('id="__NEXT_DATA__"');
  if (idPos !== -1) {
    const tagStart = body.lastIndexOf("<script", idPos);
    const contentStart = tagStart === -1 ? -1 : body.indexOf(">", tagStart);
    const tagEnd = contentStart === -1 ? -1 : body.indexOf("</script>", contentStart);
    if (tagEnd !== -1) {
      try {
        const data = JSON.parse(body.slice(contentStart + 1, tagEnd));
        const sd = data && data.props && data.props.pageProps && data.props.pageProps.serverData;
        if (Array.isArray(sd)) {
          data.props.pageProps.serverData = sd.filter(item =>
            item && (item.key === "fastBindCMobilePreCheck" || item.key === "queryStationPackageInfo"));
        }
        body = body.slice(0, contentStart + 1) + JSON.stringify(data) + body.slice(tagEnd);
      } catch (e) {}
    }
  }
  $done({ body });
} else {
  try {
    const obj = JSON.parse(body);
    if (/\/api\/alexa\/homepage\/hub/.test(url)) {
      delPath(obj, ["result", "dy_module", "irregular_banner_dy"]);
      delPath(obj, ["result", "icon_set"]);
      delPath(obj, ["result", "search_bar_hot_query"]);
      const r = obj.result || {};
      if (r.bottom_tabs) r.bottom_tabs = cleanTabs(r.bottom_tabs);
      if (r.buffer_bottom_tabs) r.buffer_bottom_tabs = cleanTabs(r.buffer_bottom_tabs);
      if (Array.isArray(r.all_top_opts)) {
        r.all_top_opts = r.all_top_opts.map(o => {
          if (o && typeof o === "object") { delete o.selected_image; delete o.image; delete o.height; delete o.width; }
          return o;
        });
      }
    } else if (/\/search(\?|$)/.test(url)) {
      delPath(obj, ["expansion"]);
    } else if (/\/api\/philo\/personal\/hub/.test(url)) {
      delPath(obj, ["monthly_card_entrance"]);
      delPath(obj, ["personal_center_style_v2_vo"]);
      delPath(obj, ["icon_set", "icons"]);
      delPath(obj, ["icon_set", "top_personal_icons"]);
      delPath(obj, ["personal_banner"]);
    } else if (/\/api\/oak\/integration\/render/.test(url)) {
      delPath(obj, ["bottom_section_list"]);
      delPath(obj, ["ui", "bottom_section"]);
      delPath(obj, ["ui", "live_section", "float_info"]);
    } else if (/\/api\/caterham\/v3\/query\/order_detail_group/.test(url)) {
      delPath(obj, ["data", "goods_list"]);
    } else if (/\/api\/aristotle\/order_list_v4/.test(url)) {
      if (Array.isArray(obj.orders)) {
        obj.orders = obj.orders.map(o => {
          if (o && Array.isArray(o.order_buttons)) {
            o.order_buttons = o.order_buttons.map(b => { if (b) delete b.order_growth_tip; return b; });
          }
          return o;
        });
      }
    } else if (/\/order\//.test(url)) {
      delPath(obj, ["marketing_banner_vo"]);
      delPath(obj, ["shipping", "banner_above_recommend"]);
    }
    body = JSON.stringify(obj);
  } catch (e) {}
  $done({ body });
}
