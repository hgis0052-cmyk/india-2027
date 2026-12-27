/* ===== V8.1 內容深化（一）｜神祇關係圖（三相神、化身、濕婆家族、女神的面貌、太陽家族）
   常見的一種整理方式；不同教派（毗濕奴派、濕婆派、夏克提派）對誰是至高神、誰是誰的化身，理解不同。 */
const V81M_N={brahma:["梵天","kn:brahma"],vishnu:["毗濕奴","deity:vishnu"],shiva:["濕婆","deity:shiva"],saraswati:["辯才天女","deity:saraswati"],lakshmi:["拉克什米","deity:lakshmi"],parvati:["帕爾瓦蒂","deity:parvati"],
 vamana:["侏儒化身","myth:vamana"],rama:["羅摩","deity:rama"],krishna:["克里希納","deity:krishna"],hanuman:["哈奴曼","deity:hanuman"],
 ganesha:["甘尼許","deity:ganesha"],skanda:["室建陀","kn:skanda"],bhairava:["黑怖畏","deity:bhairava"],ganga:["恆河女神","deity:ganga"],
 durga:["杜爾迦","deity:durga"],kali:["迦梨","deity:kali"],annapurna:["安娜普爾納","deity:annapurna"],surya:["太陽神","deity:surya"]};
function v81MGo(k){ const n=V81M_N[k]; if(!n) return null; const t=n[1]; if(t.indexOf("deity:")===0) return DEITY_PAGES[t.slice(6)]?t:null; if(t.indexOf("myth:")===0) return MYTHS[t.slice(5)]?t:null; if(t.indexOf("kn:")===0){ const E=kdbBuild(); return E[t]?"ent:"+t:null; } return null; }
function v81MapSvg(){ const W=360; let s='<svg viewBox="0 0 '+W+' 700" role="img" aria-label="神祇關係圖（常見的一種整理）" style="width:100%;max-width:480px;height:auto;display:block;margin:0 auto;background:#FFF8EF;border-radius:12px">';
  const node=(k,x,y,fill)=>{ const go=v81MGo(k); const lab=V81M_N[k][0]; return '<g'+(go?' data-v74go="'+go+'" style="cursor:pointer" role="link" aria-label="'+lab+'"':'')+'>'+(go?'<rect x="'+(x-44)+'" y="'+(y-21)+'" width="88" height="42" fill="transparent"/>':'')+'<rect x="'+(x-42)+'" y="'+(y-15)+'" width="84" height="30" rx="15" fill="'+(fill||"#fff")+'" stroke="'+(go?"#165B45":"#C9A06B")+'" stroke-width="'+(go?1.8:1)+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="13" fill="#262626">'+lab+'</text></g>'; };
  const ln=(x1,y1,x2,y2,lab,dash)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="#B8AA96" stroke-width="1.5" fill="none"'+(dash?' stroke-dasharray="4 4"':'')+'/>'+(lab?'<text x="'+((x1+x2)/2+4)+'" y="'+((y1+y2)/2+4)+'" font-size="10.5" fill="#8A3A0B">'+lab+'</text>':'');
  const sec=(y,t)=>'<text x="12" y="'+y+'" font-size="12.5" font-weight="700" fill="#B54708">'+t+'</text>';
  s+=sec(22,"三相神與妻子");
  [[60,"brahma","saraswati"],[180,"vishnu","lakshmi"],[300,"shiva","parvati"]].forEach(([x,a,b])=>{ s+=ln(x,58,x,92,"妻子")+node(a,x,44,"#F3EEE6")+node(b,x,104); });
  s+=sec(150,"毗濕奴的化身與奉獻者");
  s+=ln(180,184,70,226)+ln(180,184,180,226)+ln(180,184,290,226)+node("vishnu",180,176,"#F3EEE6")+node("vamana",70,238)+node("rama",180,238)+node("krishna",290,238)+ln(180,253,180,282,"奉獻者")+node("hanuman",180,296);
  s+=sec(338,"濕婆的家族與形象");
  s+=ln(162,364,218,364)+'<text x="190" y="358" text-anchor="middle" font-size="10.5" fill="#8A3A0B">夫妻</text>'+ln(120,379,48,411,"化身")+ln(120,379,138,411,"髮髻承接",1)+ln(190,364,228,411,"兒子")+ln(190,364,314,411)+node("shiva",120,364,"#F3EEE6")+node("parvati",260,364,"#F3EEE6")+node("bhairava",48,426)+node("ganga",138,426)+node("ganesha",228,426)+node("skanda",314,426);
  s+=sec(474,"女神的不同面貌（夏克提）");
  s+=ln(180,508,70,550)+ln(180,508,180,550)+ln(180,508,290,550)+node("parvati",180,500,"#F3EEE6")+node("durga",70,562)+node("kali",180,562)+node("annapurna",290,562);
  s+=sec(606,"太陽神的家族");
  s+=node("surya",70,640,"#F3EEE6")+'<text x="124" y="636" font-size="12" fill="#262626">孩子：閻摩、亞穆納、沙尼、</text><text x="124" y="652" font-size="12" fill="#262626">摩奴、迦爾納、須羯哩婆</text>';
  return s+'</svg>'; }
function v81MapPage(){ const grp=(t,ks,note)=>'<h4>'+t+'</h4>'+(note?'<p class="muted" style="font-size:13px;margin:0 0 6px">'+note+'</p>':'')+'<div class="row">'+ks.map(k=>{ const go=v81MGo(k); return go?'<button class="ghost kn-link" data-v74go="'+go+'">'+esc(V81M_N[k][0])+'</button>':'<span class="tag">'+esc(V81M_N[k][0])+'</span>'; }).join("")+'</div>';
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag("dei")+' 神祇圖鑑</p><h2 style="margin:6px 0">神祇關係圖</h2><p style="line-height:1.85">這是常見的一種整理方式，方便旅途中快速對照。不同教派理解不同：毗濕奴派視毗濕奴為至高神，濕婆派視濕婆為至高神，夏克提派則認為一切神都是女神（夏克提）的顯現；「三相神分別負責創造、維持、毀滅」的說法也是較晚、較簡化的整理。</p></div>'
   +'<figure class="card illus" style="margin:0 0 10px">'+v81MapSvg()+'<figcaption class="muted" style="font-size:12px;margin-top:6px">原創示意圖。深色框可以點開深度頁或知識條目；虛線表示故事中的關係（恆河從天而降，濕婆以髮髻承接）；拜拉瓦是濕婆的忿怒形象，象頭神與室建陀是濕婆與帕爾瓦蒂的兒子。</figcaption></figure>'
   +'<div class="card">'+grp("三相神與妻子",["brahma","vishnu","shiva","saraswati","lakshmi","parvati"],"梵天在今天很少有獨立的神廟（普什卡是著名的例外）；他的地位在往世書中逐漸被毗濕奴與濕婆超越。")
   +grp("毗濕奴的化身與奉獻者",["vamana","rama","krishna","hanuman"],"十化身的清單各傳統不同；部分清單把佛陀列為第九化身，佛教並不接受這個說法。")
   +grp("濕婆的家族與形象",["shiva","parvati","ganesha","skanda","bhairava","ganga"],"室建陀在南印度稱穆魯甘，信仰非常興盛；恆河在一些往世書中是帕爾瓦蒂的姊妹。")
   +grp("女神的不同面貌",["durga","kali","annapurna","lakshmi","saraswati"],"在夏克提派看來，這些都是同一位大女神（Mahādevī）的不同面貌。")
   +grp("太陽神的家族",["surya"],"閻摩、沙尼、迦爾納等的故事見太陽神深度頁。")+'</div>'
   +'<div class="card"><h3>目前的深度頁</h3><p class="muted" style="font-size:13px">已完成 '+Object.keys(DEITY_PAGES).length+' 位（長期目標 60 位，之後分批補上）。</p><div class="row">'+Object.keys(DEITY_PAGES).map(k=>'<button class="ghost kn-link" data-v74go="deity:'+k+'">'+esc(DEITY_PAGES[k].zh)+'</button>').join("")+'</div></div>'; }
(function(){ const fV=v74Render; v74Render=function(){ if(v74View==="v81:deitymap") return v81MapPage(); return fV(); };
  const fI=v74Index; v74Index=function(t){ const h=fI(t); if(t!=="dei") return h; const i=h.indexOf('<div class="card">',h.indexOf('v81r-bar')>-1?h.indexOf('</div>',h.indexOf('v81r-bar'))+6:0); const btn='<div class="card"><div class="row"><button class="primary" data-v74go="v81:deitymap">神祇關係圖</button><span class="muted" style="font-size:13px">三相神、化身、濕婆家族與女神的面貌</span></div></div>'; return i<0?btn+h:h.slice(0,i)+btn+h.slice(i); };
  const fD=v74DeityPage; v74DeityPage=function(id){ const h=fD(id); return h.replace('<div class="card"><h3>延伸閱讀</h3>','<div class="card"><h3>延伸閱讀</h3><div class="row"><button class="kn-link" data-v74go="v81:deitymap">神祇關係圖</button></div>'); }; })();
