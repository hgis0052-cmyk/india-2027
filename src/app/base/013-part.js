/* =========================================================
   占星繪圖：西洋圓形星盤、雙環行運盤、北印度菱形盤、南印度方格盤
   所有位置皆來自 ASTRO（標準星曆計算），不在此處猜測。
   ========================================================= */
const SIGN_ZH=["牡羊","金牛","雙子","巨蟹","獅子","處女","天秤","天蠍","射手","摩羯","水瓶","雙魚"];
const PLANET_CH={"太陽":"日","月亮":"月","水星":"水","金星":"金","火星":"火","木星":"木","土星":"土","天王星":"天","海王星":"海","冥王星":"冥","北交點":"北","南交點":"南"};
function signIdx(name){ return SIGN_ZH.indexOf(name); }
function angleFor(lon, ascLon){ return ((lon - ascLon + 180) % 360 + 360) % 360; }
function ptOn(cx,cy,r,lon,ascLon){
  const a=angleFor(lon,ascLon)*Math.PI/180;
  return [cx + r*Math.cos(a), cy - r*Math.sin(a)];
}
/* 西洋圓形星盤：ascLon 為上升點黃道經度（左側為上升）；rings 可含 transit */
/* 相位計算（幾何，僅作學習參考）：ASP_DEF 為 [名稱, 角度, 預設容許度] */
const ASP_DEF=[["合",0,6],["六分",60,4],["四分",90,5],["三分",120,5],["對分",180,5]];
const ASP_COLOR={"合":"#8a6d1f","六分":"#2b6e8a","三分":"#2f6b3f","四分":"#b5523b","對分":"#b5523b"};
function angDiff(a,b){ return Math.abs(((a-b)%360+540)%360-180); }
function aspectsBetween(A,B,opt){
  const orb=(opt&&opt.orb)||null, self=!!(opt&&opt.self), out=[];
  const ka=Object.keys(A), kb=Object.keys(B);
  ka.forEach((x,i)=>{ kb.forEach((y,j)=>{
    if(self && j<=i) return;
    if(!self && x===y && A===B) return;
    const d=angDiff(A[x],B[y]);
    ASP_DEF.forEach(([t,ang,def])=>{
      const lim=orb!==null?orb:def;
      if(Math.abs(d-ang)<=lim) out.push({t:t,a:A[x],b:B[y],ka:x,kb:y,o:Math.abs(d-ang)});
    });
  });});
  return out;
}
function aspectLegendHtml(){
  return '<p class="muted" style="font-size:12px">相位線：'+ASP_DEF.map(([t])=>'<span class="ink-c" style="color:'+ASP_COLOR[t]+';--c:'+ASP_COLOR[t]+';font-weight:700">'+t+'</span>').join('　')+'（幾何容許度內顯示，僅作學習參考）</p>';
}
function wheelSvg(opt){
  const cx=210, cy=210, R=200;
  const asc=opt.ascLon||0;
  let s='<svg viewBox="0 0 420 420" role="img" aria-label="'+esc(opt.label||"星盤")+'" style="width:100%;max-width:460px;height:auto;color:var(--text)">';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="var(--card)" stroke="var(--gold)" stroke-width="1.5"/>';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="165" fill="none" stroke="var(--gold)" stroke-width="1"/>';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="60" fill="none" stroke="var(--line)" stroke-width="1"/>';
  // 星座扇區與符號
  for(let k=0;k<12;k++){
    const l0=k*30;
    const p1=ptOn(cx,cy,R,l0,asc), p2=ptOn(cx,cy,165,l0,asc);
    s+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="var(--gold)" stroke-width="0.8"/>';
    const lm=ptOn(cx,cy,182,l0+15,asc);
    s+='<text x="'+lm[0]+'" y="'+(lm[1]+4)+'" font-size="11" text-anchor="middle" fill="var(--text)">'+SIGN_ZH[k]+'</text>';
  }
  // 宮位線（Placidus）
  if(opt.cusps){
    opt.cusps.forEach((c,i)=>{
      const p1=ptOn(cx,cy,60,c,asc), p2=ptOn(cx,cy,165,c,asc);
      s+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="var(--peacock)" stroke-width="'+(i===0||i===6?1.6:0.8)+'" stroke-dasharray="'+(i===0||i===6?'0':'4 3')+'"/>';
      const lp=ptOn(cx,cy,48,c+15,asc);
      s+='<text x="'+lp[0]+'" y="'+(lp[1]+3)+'" font-size="9" text-anchor="middle" fill="var(--warm)">'+(i+1)+'</text>';
    });
  }
  // 相位線（內側，位於本命行星環之內）
  if(opt.aspects){
    opt.aspects.forEach(x=>{
      const p1=ptOn(cx,cy,92,x.a,asc), p2=ptOn(cx,cy,92,x.b,asc);
      const dash=(x.t==='四分'||x.t==='對分')?' stroke-dasharray="3 2"':'';
      s+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="'+ASP_COLOR[x.t]+'" stroke-width="1" stroke-opacity=".75"'+dash+'><title>'+esc(x.ka)+' '+esc(x.t)+' '+esc(x.kb)+'（容許度 '+x.o.toFixed(1)+'°）</title></line>';
    });
  }
  // 外環（行運）
  if(opt.outer){
    Object.entries(opt.outer).forEach(([k,lon])=>{
      const ch=PLANET_CH[k]||k; const p=ptOn(cx,cy,150,lon,asc);
      s+='<text x="'+p[0]+'" y="'+(p[1]+4)+'" font-size="13" text-anchor="middle" fill="var(--gold)" font-weight="700"><title>行運：'+esc(k)+' '+(Math.round((lon%30)*10)/10)+'°</title>'+ch+'</text>';
    });
  }
  // 內環（本命）
  if(opt.planets){
    Object.entries(opt.planets).forEach(([k,lon])=>{
      const ch=PLANET_CH[k]||k; const p=ptOn(cx,cy,opt.outer?105:112,lon,asc);
      s+='<text x="'+p[0]+'" y="'+(p[1]+5)+'" font-size="14" text-anchor="middle" fill="var(--forest)" font-weight="700"><title>'+esc(k)+' '+(Math.round((lon%30)*10)/10)+'°</title>'+ch+'</text>';
    });
  }
  // 上升標記
  const ap=ptOn(cx,cy,R+8,asc,asc);
  s+='<text x="'+(ap[0]-12)+'" y="'+(ap[1]+4)+'" font-size="11" fill="var(--peacock)" font-weight="700">ASC</text>';
  s+='</svg>';
  return s;
}
/* 北印度菱形盤（Lagna 固定在第 1 宮，依恆星黃道整宮制） */
function northIndianSvg(ascSignIdx, planetSignIdx){
  // 區域多邊形（以 400×400 座標）
  const regions=[
    [[200,100],[100,100],[200,200],[300,100]],           // H1 上方菱形
    [[200,0],[300,100],[200,0]].slice(0,0).concat([[200,0],[100,100],[100,0]]).slice(0,0).concat([[200,0],[100,100],[0,0]]).slice(0,0).concat([[200,0],[300,100],[400,0]]), // placeholder replaced below
  ];
  // 以明確定義取代上方占位
  const poly = [
    [[200,0],[300,100],[200,200],[100,100]],           // 1 上
    [[0,0],[200,0],[100,100]],                          // 2
    [[0,0],[100,100],[0,200]],                          // 3
    [[100,100],[200,200],[100,300],[0,200]],            // 4 左中菱形（含中心菱形左側）
    [[0,200],[100,300],[0,400]],                        // 5
    [[0,400],[100,300],[200,400]],                      // 6
    [[100,300],[200,200],[300,300],[200,400]],          // 7 下
    [[200,400],[300,300],[400,400]],                    // 8
    [[400,400],[300,300],[400,200]],                    // 9
    [[300,300],[200,200],[300,100],[400,200]],          // 10 右
    [[400,200],[300,100],[400,0]],                      // 11
    [[400,0],[300,100],[200,0]]                         // 12
  ];
  const houseSign=[]; for(let h=0;h<12;h++) houseSign.push((ascSignIdx+h)%12);
  let s='<svg viewBox="0 0 400 400" role="img" aria-label="北印度菱形命盤" style="width:100%;max-width:360px;height:auto;color:var(--text)">';
  s+='<rect x="0" y="0" width="400" height="400" fill="var(--card)" stroke="var(--gold)" stroke-width="1.5"/>';
  s+='<line x1="0" y1="0" x2="400" y2="400" stroke="var(--gold)"/><line x1="400" y1="0" x2="0" y2="400" stroke="var(--gold)"/>';
  s+='<polygon points="200,0 400,200 200,400 0,200" fill="none" stroke="var(--gold)"/>';
  poly.forEach((pts,h)=>{
    const cxp=pts.reduce((a,p)=>a+p[0],0)/pts.length, cyp=pts.reduce((a,p)=>a+p[1],0)/pts.length;
    const sign=houseSign[h]; const pl=Object.entries(planetSignIdx||{}).filter(([k,v])=>v===sign).map(([k])=>PLANET_CH[k]||k).join(" ");
    s+='<text x="'+cxp+'" y="'+(cyp-6)+'" font-size="10" text-anchor="middle" fill="var(--warm)">'+(h+1)+'・'+SIGN_ZH[sign]+(h===0?' ASC':'')+'</text>';
    s+='<text x="'+cxp+'" y="'+(cyp+12)+'" font-size="13" text-anchor="middle" fill="var(--forest)" font-weight="700">'+esc(pl)+'</text>';
  });
  s+='</svg>';
  return s;
}
/* 南印度方格盤（固定星座位置） */
function southIndianSvg(ascSignIdx, planetSignIdx){
  const grid=[[11,0,1,2],[10,null,null,3],[9,null,null,4],[8,7,6,5]];
  let s='<svg viewBox="0 0 400 400" role="img" aria-label="南印度方格命盤" style="width:100%;max-width:360px;height:auto;color:var(--text)">';
  s+='<rect x="0" y="0" width="400" height="400" fill="var(--card)" stroke="var(--gold)" stroke-width="1.5"/>';
  for(let r=0;r<4;r++) for(let c=0;c<4;c++){
    const sign=grid[r][c];
    const x=c*100, y=r*100;
    s+='<rect x="'+x+'" y="'+y+'" width="100" height="100" fill="none" stroke="var(--gold)"/>';
    if(sign===null) continue;
    const pl=Object.entries(planetSignIdx||{}).filter(([k,v])=>v===sign).map(([k])=>PLANET_CH[k]||k).join(" ");
    s+='<text x="'+(x+50)+'" y="'+(y+18)+'" font-size="11" text-anchor="middle" fill="var(--warm)">'+SIGN_ZH[sign]+(sign===ascSignIdx?' ↑ASC':'')+'</text>';
    s+='<text x="'+(x+50)+'" y="'+(y+60)+'" font-size="14" text-anchor="middle" fill="var(--forest)" font-weight="700">'+esc(pl)+'</text>';
  }
  s+='<text x="200" y="215" font-size="12" text-anchor="middle" fill="var(--warm)">恆星黃道（Lahiri）</text>';
  s+='<text x="200" y="232" font-size="11" text-anchor="middle" fill="var(--warm)">南印度方格：星座位置固定</text>';
  s+='</svg>';
  return s;
}

