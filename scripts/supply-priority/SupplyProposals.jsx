import { useState } from 'react';
import SpotlightCard from './SpotlightCard.jsx';
import { plans, rules } from './model.mjs';
import { english, t, won } from './locale.mjs';

function EvidenceMap({ feasible }) {
  const inputs = [t('고객 약정', "Contract terms"), t('라인 가동', "Line capacity"), t('주문 손익', "Order contribution")];
  const ports = count => Array.from({ length: count }, (_, i) => 50 + (i - (count - 1) / 2) * 30);
  const sources = ports(inputs.length);
  const targets = ports(feasible.length);
  const traces = [
    ...sources.map((y, i) => ({ id: inputs[i], direction: 'in', d: `M 25 ${y} C 38 ${y}, 38 50, 50 50` })),
    ...targets.map((y, i) => ({ id: feasible[i].id, direction: 'out', d: `M 50 50 C 63 50, 63 ${y}, 75 ${y}` }))
  ];
  return <div className="evidence-map" aria-hidden="true">
    <svg className="flow-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
      {traces.map(t => <g key={t.id} className={'trace trace-' + t.direction}>
        <path d={t.d} className="guide" />
        <path d={t.d} pathLength="1" className="pulse" />
      </g>)}
    </svg>
    {inputs.map((name, i) => <span className="port input-port" style={{ top: sources[i] + '%' }} key={name}>{name}</span>)}
    <div className="reasoning-core"><i/><i/><b>AI</b></div>
    {feasible.map((p, i) => <span className="port output-port" style={{ top: targets[i] + '%' }} key={p.id}>{p.name}</span>)}
  </div>;
}

function ProposalRun({ feasible, settings, onInspect }) {
  const required = settings.requireLaunch ? rules.launch : rules.floor;
  const available = rules.regularHours + (settings.allowOvertime ? rules.overtimeLimit : 0);
  const topIsTied = feasible.length > 1 && feasible[0].profit === feasible[1].profit;
  return <>
    <div className="proposal-stage">
      <div className="proposal-voice">
        <h3>{english ? <>{feasible.length === 1 ? 'One plan meets your requirements' : `${feasible.length} plans meet your requirements`}</> : <>가능한 공급안 {feasible.length}개를 제안합니다.</>}</h3>
        <p>{english ? <>Each plan ships at least {required} units of A within {available} hours. Plans are ranked by weekly contribution after allowing for shortfalls at A’s launch and late deliveries of B.</> : <>A를 {required}개 이상 보내고 {available}시간 안에 생산할 수 있는 안을 비교했습니다. A 출시 부족 손실과 B 지연 비용을 차감한 뒤 이익이 큰 순서입니다.</>}</p>
      </div>
      <EvidenceMap feasible={feasible} />
    </div>
    <div className="ai-options" style={{ '--option-count': feasible.length }}>
      {feasible.map((plan, i) => <SpotlightCard key={plan.id} className={'ai-option' + (i === 0 ? ' priority' : '')}
        theme="light" shape="beam" spotlightColor="var(--accent3)" flare={false}
        style={{ '--delay': (i * 120) + 'ms' }}>
        <div className="option-top"><span>{topIsTied && plan.profit === feasible[0].profit ? t('최고 이익 동률', "Joint best") : i === 0 ? t('우선 제안', "First choice") : t('대안', "Alternative")}</span><small>{english ? <>{plan.hours} line hours</> : <>{plan.hours}시간 가동</>}</small></div>
        <h4>{plan.name}</h4>
        <p>{plan.description}</p>
        <div className="option-numbers">
          <span>{t('총출하', 'Total shipped')} <b>{plan.items.reduce((sum, item) => sum + item.shipped, 0)}{t('개', ' units')}</b></span>
          <strong>{won(plan.profit)} <small>{t("주간 비교이익", "net weekly contribution")}</small></strong>
        </div>
        <dl className="option-quantities">
          <div><dt>{t("출하", "Shipped")}</dt><dd>A {plan.items[0].shipped}{t('개', '')} · B {plan.items[1].shipped}{t('개', '')}</dd></div>
          <div><dt>{t("미출하", "Outstanding")}</dt><dd>A {plan.items[0].shortage}{t('개', '')} · B {plan.items[1].shortage}{t('개', '')}</dd></div>
          <div><dt>{t("A 출시 부족 손실", "A launch shortfall")}</dt><dd>{won(plan.launchLoss)}</dd></div>
          <div><dt>{t("B 지연 비용", "B delay cost")}</dt><dd>{won(plan.delayCost)}</dd></div>
        </dl>
        <button className="option-math" onClick={() => onInspect(plan.id)} aria-label={t(plan.name + ' 계산 근거 보기', `See the calculation for “${plan.name}”`)}>{t('계산 근거 보기', 'See calculation')} <span aria-hidden="true">↗</span></button>
      </SpotlightCard>)}
    </div>
  </>;
}

export default function SupplyProposals({ feasible, settings, onInspect }) {
  const [mapPaused, setMapPaused] = useState(false);
  return <div className="proposal-studio" data-map-paused={mapPaused} aria-label={t("AI 공급안 제안 시연", "AI supply planning demonstration")}>
    <div className="studio-top"><span className="studio-label"><i aria-hidden="true"/>{t('AI 공급안 제안', 'AI supply plans')} <small>{t("가상 데이터 시연", "Illustrative data")}</small></span>
      <button type="button" className="map-playback" onClick={() => setMapPaused(paused => !paused)}>
        <span aria-hidden="true">{mapPaused ? '▶' : 'Ⅱ'}</span> {mapPaused ? t('AI 도식 재생', "Play animation") : t('AI 도식 일시정지', "Pause animation")}
      </button></div>
    <ProposalRun feasible={feasible} settings={settings} onInspect={onInspect}/>
    <p className="model-note">{english ? <>This demonstration evaluates {plans.length} predefined production plans using illustrative data.</> : <>시연에서는 미리 정한 생산안 {plans.length}개를 예시 데이터로 계산합니다.</>}</p>
  </div>;
}
