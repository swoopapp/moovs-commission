import assert from 'node:assert/strict';
import test from 'node:test';
import { applicableRule, validateRules } from './commission-rules.ts';
import { calculateCommission } from './commission-calc.ts';
import { commissionFingerprint } from './commission-workflow.ts';
import type { Agency, Reservation } from '../types/commission';
import type { CommissionRule } from '../types/workflow';

const pier = '3af18632-7377-4ed1-99c3-58ade5f145a6';
const hotel = '92ba5cb0-5452-4d39-bfcf-cb46c08ff453';
const defaults: CommissionRule = { id: 'all', label: 'All', service: 'shuttle', route_id: null, rate: 12, effective_from: '2026-12-01', effective_to: null };
const route = { ...defaults, id: 'airport', route_id: 'airport', rate: 15 };
const pair = { ...route, id: 'airport-pier', zone_key: pier, rate: 20 };
const otherZone = { ...pair, id: 'airport-hotel', zone_key: hotel, rate: 17 };
const booking = { source: 'shuttle', travel_day: '2026-12-12', shuttle_route_id: 'airport', shuttle_zone_key: pier };
const rules = [defaults, route, otherZone, pair];

test('rate matches both route and stable zone, without stacking or a zone-only match', () => {
  assert.equal(applicableRule(booking, rules)?.rate, 20);
  assert.equal(applicableRule({ ...booking, shuttle_zone_key: hotel }, rules)?.rate, 17);
  assert.equal(applicableRule({ ...booking, fact_origin: 'live', shuttle_zone_key: null }, rules)?.rate, 15);
  assert.throws(() => applicableRule({ ...booking, fact_origin: 'live', shuttle_zone_key: undefined }, rules), /zone fact unavailable/);
  assert.equal(applicableRule({ ...booking, fact_origin: 'live', shuttle_zone_key: undefined }, [route])?.rate, 15);
  assert.equal(applicableRule({ ...booking, shuttle_route_id: 'harbor' }, rules)?.rate, 12);
  assert.equal(applicableRule({ ...booking, travel_day: '2026-11-30' }, rules), null);
  assert.equal(applicableRule({ ...booking, source: 'trip', trip_type: 'private transfer' }, rules), null);
});

test('different zones can overlap; duplicate pair dates and zone without route are rejected', () => {
  assert.equal(validateRules(rules, 'percent'), null);
  assert.notEqual(validateRules([...rules, { ...pair, id: 'repeat' }], 'percent'), null);
  assert.notEqual(validateRules([{ ...pair, route_id: null }], 'percent'), null);
  assert.notEqual(validateRules([{ ...pair, service: 'private-transfer', route_id: null }], 'percent'), null);
});

test('same-dollar route and zone rates still bind review to the applied zone', () => {
  const r = { ...booking, total_amount: 110, base_rate_amount: 100, total_with_gratuity: 120 } as Reservation;
  const a = { commission_rate: 10, commission_type: 'percent', commission_base: 'total_amount',
    rate_mode: 'standard', commission_rules: [route, { ...pair, rate: route.rate }] } as Agency;
  const noZone = { ...r, shuttle_zone_key: null };
  assert.equal(calculateCommission(r, a), 16.5);
  assert.equal(calculateCommission(noZone, a), 16.5);
  assert.notEqual(commissionFingerprint(r, a, null), commissionFingerprint(noZone, a, null));
  const withoutPairs = { ...a, commission_rules: [route] };
  assert.equal(commissionFingerprint(r, withoutPairs, null), commissionFingerprint(noZone, withoutPairs, null));
});
