import { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, StepForward, ShieldCheck, AlertTriangle } from 'lucide-react';
import type {
  DroneSimParams,
  DroneSimState,
  FaultType,
  ModelPipeline,
} from '../utils/simulationLogic';

interface DroneSandboxProps {
  simState: DroneSimState;
  params: DroneSimParams;
  isFlying: boolean;
  storyMode: 'toddler' | 'engineer';
  onToggleFlight: () => void;
  onStep: () => void;
  onReset: () => void;
  onChangeParams: (next: Partial<DroneSimParams>) => void;
}

const FAULT_OPTIONS: { id: FaultType; label: string }[] = [
  { id: 'none', label: 'Clear Sky' },
  { id: 'heavy-fog', label: 'Heavy Fog' },
  { id: 'unsigned-model', label: 'Unsigned File' },
  { id: 'memory-spike', label: 'Memory Spill' },
];

export function DroneSandbox({
  simState,
  params,
  isFlying,
  storyMode,
  onToggleFlight,
  onStep,
  onReset,
  onChangeParams,
}: DroneSandboxProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Sky background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#E0F2FE');
    skyGrad.addColorStop(0.72, '#F8FAFC');
    skyGrad.addColorStop(1, '#DCFCE7');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    const drawCloud = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy - r * 0.2, r * 0.8, 0, Math.PI * 2);
      ctx.arc(cx + r * 1.7, cy + r * 0.05, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(110, 72, 22);
    drawCloud(490, 58, 26);

    // Ground & rolling meadow
    ctx.fillStyle = '#BBF7D0';
    ctx.fillRect(0, h - 68, w, 68);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(0, h - 22, w, 22);

    // Pine trees
    const treePositions = [65, 160, 290, 415, 580, 675];
    for (const tx of treePositions) {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(tx - 5, h - 86, 10, 22);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.moveTo(tx, h - 142);
      ctx.lineTo(tx - 24, h - 82);
      ctx.lineTo(tx + 24, h - 82);
      ctx.closePath();
      ctx.fill();
    }

    // Two colourful kites / obstacles along path
    const kites = [
      { nx: 46, ny: 56, label: 'Red Kite' },
      { nx: 78, ny: 60, label: 'Maple Kite' },
    ];
    for (const kite of kites) {
      const kx = (kite.nx / 100) * w;
      const ky = h - (kite.ny / 100) * (h - 60) - 35;

      // Kite diamond
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(kx, ky - 18);
      ctx.lineTo(kx + 14, ky);
      ctx.lineTo(kx, ky + 20);
      ctx.lineTo(kx - 14, ky);
      ctx.closePath();
      ctx.fill();

      // Tail string
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(kx, ky + 20);
      ctx.lineTo(kx - 8, ky + 44);
      ctx.stroke();

      // Detection box around kite when pipeline is running
      const detected = simState.confidencePct >= 55 && params.fault !== 'unsigned-model';
      ctx.strokeStyle = detected ? '#0284C7' : '#D97706';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(kx - 22, ky - 24, 44, 52);
      ctx.setLineDash([]);

      ctx.fillStyle = detected ? '#0369A1' : '#B45309';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(
        detected ? `${kite.label} ${simState.confidencePct}%` : 'Low Conf?',
        kx - 30,
        ky - 30
      );
    }

    // Drone coordinates
    const dx = (simState.x / 100) * w;
    const dy = h - (simState.y / 100) * (h - 60) - 35;

    // Camera vision cone
    ctx.fillStyle =
      simState.status === 'safe-hover'
        ? 'rgba(217, 119, 6, 0.14)'
        : 'rgba(2, 132, 199, 0.12)';
    ctx.beginPath();
    ctx.moveTo(dx, dy + 8);
    ctx.lineTo(dx + 120, dy - 38);
    ctx.lineTo(dx + 120, dy + 62);
    ctx.closePath();
    ctx.fill();

    // Protective NIST CSF shield bubble when hovering or protected
    if (simState.status === 'safe-hover' || simState.status === 'returning-home') {
      ctx.strokeStyle = '#0284C7';
      ctx.fillStyle = 'rgba(2, 132, 199, 0.10)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(dx, dy, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Drone body
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(dx - 22, dy - 8, 44, 16, 8);
    ctx.fill();

    // Drone arms & maple-red rotors
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx - 28, dy - 12);
    ctx.lineTo(dx + 28, dy - 12);
    ctx.stroke();

    ctx.fillStyle = '#DC2626';
    ctx.fillRect(dx - 38, dy - 16, 20, 4);
    ctx.fillRect(dx + 18, dy - 16, 20, 4);

    // Friendly camera eye
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(dx + 12, dy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Fog overlay based on fog slider
    const effectiveFog = params.fault === 'heavy-fog' ? Math.max(params.fogLevel, 78) : params.fogLevel;
    if (effectiveFog > 5) {
      ctx.fillStyle = `rgba(241, 245, 249, ${Math.min(0.76, effectiveFog / 115)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }, [simState, params]);

  const statusText =
    simState.status === 'cruising'
      ? 'NOMINAL · Cruising Safely'
      : simState.status === 'avoiding'
        ? 'ACTIVE · Climbing Over Kite'
        : simState.status === 'safe-hover'
          ? 'PROTECTED · Safe Hover Hold'
          : 'RECOVERING · Returning to Mat';

  const statusIsWarning = simState.status === 'safe-hover' || simState.status === 'returning-home';

  return (
    <section
      id="sandbox"
      aria-labelledby="sandbox-heading"
      className="mx-auto max-w-7xl px-6 py-10"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700">
            Interactive Flight &amp; NIST CSF 2.0 Sandbox
          </p>
          <h2
            id="sandbox-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {storyMode === 'toddler'
              ? 'Watch Little Birdie Fly Over the Maple Park'
              : 'Live UAV Perception, Latency & NIST Fail-Safe Loop'}
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span>Active NIST Function:</span>
          <span className="font-mono font-semibold text-slate-900">
            {simState.activeNistFn}
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              statusIsWarning ? 'text-amber-700' : 'text-emerald-700'
            }`}
            data-testid="drone-status-label"
          >
            {statusIsWarning ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {statusText}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left Zone: Visual Interactive Stage (65%) */}
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <canvas
              ref={canvasRef}
              width={720}
              height={360}
              data-testid="drone-sky-canvas"
              data-drone-status={simState.status}
              className="block h-auto w-full"
            />
          </div>

          {/* Real-time numeric metrics bar using tabular numerals */}
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-4">
            <div>
              <div className="text-xs text-slate-500">Eye Confidence</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
                {simState.confidencePct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Frame Time</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
                {simState.latencyMs.toFixed(1)} ms
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Memory Spill</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
                {simState.heapChurnMb.toFixed(2)} MB
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Kites Cleared</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-900">
                {simState.kitesSpotted}
              </div>
            </div>
          </div>

          <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-700">
            {storyMode === 'toddler'
              ? simState.auditLog[0]?.summaryToddler ??
                'Birdie is peeking ahead with clean eyes and a safe speed limit, eh!'
              : `Latest Control Event (${simState.auditLog[0]?.controlRef ?? 'NIST CSF 2.0'}): ${
                  simState.auditLog[0]?.summaryToddler ?? ''
                }`}
          </p>
        </div>

        {/* Right Zone: Control & Concept Deck (35%) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Flight Controls
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onToggleFlight}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isFlying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onStep}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
                Step
              </button>

              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-100 pt-4">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <label htmlFor="fog-slider">Canadian Morning Fog</label>
                <span className="font-mono tabular-nums text-slate-900">
                  {params.fogLevel}%
                </span>
              </div>
              <input
                id="fog-slider"
                type="range"
                min={0}
                max={95}
                value={params.fogLevel}
                onChange={(e) => onChangeParams({ fogLevel: Number(e.target.value) })}
                className="mt-1.5 w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                <label htmlFor="wind-slider">Park Breeze Speed</label>
                <span className="font-mono tabular-nums text-slate-900">
                  {params.windSpeed} km/h
                </span>
              </div>
              <input
                id="wind-slider"
                type="range"
                min={0}
                max={95}
                value={params.windSpeed}
                onChange={(e) => onChangeParams({ windSpeed: Number(e.target.value) })}
                className="mt-1.5 w-full accent-sky-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-700">
              Brain &amp; Memory Style
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'edge-int8-nmsfree', label: 'INT8 Zero-Leak' },
                  { id: 'naive-fp32-nms', label: 'Naive FP32' },
                ] as { id: ModelPipeline; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeParams({ pipeline: opt.id })}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    params.pipeline === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-700">
              Test NIST Safety Shield
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {FAULT_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChangeParams({ fault: f.id })}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    params.fault === f.id
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
