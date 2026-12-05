/*! Third-party notices: /assets/psi/THIRD-PARTY-NOTICES.txt */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useReducedMotion } from 'motion/react';
import SpotlightCard from './SpotlightCard.jsx';
import SupplyProposals from './SupplyProposals.jsx';
import { products, net, rules, evaluate, unitMargin } from './model.mjs';
import { english, t, won, signedWon, perUnitWon, displayPlans as plans, displayRelations as relations, productTitles, customers, reasonText } from './locale.mjs';

const defaults = { allowOvertime: true, requireLaunch: false, hourCost: 40, aLaunchLossWon: 0, bDelayWon: 0 };
const base = evaluate(plans[0], defaults);
const steps = [t('주별 결품 예측', 'Forecast shortages'), t('판단 기준 탐색', 'Explore the rules'), t('우선순위·손익 비교', 'Compare plans')];

function Next({ children, onClick }) {
  return <button className="next-action" onClick={onClick}>{children}<span aria-hidden="true">→</span></button>;
}

function Projection({ next }) {
  const [sku, setSku] = useState(0);
  const p = products[sku];
  const item = base.items[sku];
  const reduced = useReducedMotion();
  return <div className="workspace">
    <div className="map-pane"><div className="pane-label">{t("생산 · 판매 · 재고", "Production, sales and inventory")}</div><h3>{t("두 제품 모두 2주차에 부족합니다", "Both products run short in week 2")}</h3>
      <table className="psi-table"><caption>{t("주별 PSI · 단위 개", "Weekly stock projection, in units")}</caption><thead><tr><th>{t("제품 / 주", "Item / week")}</th><th>{t("기초", "Opening stock")}</th><th>{t("생산", "Output")}</th><th>{t("수요", "Demand")}</th><th>{t("기말 가용¹", "Balance¹")}</th></tr></thead>
        <tbody>{products.flatMap((p,i) => [
          <tr key={p.id+'1'}><th>{p.id} · {t('1주', 'W1')}</th><td>{p.opening}</td><td>{p.priorProduction}</td><td>{p.priorSales}</td><td>{net(p)}</td></tr>,
          <tr className="risk-row" key={p.id+'2'}><th>{p.id} · {t('2주', 'W2')}</th><td>{net(p)}</td><td>{plans[0].production[i]}</td><td>{p.demand}</td><td>−{base.items[i].shortage}</td></tr>
        ])}</tbody>
      </table><p className="micro">{t("¹ 기초 재고 + 생산 − 수요. 음수는 미충족 수요를 뜻합니다.", "¹ Opening stock + output − demand. A negative balance is the number of units we cannot supply.")}</p>
    </div>
    <div className="scene-body"><div className="pane-label">{t("Data Foundation / 확정 주문과 생산계획", "Data foundation / Confirmed orders and production")}</div><h3>{t("어느 고객에게 몇 개가 부족할까요?", "Which customer faces a shortfall?")}</h3>
      <div className="switches" role="group" aria-label={t("분석 제품", "Choose a product")}>{products.map((p,i)=><button key={p.id} aria-pressed={sku===i} onClick={()=>setSku(i)}>{productTitles[i]}</button>)}</div>
      <p>{english ? <>We can ship <strong>{item.shipped} of the {p.demand} units</strong> ordered by {customers[sku]}.</> : <>{p.customer}의 주문 {p.demand}개 중 <strong>{item.shipped}개</strong>를 출하할 수 있습니다.</>}</p>
      <div className="bar" aria-hidden="true"><motion.div initial={false} animate={{width:item.shipped/p.demand*100+'%'}} transition={{duration:reduced?0:.45}} /></div>
      <div className="bar-legend"><span>{english ? <>{item.shipped} available</> : <>공급 {item.shipped}개</>}</span><strong>{english ? <>{item.shortage} short</> : <>부족 {item.shortage}개</>}</strong></div>
      <p className="reason">{t("두 제품이 L1의 정규 8시간을 공유합니다. 한쪽에 더 배정하면 다른 쪽의 생산량도 바뀝니다.", "A and B share one eight-hour shift on line L1. Giving either product more time changes how much of the other we can make.")}</p>
      <Next onClick={next}>{t("배정에 적용할 기준 찾기", "Find the rules behind the decision")}</Next>
    </div>
  </div>;
}

function Knowledge({ next }) {
  const [index,setIndex] = useState(0);
  const r = relations[index];
  const reduced = useReducedMotion();
  return <div className="workspace"><div className="map-pane">
    <div className="pane-label">{t("Knowledge Foundation / 온톨로지 · KG", "Knowledge foundation / Ontology and knowledge graph")}</div><h3>{t("이번 결정에 적용되는 관계를 선택하세요", "Which relationship would you like to explore?")}</h3>
    <div className="relation-buttons">{relations.map((rel,i)=><SpotlightCard key={rel.name} theme="light" spotlightColor="var(--accent3)" flare={false}>
      <button aria-pressed={index===i} onClick={()=>setIndex(i)}>{rel.name}</button></SpotlightCard>)}</div>
    <div className="path" key={r.name} aria-label={r.path.join(' → ')}>{r.path.map((node,i)=><div className="hop" key={node}>
      {i>0 && <div className="link-label"><motion.i initial={{scaleY:reduced?1:0}} animate={{scaleY:1}} transition={{duration:reduced?0:.3, delay:reduced?0:(i-1)*.18}}/>{r.labels[i-1]}</div>}
      <strong>{node}</strong></div>)}</div>
  </div><div className="scene-body" aria-live="polite"><div className="pane-label">{t("조회 근거 / 2주차 적용", "Evidence for week 2")}</div><h3>{r.value}</h3><p>{r.note}</p><p className="source-box">{t('가상 근거', 'Illustrative source')} · {r.source}</p>
    <details><summary>{t("온톨로지와 KG가 맡는 일", "How the ontology and knowledge graph work together")}</summary><p>{t("온톨로지는 고객·주문·제품·설비·정책의 의미와 관계 유형을 정의합니다. KG는 이번 주문에서 해당 계약, 공유 설비와 정책까지 따라갑니다. 해당 주차의 수량·원가·가용시간을 조회한 뒤 계산 모델이 각 안의 출하량과 손익을 산출합니다.", "The ontology defines customers, orders, products, equipment and policies, and how they relate. The knowledge graph links this order to its contract, shared line and applicable policies. The model uses quantities, costs and available hours for the week to calculate shipments and contribution for each plan.")}</p></details>
    <Next onClick={next}>{t("AI 공급안 제안 보기", "Compare the suggested plans")}</Next>
  </div></div>;
}

function UnitCostSlider({ id, label, note, value, step, onChange }) {
  return <div className="unit-cost">
    <label className="delay-label" htmlFor={id}>{label}<strong>{perUnitWon(value)}</strong></label>
    <input id={id} type="range" min="0" max="30000" step={step} value={value}
      aria-valuetext={perUnitWon(value)} aria-describedby={id + '-basis'} onChange={e=>onChange(Number(e.target.value))}/>
    <div className="delay-scale" aria-hidden="true"><span>{perUnitWon(0)}</span><span>{perUnitWon(30000)}</span></div>
    <p id={id + '-basis'}>{note}</p>
  </div>;
}

function Comparison({ active }) {
  const [settings, setSettings] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const scenario = params.get('scenario');
    return { ...defaults, allowOvertime: params.get('capacity') !== 'regular',
      aLaunchLossWon: scenario === 'launch-and-delay' ? 20000 : 0,
      bDelayWon: ['late-b', 'launch-and-delay'].includes(scenario) ? 20000 : 0 };
  });
  const [inspect, setInspect] = useState(null);
  const calculations = useRef(null);
  const results = plans.map(p=>evaluate(p,settings));
  const feasible = results.filter(p=>!p.reasons.length).sort((a,b)=>b.profit-a.profit || b.items[0].shipped-a.items[0].shipped || b.items[1].shipped-a.items[1].shipped);
  const best = feasible[0];
  const runnerUp = feasible[1];
  const tied = feasible.filter(plan => plan.profit === best.profit);
  const regular = results.find(plan => plan.id === 'base');
  const launch = results.find(plan => plan.id === 'launch');
  const avoidedShortfall = regular.launchShortfall - launch.launchShortfall;
  const additionalLateUnits = launch.items[1].shortage - regular.items[1].shortage;
  const productionGain = launch.profitBeforeDelay - regular.profitBeforeDelay;
  const avoidedLaunchLoss = regular.launchLoss - launch.launchLoss;
  const extraDelayCost = launch.delayCost - regular.delayCost;
  const bBreakEvenWon = (productionGain + avoidedLaunchLoss) * 10000 / additionalLateUnits;
  const aBreakEvenWon = (extraDelayCost - productionGain) * 10000 / avoidedShortfall;
  const selected = results.find(p=>p.id===inspect) ?? best;
  function update(changes) {setSettings(s=>({...s,...changes}));setInspect(null);}
  function inspectPlan(id) {
    setInspect(id);
    calculations.current.open = true;
    calculations.current.querySelector('summary').focus({ preventScroll: true });
    calculations.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  return <div className="compare-layout">
    <section className="delay-scenario" aria-labelledby="delay-title">
      <div>
        <h3 id="delay-title">{t("A의 출시 물량과 B의 납기, 어느 쪽을 먼저 지킬까요?", "Which comes first, A’s launch or B’s delivery date?")}</h3>
        <UnitCostSlider id="a-launch" label={t("A 출시 물량 한 개 부족 시 손실", "Cost per unit missing at A’s launch")} value={settings.aLaunchLossWon} step={1000}
          note={t(`출시 목표 ${rules.launch}개에서 모자란 수량에만 적용합니다. 예를 들어 행사 물량을 채우기 위해 고객에게 지급하는 보상금입니다.`, `Only units missing from the ${rules.launch}-unit launch target incur this cost, for example compensation paid to the customer.`)}
          onChange={aLaunchLossWon=>update({aLaunchLossWon})}/>
        <UnitCostSlider id="b-delay" label={t("B 한 개당 지연 비용", "Cost per late unit of B")} value={settings.bDelayWon} step={500}
          note={t("이번 주 납기를 넘긴 수량에 지체상금이나 추가 배송비가 한 번 발생한다고 가정합니다.", "Each unit still outstanding at the weekly deadline incurs a one-off cost, such as a late delivery charge or extra freight.")}
          onChange={bDelayWon=>update({bDelayWon})}/>
      </div>
      <div className="delay-verdict" role="status">
        <span>{t("현재 조건에서 유리한 공급안", "Best plan at these costs")}</span>
        <h4>{tied.length > 1 ? t('비교이익 동률', "Joint highest contribution") : best.name}</h4>
        <strong>{won(best.profit)}</strong>
        <p>{tied.length > 1 ? t(tied.map(plan=>plan.name).join(' · ') + '의 이익이 같습니다.', `${tied.map(plan=>`“${plan.name}”`).join(' and ')} earn the same contribution.`)
          : runnerUp ? t(runnerUp.name + '보다 ' + won(best.profit - runnerUp.profit) + ' 유리합니다.', `${won(best.profit - runnerUp.profit)} more than “${runnerUp.name}”.`)
          : t('선택한 공급 조건을 충족하는 유일한 안입니다.', "Only this plan meets the selected requirements.")}</p>
      </div>
      <div className="delay-threshold">
        <h4>{english ? <>Shipping {launch.items[0].shipped} units of A instead of {regular.items[0].shipped} in eight hours</> : <>정규 8시간에 A를 {regular.items[0].shipped}개에서 {launch.items[0].shipped}개로 늘리면</>}</h4>
        <dl className="regular-delta">
          <div><dt>{t("출하 공헌이익 증가", "Extra contribution on shipments")}</dt><dd>{signedWon(productionGain)}</dd></div>
          <div><dt>{english ? <>Launch cost avoided on {avoidedShortfall} units of A</> : <>A {avoidedShortfall}개 부족 손실 절감</>}</dt><dd>{signedWon(avoidedLaunchLoss)}</dd></div>
          <div><dt>{english ? <>Delay cost on {additionalLateUnits} more units of B</> : <>B {additionalLateUnits}개 추가 지연</>}</dt><dd>{signedWon(-extraDelayCost)}</dd></div>
          <div><dt>{t("주간 비교이익 차이", "Change in net weekly contribution")}</dt><dd>{signedWon(launch.profit - regular.profit)}</dd></div>
        </dl>
        <p>{english ? <>With B’s delay cost at {perUnitWon(settings.bDelayWon)} per unit, {aBreakEvenWon < 0 ? 'shipping 80 units of A earns more even with no launch penalty.' : <>the two plans tie when each missing unit of A costs <b>{perUnitWon(aBreakEvenWon)}</b>.</>}</> : <>B 지연 비용을 개당 {perUnitWon(settings.bDelayWon)}으로 고정하면 {aBreakEvenWon < 0 ? 'A 부족 손실이 0원이어도 A 80개안이 유리합니다.' : <>A 부족 손실이 개당 <b>{perUnitWon(aBreakEvenWon)}</b>일 때 두 안의 이익이 같습니다.</>}</>}</p>
        <p>{english ? <>With A’s shortfall cost at {perUnitWon(settings.aLaunchLossWon)} per unit, the plans tie when each late unit of B costs <b>{perUnitWon(bBreakEvenWon)}</b>.{settings.requireLaunch && ' The 80-unit launch target is compulsory, so the 60-unit plan is ruled out.'}</> : <>A 부족 손실을 개당 {perUnitWon(settings.aLaunchLossWon)}으로 고정하면 B 지연 비용의 동률 기준은 개당 <b>{perUnitWon(bBreakEvenWon)}</b>입니다.{settings.requireLaunch && ' 현재는 A 80개가 필수이므로 A 60개안은 선택 대상에서 제외됩니다.'}</>}</p>
      </div>
    </section>
    <div className="compare-controls"><div><div className="pane-label">{t("배정 정책 / 2주차", "Production rules / Week 2")}</div><h3>{t("조건이 달라지면 우선안도 바뀝니다", "What if the planning rules change?")}</h3></div>
      <div className="flags"><label><input type="checkbox" checked={settings.allowOvertime} onChange={e=>update({allowOvertime:e.target.checked})}/>{t("잔업 4시간 승인", "Allow four hours of overtime")}</label>
      <label><input type="checkbox" checked={settings.requireLaunch} onChange={e=>update({requireLaunch:e.target.checked})}/>{t("출시 목표 80개 필수", "Make all 80 launch units compulsory")}</label></div>
      <label className="slider">{t('잔업 시간당 추가비', 'Overtime premium per hour')} <b>{won(settings.hourCost)}</b><input type="range" min="20" max="80" step="2" value={settings.hourCost} onChange={e=>update({hourCost:Number(e.target.value)})}/></label>
    </div>
    {active && <SupplyProposals feasible={feasible} settings={settings} onInspect={inspectPlan}/>}
    <details className="proposal-calculations" ref={calculations}><summary>{t("네 가지 생산안의 계산 근거와 제외 사유", "See the figures for all four plans and why some are ruled out")}</summary>
    <div className="scroll-table"><table className="compare-table"><caption>{t("공급안별 계산 결과 · 안을 선택하면 산식을 볼 수 있습니다.", "Results by plan. Select a plan to see the calculation.")}</caption>
      <thead><tr><th>{t("생산안", "Production plan")}</th><th>{t("A / B 출하", "A / B shipped")}</th><th>{t("A / B 부족", "A / B short")}</th><th>{t("라인 시간", "Line time")}</th><th>{t("A 출시 부족 손실", "A launch shortfall")}</th><th>{t("B 지연 비용", "B delay cost")}</th><th>{t("비교이익", "Net contribution")}</th><th>{t("판정", "Assessment")}</th></tr></thead><tbody>
      {results.map(p=><tr className={p.id===selected.id?'selected':''} key={p.id}><th><button aria-pressed={selected.id===p.id} onClick={()=>setInspect(p.id)}>{p.name}</button></th>
        <td>{p.items.map(i=>i.shipped).join(' / ')}</td><td>{p.items.map(i=>i.shortage).join(' / ')}</td><td>{p.hours}{t('시간', ' h')}</td><td>{won(p.launchLoss)}</td><td>{won(p.delayCost)}</td><td>{won(p.profit)}</td><td>{p.reasons.map(reasonText).join(' · ') || (tied.length > 1 && p.profit === best.profit ? t('최고 이익 동률', "Joint best") : p.id===best.id?t('우선안', "Preferred"):t('실행 가능', "Feasible"))}</td></tr>)}
      </tbody></table></div>
    <div className="explain" aria-live="polite"><div><div className="pane-label">{t('계산 근거', 'Calculation')} / {selected.name}</div><h3>{won(selected.contribution)} − {won(selected.setupCost)} − {won(selected.extraCost)} − {won(selected.launchLoss)} − {won(selected.delayCost)} = {won(selected.profit)}</h3>
      <p>{english ? <>Contribution on shipments less changeover, overtime, launch shortfall and late delivery costs. Shipment contribution is {selected.items[0].shipped} units of A at {won(unitMargin(products[0]))} plus {selected.items[1].shipped} units of B at {won(unitMargin(products[1]))}.</> : <>출하 공헌이익 − 교체비 − 잔업 추가비 − A 출시 부족 손실 − B 지연 비용. 출하 공헌이익은 A {selected.items[0].shipped}개 × {won(unitMargin(products[0]))}과 B {selected.items[1].shipped}개 × {won(unitMargin(products[1]))}의 합입니다.</>}</p>
      <p>{english ? <>{selected.launchShortfall} units short of A’s {rules.launch}-unit launch target × {perUnitWon(settings.aLaunchLossWon)} per unit = {won(selected.launchLoss)}.</> : <>A 출시 목표 {rules.launch}개 중 부족한 {selected.launchShortfall}개 × 개당 {perUnitWon(settings.aLaunchLossWon)} = 출시 부족 손실 {won(selected.launchLoss)}입니다.</>}</p>
      <p>{english ? <>{selected.items[1].shortage} late units of B × {perUnitWon(settings.bDelayWon)} per unit = {won(selected.delayCost)}.</> : <>B 미출하 {selected.items[1].shortage}개 × 개당 {perUnitWon(settings.bDelayWon)} = 지연 비용 {won(selected.delayCost)}입니다.</>}</p>
      <p>{english ? <>Time on the line is split between A ({selected.items[0].hours} h for {selected.production[0]} units), B ({selected.items[1].hours} h for {selected.production[1]} units) and a one-hour changeover. Overtime accounts for {selected.overtime} h.</> : <>생산은 A {selected.production[0]}개({selected.items[0].hours}시간), B {selected.production[1]}개({selected.items[1].hours}시간)이며 교체 1시간을 포함합니다. 정규 8시간을 넘는 {selected.overtime}시간에 잔업 단가가 적용됩니다.</>}</p></div>
      <aside><strong>{t("전략 고객 공급 결과", "Delivery to the strategic customer")}</strong><p>{english ? <>The contract guarantees {rules.floor} units of A and the launch calls for {rules.launch}.<br/>This plan delivers {selected.items[0].shipped}.</> : <>계약 최소 {rules.floor}개 / 출시 목표 {rules.launch}개<br/>이 안의 공급량 {selected.items[0].shipped}개</>}</p></aside>
    </div>
    <details><summary>{t("원가 범위와 우선순위 기준", "Which costs and rules count?")}</summary><p>{english ? <>A sells for {won(products[0].price)} and costs {won(products[0].variable)} per unit to make. B sells for {won(products[1].price)} and costs {won(products[1].variable)}. Only units shipped earn contribution. Enter only additional costs of missing a delivery, such as compensation. Changeover and overtime costs are each deducted once. The model excludes common fixed costs and longer-term customer losses.</> : <>판매가/단위변동원가는 A {products[0].price}/{products[0].variable}만 원, B {products[1].price}/{products[1].variable}만 원입니다. 공헌이익은 실제 출하량으로 계산합니다. A와 B의 손실 단가에는 보상금처럼 미출하 때문에 추가로 드는 금액만 입력합니다. 교체비와 잔업 할증도 각각 한 번 차감합니다. 공통 고정비와 장기 고객 이탈 손실은 계산에서 제외합니다.</>}</p><p>{t("계약 하한과 선택한 필수 조건을 충족하는 네 가지 후보 중 주간 비교이익이 큰 안을 택합니다. 동률이면 A, 이어서 B 출하량이 많은 순서로 표시합니다.", "Of the four plans, those meeting the contract and your selected requirements are ranked by net weekly contribution. Tied plans are listed by the number of A units shipped, then by B units.")}</p></details>
  </details></div>;
}

function App() {
  const [stage,setStage] = useState(() => new URLSearchParams(window.location.search).get('view') === 'compare' ? 2 : 0);
  useEffect(()=>{document.getElementById('fallback').hidden=true;},[]);
  function go(i){setStage(i);document.getElementById('stage-'+i)?.focus({preventScroll:true});}
  return <><nav className="stages" aria-label={t("분석 단계", "Analysis stages")}>{steps.map((label,i)=><button id={'stage-'+i} key={label} aria-current={stage===i?'step':undefined} onClick={()=>go(i)}><span>{i+1}</span>{label}</button>)}</nav>
    <div hidden={stage!==0}><Projection next={()=>go(1)}/></div><div hidden={stage!==1}><Knowledge next={()=>go(2)}/></div><div hidden={stage!==2}><Comparison active={stage===2}/></div></>;
}
createRoot(document.getElementById('psi')).render(<App/>);
