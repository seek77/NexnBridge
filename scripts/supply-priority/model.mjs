// All quantities, prices, commitments and source IDs belong to this fictitious weekly example.
// Money is expressed in ten-thousand KRW throughout.
export const products = [
  { id: 'A', title: '출시 제품 A', customer: '전략 고객', opening: 30, priorProduction: 50, priorSales: 60, demand: 80, price: 19, variable: 11, rate: 10 },
  { id: 'B', title: '표준 제품 B', customer: '일반 채널', opening: 40, priorProduction: 80, priorSales: 100, demand: 120, price: 9, variable: 6.2, rate: 20 },
];
export const rules = { floor: 60, launch: 80, regularHours: 8, overtimeLimit: 4, changeHours: 1, changeCost: 16 };
export const plans = [
  { id: 'base', name: 'A 60개만 보내기', description: 'A 주문 80개 중 계약상 꼭 보내야 하는 60개를 납품합니다. 남은 시간으로 B를 생산해 80개를 보냅니다.', production: [40, 60] },
  { id: 'launch', name: 'A 80개 모두 보내기', description: '출시 일정에 맞춰 A를 20개 더 보냅니다. B의 생산시간 두 시간을 A에 쓰므로 B는 80개에서 40개로 줄어듭니다.', production: [60, 20] },
  { id: 'margin', name: 'B 주문 우선', description: '일반 채널의 B 주문을 모두 채우는 안입니다. A 납품량이 계약 하한을 충족하는지 확인합니다.', production: [20, 100] },
  { id: 'extra', name: '잔업으로 두 주문 모두 보내기', description: '잔업 4시간을 더해 A 80개와 B 120개를 모두 보냅니다. 비교이익에는 잔업 추가비가 반영됩니다.', production: [60, 100] },
];
export const unitMargin = p => Math.round((p.price - p.variable) * 100) / 100;
export const net = p => p.opening + p.priorProduction - p.priorSales;
export function evaluate(plan, settings) {
  const items = products.map((p, i) => {
    const available = net(p) + plan.production[i];
    const shipped = Math.min(p.demand, available);
    return { available, shipped, shortage: p.demand - shipped, margin: shipped * unitMargin(p), hours: plan.production[i] / p.rate };
  });
  const change = plan.production[1] > 0; // L1 starts the week set up for A. A is produced first.
  const hours = items.reduce((sum, item) => sum + item.hours, change ? rules.changeHours : 0);
  const overtime = Math.max(0, hours - rules.regularHours);
  const contribution = Math.round(items.reduce((sum, item) => sum + item.margin, 0) * 100) / 100;
  const setupCost = change ? rules.changeCost : 0;
  const extraCost = overtime * settings.hourCost;
  const profitBeforeDelay = contribution - setupCost - extraCost;
  const launchShortfall = Math.max(0, rules.launch - items[0].shipped);
  const launchLoss = launchShortfall * (settings.aLaunchLossWon ?? 0) / 10000;
  // Charge the additional cost once per B unit still unshipped at the weekly deadline.
  const delayCost = items[1].shortage * (settings.bDelayWon ?? 0) / 10000;
  const reasons = [];
  if (items[0].shipped < rules.floor) reasons.push('계약 하한 미달');
  if (settings.requireLaunch && items[0].shipped < rules.launch) reasons.push('출시 목표 미달');
  if (overtime > (settings.allowOvertime ? rules.overtimeLimit : 0)) reasons.push('잔업 가용시간 초과');
  return { ...plan, items, hours, overtime, contribution, setupCost, extraCost, profitBeforeDelay,
    launchShortfall, launchLoss, delayCost, profit: profitBeforeDelay - launchLoss - delayCost, reasons };
}
export const relations = [
  { name: '고객 약정', path: ['제품 A', '전략 고객 주문', '최소공급 조항'], labels: ['납품 대상', '적용 계약'], value: '주 60개 의무', note: '2주차 A를 60개 미만 공급하는 안은 실행 후보에서 제외합니다.', source: '계약 C-01 §4 · 2주차 유효' },
  { name: '출시 전략', path: ['전략 고객', '신제품 출시 행사', '영업 우선공급 목표'], labels: ['참여 행사', '적용 정책'], value: '80개 목표', note: '60개는 계약상 의무이고, 나머지 20개는 출시 목표입니다. 영업이 목표를 필수로 채택하면 후보가 달라집니다.', source: '영업계획 S-03 · 행사 주간 한정' },
  { name: '공장 가동', path: ['A·B 생산 공정', '공유 병목 라인 L1', '교체·잔업 조건'], labels: ['사용 설비', '운영 기준'], value: '정규 8시간', note: 'A는 시간당 10개, B는 20개를 생산합니다. A에서 B로 바꿀 때 1시간과 16만 원이 들며, 승인 시 잔업은 최대 4시간입니다.', source: '공정 라우팅 RT-11 · 근무계획 CAL-02' },
  { name: '주문 손익', path: ['A·B 고객 주문', '판매 조건·원가표', '병목시간당 공헌이익'], labels: ['가격·원가 적용', '생산속도 결합'], value: `A ${unitMargin(products[0]) * products[0].rate} / B ${unitMargin(products[1]) * products[1].rate}만 원·시간⁻¹`, note: `개당 공헌이익은 A ${unitMargin(products[0])}만 원, B ${unitMargin(products[1])}만 원입니다. A의 생산속도는 B의 절반이지만, 이 주문 조건에서는 라인 한 시간을 A에 쓸 때 공헌이익이 더 큽니다.`, source: '주문가격 PR-02 · 단위변동원가 VC-04 · RT-11' },
];
