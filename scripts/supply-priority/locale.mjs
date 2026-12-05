import { products, plans, relations, rules, unitMargin } from './model.mjs';

export const english = document.documentElement.lang.split('-')[0] === 'en';
export const t = (ko, en) => english ? en : ko;
const krw = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'KRW', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
export const perUnitWon = n => english ? krw.format(n) : n.toLocaleString('ko-KR') + '원';
export const won = n => english ? krw.format(n * 10000) : n.toLocaleString('ko-KR') + '만 원';
export const signedWon = n => english ? (n > 0 ? '+' : '') + won(n) : n.toLocaleString('ko-KR', { signDisplay: 'exceptZero' }) + '만 원';

export const productTitles = products.map(p => t(p.title, p.id === 'A' ? 'Launch product A' : 'Standard product B'));
export const customers = products.map(p => t(p.customer, p.id === 'A' ? 'the strategic customer' : 'the standard sales channel'));

const englishPlans = {
  base: ['Ship 60 units of A', 'Meet the contractual minimum of 60 units of A. Use the remaining line time for B and ship 80 units of B.'],
  launch: ['Ship all 80 units of A', 'Use two of B’s production hours to make 20 more units of A for launch day. Shipments of B fall from 80 units to 40.'],
  margin: ['Prioritise B', 'Fulfil the full order for B. Check the remaining shipment of A against the contractual minimum.'],
  extra: ['Fulfil both orders with overtime', 'Add four hours of overtime and ship 80 units of A and 120 of B. The result includes the extra cost of overtime.']
};
export const displayPlans = english ? plans.map(p => {
  const [name, description] = englishPlans[p.id];
  return { ...p, name, description };
}) : plans;

const reasons = { '계약 하한 미달': 'Below contract minimum', '출시 목표 미달': 'Misses launch target', '잔업 가용시간 초과': 'Exceeds available hours' };
export const reasonText = reason => t(reason, reasons[reason]);

export const displayRelations = english ? [
  { name: 'Customer contract', path: ['Product A', 'Strategic customer’s order', 'Minimum supply clause'], labels: ['ordered for', 'covered by'],
    value: `At least ${rules.floor} units`, note: `Any plan delivering fewer than ${rules.floor} units of A in week 2 falls short of the contract.`, source: 'Contract C-01 §4 · In force in week 2' },
  { name: 'Launch plan', path: ['Strategic customer', 'Product launch', 'Sales team’s supply target'], labels: ['taking part in', 'subject to'],
    value: `Target of ${rules.launch} units`, note: `The contract guarantees ${rules.floor} units. The sales team wants a further ${rules.launch - rules.floor} for the launch. Making that target compulsory changes which plans qualify.`, source: 'Sales plan S-03 · Launch week only' },
  { name: 'Line capacity', path: ['Production of A and B', 'Shared line L1', 'Changeover and overtime rules'], labels: ['uses', 'governed by'],
    value: `${rules.regularHours} standard hours`, note: `The line makes ${products[0].rate} units of A or ${products[1].rate} of B per hour. Changing from A to B takes one hour and costs ${won(rules.changeCost)}. Up to ${rules.overtimeLimit} hours of overtime can be approved.`, source: 'Routing RT-11 · Shift calendar CAL-02' },
  { name: 'Order contribution', path: ['Orders for A and B', 'Selling prices and variable costs', 'Contribution per bottleneck hour'], labels: ['priced using', 'combined with production rates'],
    value: `A ${won(unitMargin(products[0]) * products[0].rate)} / B ${won(unitMargin(products[1]) * products[1].rate)} per hour`,
    note: `A earns ${won(unitMargin(products[0]))} per unit and B earns ${won(unitMargin(products[1]))}. A runs at half B’s speed but earns more for each hour on the line.`, source: 'Order prices PR-02 · Variable costs VC-04 · Routing RT-11' }
] : relations;
