/*! Third-party notices: /assets/psi/THIRD-PARTY-NOTICES.txt */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useReducedMotion } from 'motion/react';
import SpotlightCard from './SpotlightCard.jsx';
import SupplyProposals from './SupplyProposals.jsx';
import { products, plans, net, rules, evaluate, relations, unitMargin } from './model.mjs';

const defaults = { allowOvertime: true, requireLaunch: false, hourCost: 40 };
const base = evaluate(plans[0], defaults);
const steps = ['주별 결품 예측', '판단 기준 탐색', '우선순위·손익 비교'];
const won = n => n.toLocaleString('ko-KR') + '만 원';

function Next({ children, onClick }) {
  return <button className="next-action" onClick={onClick}>{children}<span aria-hidden="true">→</span></button>;
}

function Projection({ next }) {
  const [sku, setSku] = useState(0);
  const p = products[sku];
  const item = base.items[sku];
  const reduced = useReducedMotion();
  return <div className="workspace">
    <div className="map-pane"><div className="pane-label">생산 · 판매 · 재고</div><h3>두 제품 모두 2주차에 부족합니다</h3>
      <table className="psi-table"><caption>주별 PSI · 단위 개</caption><thead><tr><th>제품 / 주</th><th>기초</th><th>생산</th><th>수요</th><th>기말 가용¹</th></tr></thead>
        <tbody>{products.flatMap((p,i) => [
          <tr key={p.id+'1'}><th>{p.id} · 1주</th><td>{p.opening}</td><td>{p.priorProduction}</td><td>{p.priorSales}</td><td>{net(p)}</td></tr>,
          <tr className="risk-row" key={p.id+'2'}><th>{p.id} · 2주</th><td>{net(p)}</td><td>{plans[0].production[i]}</td><td>{p.demand}</td><td>−{base.items[i].shortage}</td></tr>
        ])}</tbody>
      </table><p className="micro">¹ 기초 재고 + 생산 − 수요. 음수는 미충족 수요를 뜻합니다.</p>
    </div>
    <div className="scene-body"><div className="pane-label">Data Foundation / 확정 주문과 생산계획</div><h3>어느 고객에게 몇 개가 부족할까요?</h3>
      <div className="switches" role="group" aria-label="분석 제품">{products.map((p,i)=><button key={p.id} aria-pressed={sku===i} onClick={()=>setSku(i)}>{p.title}</button>)}</div>
      <p>{p.customer}의 주문 {p.demand}개 중 <strong>{item.shipped}개</strong>를 출하할 수 있습니다.</p>
      <div className="bar" aria-hidden="true"><motion.div initial={false} animate={{width:item.shipped/p.demand*100+'%'}} transition={{duration:reduced?0:.45}} /></div>
      <div className="bar-legend"><span>공급 {item.shipped}개</span><strong>부족 {item.shortage}개</strong></div>
      <p className="reason">두 제품이 L1의 정규 8시간을 공유합니다. 한쪽에 더 배정하면 다른 쪽의 생산량도 바뀝니다.</p>
      <Next onClick={next}>배정에 적용할 기준 찾기</Next>
    </div>
  </div>;
}

function Knowledge({ next }) {
  const [index,setIndex] = useState(0);
  const r = relations[index];
  const reduced = useReducedMotion();
  return <div className="workspace"><div className="map-pane">
    <div className="pane-label">Knowledge Foundation / 온톨로지 · KG</div><h3>이번 결정에 적용되는 관계를 선택하세요</h3>
    <div className="relation-buttons">{relations.map((rel,i)=><SpotlightCard key={rel.name} theme="light" spotlightColor="var(--accent3)" flare={false}>
      <button aria-pressed={index===i} onClick={()=>setIndex(i)}>{rel.name}</button></SpotlightCard>)}</div>
    <div className="path" key={r.name} aria-label={r.path.join(' → ')}>{r.path.map((node,i)=><div className="hop" key={node}>
      {i>0 && <div className="link-label"><motion.i initial={{scaleY:reduced?1:0}} animate={{scaleY:1}} transition={{duration:reduced?0:.3, delay:reduced?0:(i-1)*.18}}/>{r.labels[i-1]}</div>}
      <strong>{node}</strong></div>)}</div>
  </div><div className="scene-body" aria-live="polite"><div className="pane-label">조회 근거 / 2주차 적용</div><h3>{r.value}</h3><p>{r.note}</p><p className="source-box">가상 근거 · {r.source}</p>
    <details><summary>온톨로지와 KG가 맡는 일</summary><p>온톨로지는 고객·주문·제품·설비·정책의 의미와 관계 유형을 정의합니다. KG는 이번 주문에서 해당 계약, 공유 설비와 정책까지 따라갑니다. 해당 주차의 수량·원가·가용시간을 조회한 뒤 계산 모델이 각 안의 출하량과 손익을 산출합니다.</p></details>
    <Next onClick={next}>AI 공급안 제안 보기</Next>
  </div></div>;
}

function Comparison({ active }) {
  const [settings, setSettings] = useState(() => {
    const capacity = new URLSearchParams(window.location.search).get('capacity');
    return capacity === 'regular' ? { ...defaults, allowOvertime: false } : defaults;
  });
  const [inspect, setInspect] = useState(null);
  const calculations = useRef(null);
  const results = plans.map(p=>evaluate(p,settings));
  const feasible = results.filter(p=>!p.reasons.length).sort((a,b)=>b.profit-a.profit || b.items[0].shipped-a.items[0].shipped || b.items[1].shipped-a.items[1].shipped);
  const best = feasible[0];
  const selected = results.find(p=>p.id===inspect) ?? best;
  function update(changes) {setSettings(s=>({...s,...changes}));setInspect(null);}
  function inspectPlan(id) {
    setInspect(id);
    calculations.current.open = true;
    calculations.current.querySelector('summary').focus({ preventScroll: true });
    calculations.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  return <div className="compare-layout">
    {active && <SupplyProposals feasible={feasible} settings={settings} onInspect={inspectPlan}/>}
    <div className="compare-controls"><div><div className="pane-label">배정 정책 / 2주차</div><h3>조건이 달라지면 우선안도 바뀝니다</h3></div>
      <div className="flags"><label><input type="checkbox" checked={settings.allowOvertime} onChange={e=>update({allowOvertime:e.target.checked})}/>잔업 4시간 승인</label>
      <label><input type="checkbox" checked={settings.requireLaunch} onChange={e=>update({requireLaunch:e.target.checked})}/>출시 목표 80개 필수</label></div>
      <label className="slider">잔업 시간당 추가비 <b>{won(settings.hourCost)}</b><input type="range" min="20" max="80" step="2" value={settings.hourCost} onChange={e=>update({hourCost:Number(e.target.value)})}/></label>
    </div>
    <details className="proposal-calculations" ref={calculations}><summary>네 가지 생산안의 계산 근거와 제외 사유</summary>
    <div className="scroll-table"><table className="compare-table"><caption>공급안별 계산 결과 · 안을 선택하면 산식을 볼 수 있습니다.</caption>
      <thead><tr><th>생산안</th><th>A / B 출하</th><th>A / B 부족</th><th>라인 시간</th><th>비교이익</th><th>판정</th></tr></thead><tbody>
      {results.map(p=><tr className={p.id===selected.id?'selected':''} key={p.id}><th><button aria-pressed={selected.id===p.id} onClick={()=>setInspect(p.id)}>{p.name}</button></th>
        <td>{p.items.map(i=>i.shipped).join(' / ')}</td><td>{p.items.map(i=>i.shortage).join(' / ')}</td><td>{p.hours}시간</td><td>{won(p.profit)}</td><td>{p.reasons.join(' · ') || (p.id===best.id?'우선안':'실행 가능')}</td></tr>)}
      </tbody></table></div>
    <div className="explain" aria-live="polite"><div><div className="pane-label">계산 근거 / {selected.name}</div><h3>{won(selected.contribution)} − {won(selected.setupCost)} − {won(selected.extraCost)} = {won(selected.profit)}</h3>
      <p>출하 공헌이익 − 교체 가동비 − 잔업 추가비. A {selected.items[0].shipped}개 × {won(unitMargin(products[0]))}과 B {selected.items[1].shipped}개 × {won(unitMargin(products[1]))}의 공헌이익을 합산합니다.</p>
      <p>생산은 A {selected.production[0]}개({selected.items[0].hours}시간), B {selected.production[1]}개({selected.items[1].hours}시간)이며 교체 1시간을 포함합니다. 정규 8시간을 넘는 {selected.overtime}시간에 잔업 단가가 적용됩니다.</p></div>
      <aside><strong>전략 고객 공급 결과</strong><p>계약 최소 {rules.floor}개 / 출시 목표 {rules.launch}개<br/>이 안의 공급량 {selected.items[0].shipped}개</p></aside>
    </div>
    <details><summary>원가 범위와 우선순위 기준</summary><p>판매가/단위변동원가는 A {products[0].price}/{products[0].variable}만 원, B {products[1].price}/{products[1].variable}만 원입니다. 교체비와 잔업 할증은 단위변동원가에서 제외해 한 번만 차감합니다. 모든 안에 공통인 주간 고정비는 제외합니다. 미출 물량의 장기 손실과 고객 관계 가치는 금액으로 가정하지 않았습니다.</p><p>계약 하한과 선택한 필수 조건을 충족하는 네 가지 후보 중 주간 비교이익이 큰 안을 택합니다. 동률일 때는 A, 이어서 B의 출하량이 많은 안을 택합니다. 출시 목표를 필수로 설정하지 않은 경우 목표 달성 여부는 별도로 확인합니다.</p></details>
  </details></div>;
}

function App() {
  const [stage,setStage] = useState(() => new URLSearchParams(window.location.search).get('view') === 'compare' ? 2 : 0);
  useEffect(()=>{document.getElementById('fallback').hidden=true;},[]);
  function go(i){setStage(i);document.getElementById('stage-'+i)?.focus({preventScroll:true});}
  return <><nav className="stages" aria-label="분석 단계">{steps.map((label,i)=><button id={'stage-'+i} key={label} aria-current={stage===i?'step':undefined} onClick={()=>go(i)}><span>{i+1}</span>{label}</button>)}</nav>
    <div hidden={stage!==0}><Projection next={()=>go(1)}/></div><div hidden={stage!==1}><Knowledge next={()=>go(2)}/></div><div hidden={stage!==2}><Comparison active={stage===2}/></div></>;
}
createRoot(document.getElementById('psi')).render(<App/>);
