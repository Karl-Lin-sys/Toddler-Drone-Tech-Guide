import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_DRONE_STATE,
  computeFairEvaluationMetrics,
  estimateBigOBudget,
  stepDroneSimulation,
} from './simulationLogic';

test('estimateBigOBudget yields zero incremental heap allocation for edge-int8-nmsfree', () => {
  const edge = estimateBigOBudget(640, 480, 'edge-int8-nmsfree');
  const naive = estimateBigOBudget(640, 480, 'naive-fp32-nms');

  assert.equal(edge.incrementalAllocKb, 0);
  assert.equal(edge.meetsRealTime30Fps, true);
  assert.ok(naive.incrementalAllocKb > 0);
  assert.ok(edge.estimatedLatencyMs < naive.estimatedLatencyMs);
});

test('stepDroneSimulation triggers NIST PR block when unsigned model fault is injected', () => {
  const next = stepDroneSimulation(INITIAL_DRONE_STATE, {
    fogLevel: 10,
    windSpeed: 15,
    pipeline: 'edge-int8-nmsfree',
    fault: 'unsigned-model',
    resolutionWidth: 640,
    resolutionHeight: 480,
  });

  assert.equal(next.status, 'safe-hover');
  assert.equal(next.activeNistFn, 'PR');
  assert.equal(next.auditLog[0].fn, 'PR');
  assert.ok(next.auditLog.length <= 8);
});

test('stepDroneSimulation resets heap churn via NIST RC recovery on memory spike', () => {
  const next = stepDroneSimulation(
    { ...INITIAL_DRONE_STATE, heapChurnMb: 42 },
    {
      fogLevel: 0,
      windSpeed: 10,
      pipeline: 'naive-fp32-nms',
      fault: 'memory-spike',
      resolutionWidth: 640,
      resolutionHeight: 480,
    }
  );

  assert.equal(next.status, 'returning-home');
  assert.equal(next.heapChurnMb, 0);
  assert.equal(next.auditLog[0].fn, 'RC');
});

test('computeFairEvaluationMetrics exposes class-imbalance illusion and leakage inflation', () => {
  const biased = computeFairEvaluationMetrics({
    split: 'geo-temporal-disjoint',
    minorityRatioPct: 2,
    useLogitAdjustment: false,
  });
  const fair = computeFairEvaluationMetrics({
    split: 'geo-temporal-disjoint',
    minorityRatioPct: 2,
    useLogitAdjustment: true,
  });
  const leaky = computeFairEvaluationMetrics({
    split: 'random-frame-leaky',
    minorityRatioPct: 2,
    useLogitAdjustment: true,
  });

  assert.ok(biased.apparentAccuracyPct > 90);
  assert.ok(biased.rareObstacleRecallPct < 30);
  assert.equal(biased.isTrustworthy, false);

  assert.equal(fair.isTrustworthy, true);
  assert.ok(fair.macroF1Pct > biased.macroF1Pct);
  assert.ok(fair.calibrationEcePct < biased.calibrationEcePct);

  assert.equal(leaky.isTrustworthy, false);
  assert.ok(leaky.leakageInflationPct > 0);
});
