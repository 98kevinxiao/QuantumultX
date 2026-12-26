// 贴吧我的页精简（萱萱）
(function(){
  let obj; try{ obj=JSON.parse($response.body); }catch(e){ $done({}); return; }
  delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab;
  delete obj.recom_naws_list; delete obj.namoaixud_entry; delete obj.uc_card;
  const badName=["兑换商城","印记中心","去赚贴贝","度小满钱包","游戏专区","游戏大厅","下载管理","限时送240天贴吧SVIP"];
  const badType={commerce:1,banner:1,game:1};
  function clean(o){
    if(Array.isArray(o)){
      for(let i=o.length-1;i>=0;i--){
        const v=o[i];
        if(v && typeof v==="object" && (badType[v.type] || badName.includes(v.name) || badName.includes(v.title) || (v.name||"").includes("贴贝") || (v.title||"").includes("度小满"))) o.splice(i,1);
        else clean(v);
      }
    } else if(o && typeof o==="object"){
      for(const k in o){
        if(badType[k]) delete o[k]; else clean(o[k]);
      }
    }
  }
  clean(obj.zone_info); clean(obj.custom_grid);
  $done({body: JSON.stringify(obj)});
})();
