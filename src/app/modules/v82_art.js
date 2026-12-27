/* ===== V8.1 第五批：全站美術統一（色票、圓角、按鈕高度、陰影）＋果阿海洋插畫 ===== */
/* 圓角系統：按鈕 12px、標籤與膠囊按鈕 999px、內層區塊 14px、磚塊入口 16px、卡片 18px */
const V82_GOA_BANNER='<svg class="v82-goa-ban" viewBox="0 0 360 110" role="img" aria-label="原創插畫：果阿的海、椰子樹與夕陽">'
 +'<defs><linearGradient id="v82gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDEBD3"/><stop offset=".7" stop-color="#F9C99A"/><stop offset="1" stop-color="#F3B07A"/></linearGradient>'
 +'<linearGradient id="v82gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC3BA"/><stop offset="1" stop-color="#3F8C86"/></linearGradient>'
 +'<filter id="v82gf" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.5"/></filter></defs>'
 +'<g filter="url(#v82gf)"><rect width="360" height="72" fill="url(#v82gs)"/><circle cx="232" cy="66" r="30" fill="#E7AB45" opacity=".35"/><circle cx="232" cy="68" r="19" fill="#E9913D" opacity=".85"/>'
 +'<path d="M0 66 Q90 60 180 66 T360 64 V110 H0Z" fill="url(#v82gw)"/>'
 +'<path d="M0 92 Q60 84 120 92 T240 90 T360 92 V110 H0Z" fill="#F3E2C4"/>'
 +'<path d="M150 74 Q170 72 190 74 M210 78 Q232 76 254 78 M40 80 Q62 78 84 80 M276 72 Q300 70 324 72" stroke="#FFF8EF" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>'
 +'<path d="M232 69 L232 74" stroke="#FCE2B8" stroke-width="6" opacity=".55"/></g>'
 +'<g fill="none" stroke="#165B45" stroke-linecap="round" opacity=".9"><path d="M58 96 Q62 60 52 30" stroke-width="4"/><path d="M52 30 Q34 22 18 34 M52 30 Q40 12 22 12 M52 30 Q62 10 82 14 M52 30 Q72 24 88 38 M52 30 Q56 46 70 54" stroke-width="3"/>'
 +'<path d="M316 98 Q318 72 310 50" stroke-width="3.2"/><path d="M310 50 Q296 44 284 52 M310 50 Q302 36 288 36 M310 50 Q318 34 334 38 M310 50 Q326 48 338 58" stroke-width="2.4"/></g>'
 +'<g fill="#165B45" opacity=".75"><path d="M0 110 Q8 86 30 84 Q24 96 34 104 Q18 104 12 110Z"/><path d="M360 110 Q350 92 334 92 Q340 102 330 110Z"/></g>'
 +'<g fill="#262626" opacity=".55"><circle cx="196" cy="88" r="2.2"/><path d="M196 90 L195 97 M196 90 L197 97" stroke="#262626" stroke-width="1.4"/><circle cx="203" cy="88" r="2.2"/><path d="M203 90 L202 97 M203 90 L204 97" stroke="#262626" stroke-width="1.4"/></g></svg>';
function v82IsGoaHome(){ try{ return !!document.querySelector("#v-home .v81h-goa"); }catch(e){ return false; } }
(function(){
  const css=document.createElement("style"); css.id="v82ArtCss";
  css.textContent=
  /* 卡片：去掉陰影，邊框改成更淡的一條線 */
   '.card{box-shadow:none;border-color:rgba(38,38,38,.08)}body.dark .card{border-color:rgba(255,255,255,.08)}'
  /* 知識標籤一律膠囊形，至少 40px 高，方便手指點 */
  +'button.kn-link,button[data-knx],button[data-v74ent],button[data-knshow],button[data-kngo],button[data-v80expf]{min-height:40px;border-radius:999px;padding:6px 14px;font-size:14px;line-height:1.3}'
  /* 返回、學習首頁、收藏、最近瀏覽等導覽膠囊 */
  +'button[data-v74back],button[data-v74home],button[data-v81fav],button[data-v81rp],button[data-v80go].ghost,.v81x-arr{border-radius:999px}'
  +'button[data-v81xd],button[data-fav-slot]{min-height:40px}'
  /* 輪播圓點：28px 觸控範圍，看起來仍是小圓點 */
  +'.v80-dots{gap:2px}.v80-dots button{flex:0 0 28px;width:28px;height:28px;border:0;background:transparent;position:relative}.v80-dots button::before{content:"";position:absolute;left:9px;top:9px;width:10px;height:10px;border-radius:50%;border:1.5px solid #B54708;box-sizing:border-box}.v80-dots button[aria-current="true"]{background:transparent}.v80-dots button[aria-current="true"]::before{background:#B54708}'
  /* 封面照片：攝影者標示移到右上角，不再壓到地點標題 */
  +'.v85-slcr{top:8px;bottom:auto;max-width:62%}.v80-cap{max-width:calc(100% - 20px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  /* 待辦項目名稱：加高觸控範圍 */
  +'.v81-nm{min-height:32px}'
  /* 最近瀏覽：膠囊與卡片內文對齊 */
  +'.v81-recent{padding:2px 16px 10px;scroll-padding-left:16px}.v81-recent button{border-radius:999px}'
  /* 果阿度假：海洋、椰林、夕陽橫幅 */
  +'.v81h-goa .v82-goa-ban{display:block;width:calc(100% + 32px);margin:-16px -16px 10px;height:auto;border-radius:18px 18px 0 0}.v81h-goa svg.bg{display:none}'
  +'body.dark .v81h-goa .v82-goa-ban{opacity:.82}'
  /* 深色模式：膠囊與圓點 */
  +'body.dark .v80-dots button::before{border-color:#E7AB45}body.dark .v80-dots button[aria-current="true"]::before{background:#E7AB45}';
  document.head.appendChild(css);
  const fS=v81Summary; v81Summary=function(){ const h=fS.apply(this,arguments); if(h.indexOf("v81h-goa")<0) return h; return h.replace(/(<section class="v81h-sum v81h-goa"[^>]*>)/,"$1"+V82_GOA_BANNER); };
})();
