// ==UserScript==
// @ScriptName        中国移动净化
// @Author            @ddgksf2013
// @WechatID          墨鱼手记
// @UpdateTime        2026-12-04
// @Version           V1.0.2

// ==/UserScript==



hostname = client.app.coc.10086.cn, apm.app.coc.10086.cn, ad.mcloud.139.com, fintech.12580life.com, ddgksf2013.top, dev.coc.10086.cn
^https:\/\/ddgksf2013\.top\/__qx_chinamobile_blank__\/(aigou|entertainment)(\?|$) url script-echo-response https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/dev\.coc\.10086\.cn\/coc3\/canvas\/rightsmarket-h5-canvas\/online\/home\?([^#]*&)?channelCode=P00000008211(&|$) url script-echo-response https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/init\/startInit url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/bottomNavigationService\/getNavigationInfo url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/init\/getNavigation url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/homePage\/getTopAreaList url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/myPageNew\/getMyPageNew url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/mypage\/getMyPageWaterFall url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/multipleInterfaces\/aggregationData url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/homepagePopup\/getSortInfo url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/dropsAdverService\/getDropsAdverNew url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/apm\.app\.coc\.10086\.cn\/biz-orange\/DN\/titleBar\/getMetaverse url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/DN\/explorePage\/getAdverListNew url script-response-body https://ddgksf2013.top/scripts/chinamobile.ads.js
^https:\/\/ad\.mcloud\.139\.com\/advertapi\/adv-filter\/adv-filter\/AdInfoFilter\/getAdInfos url script-response-body https://raw.githubusercontent.com/98kevinxiao/QuantumultX/main/javascript/chinamobile-jsonjq.js
^https:\/\/fintech\.12580life\.com\/fintech\/wallet\/v1\/floor\/banner url script-response-body https://raw.githubusercontent.com/98kevinxiao/QuantumultX/main/javascript/chinamobile-jsonjq.js
^https:\/\/fintech\.12580life\.com\/fintech\/wallet\/v1\/cornerContentQuery url script-response-body https://raw.githubusercontent.com/98kevinxiao/QuantumultX/main/javascript/chinamobile-jsonjq.js

