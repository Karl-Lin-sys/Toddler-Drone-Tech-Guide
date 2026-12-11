export type ModelPipeline = 'edge-int8-nmsfree' | 'naive-fp32-nms';

export type SplitStrategy = 'geo-temporal-disjoint' | 'random-frame-leaky';

export type FaultType = 'none' | 'heavy-fog' | 'unsigned-model' | 'memory-spike';

export type NistFunctionCode = 'GV' | 'ID' | 'PR' | 'DE' | 'RS' | 'RC';

export interface NistAuditEntry {
  id: string;
  step: number;
  fn: NistFunctionCode;
  summaryToddler: string;
  controlRef: string;
  severity: 'nominal' | 'warning' | 'protected';
}

export interface DroneSimState {
  step: number;
  x: number; // 0..100 normalized sky track
  y: number; // 0..100 altitude (higher = higher up)
  targetY: number;
  status: 'cruising' | 'avoiding' | 'safe-hover' | 'returning-home';
  activeNistFn: NistFunctionCode;
  confidencePct: number;
  latencyMs: number;
  heapChurnMb: number;
  kitesSpotted: number;
  auditLog: NistAuditEntry[];
}

export interface DroneSimParams {
  fogLevel: number; // 0..100
  windSpeed: number; // 0..100
  pipeline: ModelPipeline;
  fault: FaultType;
  resolutionWidth: number;
  resolutionHeight: number;
}

export interface FairMetricsInput {
  split: SplitStrategy;
  minorityRatioPct: number; // e.g., 2% rare kites/wires, 98% empty sky
  useLogitAdjustment: boolean;
}

export interface FairMetricsResult {
  apparentAccuracyPct: number;
  macroF1Pct: number;
  rareObstacleRecallPct: number;
  prAucPct: number;
  calibrationEcePct: number;
  leakageInflationPct: number;
  isTrustworthy: boolean;
  toddlerVerdict: string;
}

export interface BigOBudgetResult {
  pixelsPerFrame: number;
  opsEstimateMillions: number;
  estimatedLatencyMs: number;
  incrementalAllocKb: number;
  meetsRealTime30Fps: boolean;
}

export const INITIAL_DRONE_STATE: DroneSimState = {
  step: 0,
  x: 12,
  y: 68,
  targetY: 68,
  status: 'cruising',
  activeNistFn: 'PR',
  confidencePct: 96,
  latencyMs: 11.4,
  heapChurnMb: 0,
  kitesSpotted: 0,
  auditLog: [
    {
      id: 'init-gv',
      step: 0,
      fn: 'GV',
      summaryToddler: 'Rule check: Birdie only flies with a safe speed limit and clean helmet.',
      controlRef: 'NIST CSF 2.0 GV.OC-01',
      severity: 'nominal',
    },
    {
      id: 'init-pr',
      step: 0,
      fn: 'PR',
      summaryToddler: 'Safety lock on: Signed map and reusable memory lunchbox are ready.',
      controlRef: 'NIST CSF 2.0 PR.DS-02',
      severity: 'protected',
    },
  ],
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function estimateBigOBudget(
  resolutionWidth: number,
  resolutionHeight: number,
  pipeline: ModelPipeline
): BigOBudgetResult {
  const safeW = clamp(Math.round(resolutionWidth), 160, 1920);
  const safeH = clamp(Math.round(resolutionHeight), 120, 1080);
  const pixels = safeW * safeH;

  // Edge INT8 NMS-free (RT-DETRv2 / YOLOv10 + pre-allocated pinned tensor):
  // Linear O(H*W) backbone + fixed O(Q^2) queries (Q=300), zero heap churn.
  // Naive FP32 + O(N^2) NMS + per-frame Python allocation:
  const opsFactor = pipeline === 'edge-int8-nmsfree' ? 0.00018 : 0.00072;
  const opsEstimateMillions = Number((pixels * opsFactor).toFixed(1));
  const baseMs = pipeline === 'edge-int8-nmsfree' ? 3.2 : 14.5;
  const latencyMs = Number((baseMs + pixels / (pipeline === 'edge-int8-nmsfree' ? 42000 : 11500)).toFixed(1));
  const incrementalAllocKb = pipeline === 'edge-int8-nmsfree' ? 0 : Math.round((pixels * 12) / 1024);

  return {
    pixelsPerFrame: pixels,
    opsEstimateMillions,
    estimatedLatencyMs: latencyMs,
    incrementalAllocKb,
    meetsRealTime30Fps: latencyMs <= 33.3,
  };
}

export function stepDroneSimulation(
  prev: DroneSimState,
  params: DroneSimParams
): DroneSimState {
  const nextStep = prev.step + 1;
  const budget = estimateBigOBudget(params.resolutionWidth, params.resolutionHeight, params.pipeline);
  const fog = clamp(params.fogLevel, 0, 100);
  const wind = clamp(params.windSpeed, 0, 100);

  // Confidence drops smoothly with fog; INT8 NMS-free with calibration holds up better
  const fogPenalty = fog * (params.pipeline === 'edge-int8-nmsfree' ? 0.42 : 0.65);
  const rawConfidence = clamp(Math.round(98 - fogPenalty), 18, 99);

  let nextStatus: DroneSimState['status'] = 'cruising';
  let nextNist: NistFunctionCode = 'PR';
  let heapChurnMb = params.pipeline === 'edge-int8-nmsfree' ? 0 : Number((prev.heapChurnMb + budget.incrementalAllocKb / 1024).toFixed(2));
  let newEntry: NistAuditEntry | null = null;

  // NIST CSF 2.0 Detect -> Respond -> Recover transitions
  if (params.fault === 'unsigned-model') {
    nextStatus = 'safe-hover';
    nextNist = 'PR';
    if (prev.activeNistFn !== 'PR' || prev.status !== 'safe-hover') {
      newEntry = {
        id: `pr-block-${nextStep}`,
        step: nextStep,
        fn: 'PR',
        summaryToddler: 'Stop! Strange unsigned toy block found. Safety shield blocked it before flying!',
        controlRef: 'NIST CSF 2.0 PR.PS-04 (Signed Weights)',
        severity: 'protected',
      };
    }
  } else if (params.fault === 'memory-spike' || heapChurnMb > 48) {
    nextStatus = 'returning-home';
    nextNist = 'RS';
    heapChurnMb = 0; // Recover resets ring buffer
    newEntry = {
      id: `rs-mem-${nextStep}`,
      step: nextStep,
      fn: 'RC',
      summaryToddler: 'Toy box got too full! Birdie cleared the mess and flew gently back to the soft mat.',
      controlRef: 'NIST CSF 2.0 RC.RP-01 (Arena Reset)',
      severity: 'warning',
    };
  } else if (params.fault === 'heavy-fog' || rawConfidence < 55 || wind > 80) {
    nextStatus = 'safe-hover';
    nextNist = prev.activeNistFn === 'DE' ? 'RS' : 'DE';
    if (prev.status !== 'safe-hover') {
      newEntry = {
        id: `de-fog-${nextStep}`,
        step: nextStep,
        fn: 'DE',
        summaryToddler: 'Too foggy or windy to peek! Birdie slowed down and hovered safely in place.',
        controlRef: 'NIST CSF 2.0 DE.CM-01 -> RS.MI-01',
        severity: 'warning',
      };
    }
  } else {
    // Normal obstacle check near x = 42..58 and x = 74..86
    const nearKite = (prev.x >= 38 && prev.x <= 56) || (prev.x >= 70 && prev.x <= 86);
    nextStatus = nearKite ? 'avoiding' : 'cruising';
    nextNist = nearKite ? 'DE' : 'ID';
  }

  // Movement kinematics
  let nextX = prev.x;
  let targetY = 68;
  if (nextStatus === 'cruising') {
    nextX = (prev.x + 3.2) % 94;
    if (nextX < 6) nextX = 6;
    targetY = 66 + Math.sin(nextStep * 0.25) * 4;
  } else if (nextStatus === 'avoiding') {
    nextX = (prev.x + 2.8) % 94;
    if (nextX < 6) nextX = 6;
    targetY = 84; // Climb gently over kite/pine tree
  } else if (nextStatus === 'safe-hover') {
    targetY = prev.y;
  } else if (nextStatus === 'returning-home') {
    nextX = Math.max(10, prev.x - 4.5);
    targetY = 58;
  }

  const nextY = Number((prev.y + (targetY - prev.y) * 0.35).toFixed(1));
  const crossedKite = prev.x < 45 && nextX >= 45 && nextStatus !== 'safe-hover';
  const kitesSpotted = prev.kitesSpotted + (crossedKite ? 1 : 0);

  // Bounded audit trail (max 8 entries, O(1) memory)
  const auditLog = newEntry ? [newEntry, ...prev.auditLog].slice(0, 8) : prev.auditLog;

  return {
    step: nextStep,
    x: Number(nextX.toFixed(1)),
    y: nextY,
    targetY: Number(targetY.toFixed(1)),
    status: nextStatus,
    activeNistFn: nextNist,
    confidencePct: rawConfidence,
    latencyMs: budget.estimatedLatencyMs,
    heapChurnMb,
    kitesSpotted,
    auditLog,
  };
}

export function computeFairEvaluationMetrics(input: FairMetricsInput): FairMetricsResult {
  const minority = clamp(input.minorityRatioPct, 0.5, 50);
  const majority = 100 - minority;
  const isLeaky = input.split === 'random-frame-leaky';

  // Leaky random split memorizes adjacent video frames -> inflated apparent score
  const leakageInflationPct = isLeaky ? 19.4 : 0;

  // If no logit adjustment, model ignores rare obstacles -> high accuracy on sky, poor rare recall
  const rareObstacleRecallPct = input.useLogitAdjustment
    ? clamp(Number((isLeaky ? 95.2 : 84.6 - (10 - minority) * 0.4).toFixed(1)), 45, 98)
    : clamp(Number((isLeaky ? 68.0 : 21.5 + minority * 0.9).toFixed(1)), 12, 90);

  // Apparent raw pixel/frame accuracy is dominated by empty sky!
  const skyAccuracy = isLeaky ? 99.6 : 97.4;
  const apparentAccuracyPct = Number(
    ((majority / 100) * skyAccuracy + (minority / 100) * rareObstacleRecallPct).toFixed(1)
  );

  const precisionRare = input.useLogitAdjustment ? (isLeaky ? 93.8 : 82.1) : (isLeaky ? 71.0 : 38.4);
  const rareF1 = (2 * precisionRare * rareObstacleRecallPct) / (precisionRare + rareObstacleRecallPct);
  const macroF1Pct = Number(((96.5 + rareF1) / 2).toFixed(1));
  const prAucPct = Number((input.useLogitAdjustment ? (isLeaky ? 94.8 : 85.4) : (isLeaky ? 72.4 : 34.2)).toFixed(1));
  const calibrationEcePct = Number((input.useLogitAdjustment ? (isLeaky ? 1.8 : 3.1) : (isLeaky ? 2.4 : 14.6)).toFixed(1));

  const isTrustworthy = !isLeaky && input.useLogitAdjustment;

  let toddlerVerdict = '';
  if (isLeaky) {
    toddlerVerdict =
      'Uh-oh! Birdie peeked at almost-the-same photo before the test. The big number looks happy, but Birdie did not really learn!';
  } else if (!input.useLogitAdjustment) {
    toddlerVerdict =
      'Tricky score! Almost every picture is empty blue sky, so Birdie guessed "just sky!" and missed the tiny kites.';
  } else {
    toddlerVerdict =
      'Fair and honest! Birdie flew in a brand-new park and looked extra closely for tiny kites, eh!';
  }

  return {
    apparentAccuracyPct,
    macroF1Pct,
    rareObstacleRecallPct,
    prAucPct,
    calibrationEcePct,
    leakageInflationPct,
    isTrustworthy,
    toddlerVerdict,
  };
}
