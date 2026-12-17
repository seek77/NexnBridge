// Before/After 주석 이미지 생성기 (매일 디자인 리포트용)
// 사용: node scripts/design-radar/annotate.cjs <spec.json> <출력폴더>
// spec: { page, setup, subtitle?, screens:[{ n, title, open, css, js, notes:[[selector, 제목, 설명], ...] }] }
// 결과: <n>-before.png, <n>-after.png, <n>-annotated.png (오른쪽 빨간 메모 + 화살표, BEFORE 썸네일)
const { chromium } = require('playwright');
const fs = require('fs');

const SPEC = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const S = SPEC.screens;
const OUT2 = process.argv[3] || '.'; fs.mkdirSync(OUT2, { recursive: true }); // page 경로는 spec 파일 위치 기준

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(/^https?:/.test(SPEC.page) ? SPEC.page : 'file://' + require('path').resolve(require('path').dirname(process.argv[2]), SPEC.page)); // 홈페이지는 루트 경로(/assets/...)라 http://localhost 로 띄워서 page에 URL을 넣는다 await p.waitForTimeout(800);
  if (SPEC.setup) await p.evaluate((c) => eval(c), SPEC.setup); await p.waitForTimeout(1800);
  let NUM = 0; const INDEX = []; // 번호는 모든 이미지에 걸쳐 1부터 연속 (소통용: "1 8 15번 적용")
  for (const s of S) {
    await p.evaluate((c)=>eval(c), s.open); await p.waitForTimeout(1200);
    const before = (await p.screenshot()).toString('base64');
    const st = await p.addStyleTag({content:s.css});
    if (s.js) await p.evaluate((c)=>eval(c), s.js);
    await p.waitForTimeout(500);
    const rects = await p.evaluate((sels)=>sels.map(q=>{const e=document.querySelector(q);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:Math.min(r.height,880-r.y)}}), s.notes.map(n=>n[0]));
    const shot = await p.screenshot(); fs.writeFileSync(`${OUT2}/${s.n}-after.png`, shot);
    fs.writeFileSync(`${OUT2}/${s.n}-before.png`, Buffer.from(before,'base64'));
    // composite
    const G=520, W=1440+G, H=980;
    const memoY0 = 420, step = (H-memoY0-20)/s.notes.length;
    let boxes='', memos='', arrows='';
    s.notes.forEach((n,i)=>{ const k=NUM+i+1; INDEX.push(`${k}. [${s.title}] ${n[1]} - ${n[2]}`); const r=rects[i]; if(!r) return;
      boxes+=`<div style="position:absolute;left:${r.x-6}px;top:${r.y+80-6}px;width:${r.w+12}px;height:${r.h+12}px;border:3px dashed #E01E1E;border-radius:6px"></div><div class="num" style="left:${r.x-20}px;top:${r.y+80-20}px">${k}</div>`;
      const my = memoY0 + i*step;
      memos+=`<div class="memo" style="top:${my}px"><div class="mh"><span class="num s">${k}</span>${n[1]}</div><div class="mb">${n[2]}</div></div>`;
      arrows+=`<line x1="${1440+22}" y1="${my+18}" x2="${r.x+r.w+8}" y2="${Math.max(r.y+80+12, Math.min(r.y+80+r.h/2, r.y+80+r.h-12))}" stroke="#E01E1E" stroke-width="3" marker-end="url(#a)"/>`; });
    const html=`<html><head><style>body{margin:0;width:${W}px;height:${H}px;position:relative;font-family:sans-serif;background:#fff}
    .hd{position:absolute;left:0;top:0;width:${W}px;height:80px;background:#1E293B;color:#fff;display:flex;align-items:center;padding:0 28px;box-sizing:border-box;font-size:24px;font-weight:700;gap:16px}
    .hd small{font-size:15px;font-weight:400;color:#CBD5E1}
    .num{position:absolute;width:34px;height:34px;border-radius:50%;background:#E01E1E;color:#fff;font:700 18px sans-serif;display:flex;align-items:center;justify-content:center;z-index:3}
    .num.s{position:static;width:26px;height:26px;font-size:14px;flex:none}
    .gut{position:absolute;left:1440px;top:80px;width:${G}px;height:${H-80}px;background:#FFF5F5;border-left:2px solid #E01E1E}
    .memo{position:absolute;left:${1440+40}px;width:${G-60}px;background:#fff;border:2px solid #E01E1E;border-radius:8px;padding:10px 14px;box-sizing:border-box;z-index:3}
    .mh{display:flex;gap:8px;align-items:center;color:#C00;font-weight:700;font-size:17px}.mb{margin-top:6px;font-size:14px;line-height:1.55;color:#7F1D1D}
    .bf{position:absolute;left:${1440+40}px;top:112px;width:${G-60}px}.bf img{width:100%;border:1px solid #999}.bf b{color:#C00;font-size:15px}
    svg{position:absolute;left:0;top:0;z-index:2}</style></head><body>
    <div class="hd">NexFlow · ${s.title} <small>${SPEC.subtitle||'Anti-AI 디자인 적용 예시 (After)'}  |  빨간 번호 = 바뀐 곳</small></div>
    <img src="data:image/png;base64,${shot.toString('base64')}" style="position:absolute;left:0;top:80px;width:1440px">
    <div class="gut"></div><div class="bf"><b>BEFORE (현재 화면)</b><img src="data:image/png;base64,${before}"></div>
    ${boxes}${memos}<svg width="${W}" height="${H}"><defs><marker id="a" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#E01E1E"/></marker></defs>${arrows}</svg></body></html>`;
    const q = await b.newPage({ viewport:{width:W,height:H}, deviceScaleFactor:1 });
    await q.setContent(html); await q.waitForTimeout(300);
    await q.screenshot({ path:`${OUT2}/${s.n}-annotated.png` }); await q.close();
    await st.evaluate(e=>e.remove());
    NUM += s.notes.length;
    console.log(s.n, JSON.stringify(rects.map(r=>r&&[r.x|0,r.y|0,r.w|0,r.h|0])));
  }
  fs.writeFileSync(`${OUT2}/index.txt`, INDEX.join('\n') + '\n');
  console.log(INDEX.join('\n'));
  await b.close();
})();
