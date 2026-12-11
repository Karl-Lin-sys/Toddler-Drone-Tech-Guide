import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { OFFICIAL_CODE_MODULES } from '../data/engineeringContent';
import { estimateBigOBudget } from '../utils/simulationLogic';

interface OfficialCodeLabProps {
  storyMode: 'toddler' | 'engineer';
}

const RESOLUTIONS = [
  { label: '320 × 240 (Fast Toy View)', w: 320, h: 240 },
  { label: '640 × 480 (Balanced Drone Eye)', w: 640, h: 480 },
  { label: '1280 × 720 (Wide HD Park)', w: 1280, h: 720 },
];

export function OfficialCodeLab({ storyMode }: OfficialCodeLabProps) {
  const [activeId, setActiveId] = useState<'pytorch' | 'tensorflow' | 'opencv'>('pytorch');
  const [resIdx, setResIdx] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);

  const activeModule =
    OFFICIAL_CODE_MODULES.find((m) => m.id === activeId) ?? OFFICIAL_CODE_MODULES[0];
  const res = RESOLUTIONS[resIdx] ?? RESOLUTIONS[1];
  const edgeBudget = estimateBigOBudget(res.w, res.h, 'edge-int8-nmsfree');
  const naiveBudget = estimateBigOBudget(res.w, res.h, 'naive-fp32-nms');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeModule.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="safe-python"
      aria-labelledby="safe-python-heading"
      className="mx-auto max-w-7xl border-t border-slate-200 px-6 py-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-700">
            Official PyTorch · TensorFlow · OpenCV Documentation Only
          </p>
          <h2
            id="safe-python-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {storyMode === 'toddler'
              ? 'Clean Python Recipes With One Reusable Lunchbox'
              : 'Zero-Leak Official Python Code & Big-O Complexity Analysis'}
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600">
            {storyMode === 'toddler'
              ? activeModule.toddlerMetaphor
              : activeModule.officialDocBasis}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {OFFICIAL_CODE_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveId(mod.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeId === mod.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mod.id === 'pytorch'
                ? 'PyTorch'
                : mod.id === 'tensorflow'
                  ? 'TensorFlow'
                  : 'OpenCV'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Code Viewer */}
        <div className="min-w-0 lg:col-span-7 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3">
            <div className="truncate text-xs font-medium text-slate-300">
              {activeModule.frameworkName}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${activeModule.frameworkName} code`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Code
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{activeModule.code}</code>
          </pre>
        </div>

        {/* Right: Big-O Function Table & Interactive Budget Calculator */}
        <div className="min-w-0 lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-base font-bold text-slate-900">
              Per-Function Big-O Complexity
            </h3>
            <p className="mt-1 text-xs text-slate-500">{activeModule.antiLeakRule}</p>

            <div className="mt-4 divide-y divide-slate-100">
              {activeModule.functions.map((fn) => (
                <div key={fn.name} className="py-3 first:pt-0 last:pb-0">
                  <div className="font-mono text-xs font-semibold text-sky-800">
                    {fn.name}
                  </div>
                  <div className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-slate-700">
                    <div>
                      <span className="font-semibold text-slate-900">Time:</span>{' '}
                      <span className="font-mono">{fn.timeComplexity}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">Space:</span>{' '}
                      <span className="font-mono">{fn.spaceComplexity}</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{fn.toddlerNote}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-slate-900">
                Picture Size &amp; Speed Checker
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {edgeBudget.pixelsPerFrame.toLocaleString()} px
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {RESOLUTIONS.map((r, idx) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => setResIdx(idx)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    resIdx === idx
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {r.w}×{r.h}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                <div className="font-semibold text-emerald-900">
                  Zero-Leak Edge INT8
                </div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                  {edgeBudget.estimatedLatencyMs} ms
                </div>
                <div className="mt-0.5 font-mono text-slate-600">
                  +{edgeBudget.incrementalAllocKb} KB/frame ·{' '}
                  {edgeBudget.meetsRealTime30Fps ? '30 FPS OK' : 'Over 33ms'}
                </div>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
                <div className="font-semibold text-amber-900">
                  Naive FP32 + Realloc
                </div>
                <div className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                  {naiveBudget.estimatedLatencyMs} ms
                </div>
                <div className="mt-0.5 font-mono text-slate-600">
                  +{naiveBudget.incrementalAllocKb} KB/frame ·{' '}
                  {naiveBudget.meetsRealTime30Fps ? '30 FPS OK' : 'Too Slow!'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
