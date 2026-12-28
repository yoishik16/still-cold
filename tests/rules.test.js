import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUR, inSeason, nextStep, deadlines, reportable, parseTemp, coldest, landlordMessage } from '../prototype/rules.js';

const now = new Date(2027, 0, 12, 18, 0);
const ago = h => new Date(now - h * HOUR);

test('heating season includes October 1 and May 15, and nothing outside them', () => {
  assert.equal(inSeason(new Date(2026, 9, 1)), true);
  assert.equal(inSeason(new Date(2027, 4, 15)), true);
  assert.equal(inSeason(new Date(2027, 4, 16)), false);
  assert.equal(inSeason(new Date(2026, 8, 30)), false);
  assert.equal(inSeason(now), true);
});

test('the landlord gets 24 hours before a report opens', () => {
  assert.equal(nextStep({ payer: 'landlord', toldAt: null }, now), 'tell-landlord');
  assert.equal(nextStep({ payer: 'landlord', toldAt: ago(23) }, now), 'wait');
  assert.equal(nextStep({ payer: 'landlord', toldAt: ago(24) }, now), 'ready');
  assert.equal(+reportable(ago(24)), +now);
});

test('tenants who pay for heat are told the rule may not cover them, and unsure tenants can go on', () => {
  assert.equal(nextStep({ payer: 'me', toldAt: ago(48) }, now), 'not-covered');
  assert.equal(nextStep({ payer: 'unsure', toldAt: ago(48) }, now), 'ready');
});

test('no heat and low heat get different deadlines, and no visit time is made up for low heat', () => {
  assert.equal(deadlines('none', now).contact - now, 24 * HOUR);
  assert.equal(deadlines('none', now).visit - now, 48 * HOUR);
  assert.equal(deadlines('low', now).contact - now, 5 * 24 * HOUR);
  assert.equal(deadlines('low', now).visit, null);
});

test('temperatures are read the way people type them', () => {
  assert.equal(parseTemp('17.5'), 17.5);
  assert.equal(parseTemp(' 17,5 °C '), 17.5);
  assert.equal(parseTemp('0'), 0);
  for (const bad of ['', 'cold', '64', '-50']) assert.equal(parseTemp(bad), null);
});

test('the landlord message quotes the coldest reading only when it is under the limit', () => {
  const readings = [{ room: 'Kitchen', temp: 19 }, { room: 'Bedroom', temp: 16.5 }];
  assert.equal(coldest(readings).room, 'Bedroom');
  assert.match(landlordMessage({ kind: 'none', since: 'yesterday', readings }), /16\.5°C \(bedroom\)/);
  assert.doesNotMatch(landlordMessage({ kind: 'low', since: 'yesterday', readings: [{ room: 'Kitchen', temp: 22 }] }), /lowest reading/);
});
