import { useState } from 'react';
import { useReducedMotion } from 'motion/react';
import SpotlightCard from './SpotlightCard.jsx';
import { plans, rules } from './model.mjs';

function EvidenceMap({ feasible }) {
  const inputs = ['고객 약정', '라인 가동', '주문 손익'];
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
        <h3>가능한 공급안 {feasible.length}개를 제안합니다.</h3>
        <p>A를 {required}개 이상 보내고 {available}시간 안에 생산할 수 있는 안을 비교했습니다. A 출시 부족 손실과 B 지연 비용을 차감한 뒤 이익이 큰 순서입니다.</p>
      </div>
      <EvidenceMap feasible={feasible} />
    </div>
    <div className="ai-options" style={{ '--option-count': feasible.length }}>
      {feasible.map((plan, i) => <SpotlightCard key={plan.id} className={'ai-option' + (i === 0 ? ' priority' : '')}
        theme="light" shape="beam" spotlightColor="var(--accent3)" flare={false}
        style={{ '--delay': (i * 120) + 'ms' }}>
        <div className="option-top"><span>{topIsTied && plan.profit === feasible[0].profit ? '최고 이익 동률' : i === 0 ? '우선 제안' : '대안'}</span><small>{plan.hours}시간 가동</small></div>
        <h4>{plan.name}</h4>
        <p>{plan.description}</p>
        <div className="option-numbers">
          <span>총출하 <b>{plan.items.reduce((sum, item) => sum + item.shipped, 0)}개</b></span>
          <strong>{plan.profit.toLocaleString('ko-KR')}만 원 <small>주간 비교이익</small></strong>
        </div>
        <dl className="option-quantities">
          <div><dt>출하</dt><dd>A {plan.items[0].shipped}개 · B {plan.items[1].shipped}개</dd></div>
          <div><dt>미출하</dt><dd>A {plan.items[0].shortage}개 · B {plan.items[1].shortage}개</dd></div>
          <div><dt>A 출시 부족 손실</dt><dd>{plan.launchLoss.toLocaleString('ko-KR')}만 원</dd></div>
          <div><dt>B 지연 비용</dt><dd>{plan.delayCost.toLocaleString('ko-KR')}만 원</dd></div>
        </dl>
        <button className="option-math" onClick={() => onInspect(plan.id)} aria-label={plan.name + ' 계산 근거 보기'}>계산 근거 보기 <span aria-hidden="true">↗</span></button>
      </SpotlightCard>)}
    </div>
  </>;
}

export default function SupplyProposals({ feasible, settings, onInspect }) {
  const reduced = useReducedMotion();
  const [replay, setReplay] = useState(0);
  return <div className="proposal-studio" aria-label="AI 공급안 제안 시연">
    <div className="studio-top"><span className="studio-label"><i aria-hidden="true"/>AI 공급안 제안 <small>가상 데이터 시연</small></span>
      {!reduced && <button className="replay" onClick={() => setReplay(n => n + 1)}><span aria-hidden="true">↻</span> 다시 재생</button>}</div>
    <ProposalRun key={`${replay}-${settings.allowOvertime}-${settings.requireLaunch}`} feasible={feasible} settings={settings} onInspect={onInspect}/>
    <p className="model-note">시연에서는 미리 정한 생산안 {plans.length}개를 예시 데이터로 계산합니다.</p>
  </div>;
}
