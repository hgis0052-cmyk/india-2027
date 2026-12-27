/* ===== V8.3 第一批｜全站設計系統（Design System）
   原則：維持印度文明色系（森林綠、番紅、金），統一色彩、字級、行距、卡片、按鈕、表單、彈出視窗、底部選單與深淺色模式。
   只統一共用元件的外觀，不改任何資料與功能。各功能自己的插畫風格保留。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u83DS">'
 /* 色彩與尺寸代號（token）：之後新的介面一律使用這一組 */
 +':root{--ds-brand:#165B45;--ds-accent:#B54708;--ds-gold:#E7AB45;--ds-ink:#262626;--ds-ink2:#6B5F52;--ds-line:#EFE4D2;--ds-surface:#FFFFFF;--ds-surface2:#FFF8EF;--ds-tint:#FDF1E1;--ds-bg:#FFF8EF;--ds-ok:#2E7D32;--ds-warn:#B26A00;--ds-bad:#B3261E;'
 +'--ds-r-s:12px;--ds-r-m:16px;--ds-r-l:20px;--ds-gap:12px;--ds-fs-xs:12px;--ds-fs-s:13px;--ds-fs-b:16px;--ds-fs-m:17px;--ds-fs-l:20px;--ds-fs-xl:24px;--ds-lh:1.7;'
 +'--line:#EFE4D2;--warm:#6B5F52;--radius:20px}'
 +'body.dark{--ds-ink:#EDE6D6;--ds-ink2:#BFB2A0;--ds-line:#2C3D38;--ds-surface:#1B2B27;--ds-surface2:#22352F;--ds-tint:#24302B;--ds-bg:#121E1B;--line:#2C3D38;--warm:#BFB2A0}'
 /* 字級與行距：標題、內文、說明文字三層 */
 +'body{line-height:1.65}h2{font-size:22px;line-height:1.35;letter-spacing:.01em}h3{font-size:17px;line-height:1.4}'
 +'.card p,.card li{line-height:var(--ds-lh)}.muted{color:var(--ds-ink2)}'
 /* 卡片：統一圓角、細框、不用陰影 */
 +'.card{border-radius:var(--ds-r-l);border-color:var(--ds-line);box-shadow:none}'
 /* 按鈕：主要（番紅）、次要（白底細框）、文字按鈕；觸控至少 44px；鍵盤焦點清楚 */
 +'button{border-radius:14px;border-color:var(--ds-line)}button.primary{background:var(--ds-accent);border-color:var(--ds-accent);color:#fff;font-weight:600}'
 +'button.ghost{background:transparent;border-color:var(--ds-line)}button:disabled{opacity:.5;cursor:not-allowed}'
 +'button:focus-visible,a:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--ds-brand);outline-offset:2px}'
 +'body.dark button:focus-visible,body.dark a:focus-visible,body.dark summary:focus-visible,body.dark select:focus-visible,body.dark input:focus-visible,body.dark textarea:focus-visible{outline-color:var(--ds-gold)}'
 /* 表單：圓角一致；iPhone 上小於 16px 的輸入框會自動放大畫面，所以一律至少 16px */
 +'input,select,textarea{border-radius:var(--ds-r-s);border-color:var(--ds-line);background:var(--ds-surface);font-size:max(16px,1em)}'
 +'.bst textarea,.v81f-dn select,.v81h-modesel,.u83-mode,.u83-date{font-size:16px}'
 +'input[type=checkbox],input[type=radio]{accent-color:var(--ds-brand)}'
 /* 摺疊區塊：標題列至少 44px，好點 */
 +'summary{min-height:44px}'
 /* 標籤（tag） */
 +'.tag{border-color:var(--ds-gold);border-radius:999px}'
 /* 彈出視窗（底部面板）：統一圓角與把手 */
 +'#v81Sheet>div,#v81Sheet .v81-sheet,#v81Sheet [role=dialog]{border-radius:var(--ds-r-l) var(--ds-r-l) 0 0}'
 /* 底部選單：目前所在頁面用綠色字＋上方細條標示 */
 +'nav.bottom{border-top-color:var(--ds-line)}nav.bottom button{position:relative}'
 +'nav.bottom button.on,nav.bottom button[aria-current="page"]{color:var(--ds-brand);background:transparent;font-weight:700}'
 +'nav.bottom button.on::before,nav.bottom button[aria-current="page"]::before{content:"";position:absolute;left:28%;right:28%;top:0;height:3px;border-radius:0 0 3px 3px;background:var(--ds-accent)}'
 +'body.dark nav.bottom button.on,body.dark nav.bottom button[aria-current="page"]{color:var(--ds-gold)}'
 /* 頂部標題列：單行、較矮，把空間留給內容（窄螢幕只顯示品牌名） */
 +'header.top{padding-top:calc(6px + env(safe-area-inset-top));padding-bottom:6px;align-items:center}header.top .brand{flex:1;min-width:0;font-size:17px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 +'header.top button{min-height:44px;min-width:44px;padding:6px 10px}@media(max-width:520px){header.top .brand small,header.top .brand .b2{display:none}}'
 /* 圖片：不超出容器 */
 +'img{max-width:100%}'
 /* 統一的區段標題（首頁與各中心共用） */
 +'.ds-sec{display:flex;align-items:center;gap:10px;margin:6px 2px 10px}.ds-sec h2{margin:0;font-size:18px}.ds-sec span{flex:1;height:1px;background:var(--ds-line)}.ds-sec a,.ds-sec button.link{flex:none;font-size:14px;color:var(--ds-accent);background:none;border:0;min-height:44px;padding:0 4px}'
 +'body.dark .ds-sec a,body.dark .ds-sec button.link{color:var(--ds-gold)}'
 /* 統一的清單列（首頁重點、行前、今日都用） */
 +'.ds-list{display:flex;flex-direction:column;border:1px solid var(--ds-line);border-radius:var(--ds-r-l);background:var(--ds-surface);overflow:hidden}'
 +'.ds-row{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;border:0;border-radius:0;background:transparent;text-align:left;color:var(--ds-ink);font-size:15px;line-height:1.45}'
 +'.ds-row+.ds-row{border-top:1px solid var(--ds-line)}.ds-row .ic{flex:none;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:var(--ds-tint);font-size:15px;font-weight:700;color:var(--ds-accent)}'
 +'.ds-row .tx{flex:1;min-width:0}.ds-row .tx small{display:block;color:var(--ds-ink2);font-size:13px;margin-top:1px}.ds-row .ar{flex:none;color:var(--ds-ink2);font-size:18px}'
 +'.ds-row .due{flex:none;font-size:13px;color:var(--ds-ink2);white-space:nowrap}.ds-row .due.late{color:var(--ds-bad);font-weight:700}.ds-row .due.soon{color:var(--ds-warn);font-weight:700}'
 +'body.dark .ds-row .due.late{color:#FF8A80}body.dark .ds-row .due.soon{color:#FFB74D}'
 +'</style>');
(function(){ try{ const b=document.querySelector('header.top .brand'); if(b&&!b.querySelector('.b1')){ const sm=b.querySelector('small'); const t=b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:''; const m=t.match(/^(\S+)(\s.*)$/); if(m){ b.firstChild.remove(); b.insertAdjacentHTML('afterbegin','<span class="b1">'+m[1]+'</span><span class="b2">'+m[2]+'</span>'); } } }catch(e){} })();
