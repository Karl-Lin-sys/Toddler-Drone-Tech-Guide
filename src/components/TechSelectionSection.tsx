import { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { TECH_PILLARS } from '../data/engineeringContent';
import {
  computeFairEvaluationMetrics,
  type SplitStrategy,
} from '../utils/simulationLogic';

interface TechSelectionSectionProps {
  storyMode: 'toddler' | 'engineer';
}

export function TechSelectionSection({ storyMode }: TechSelectionSectionProps) {
  const [selectedPillarId, setSelectedPillarId] = useState<string>(TECH_PILLARS[0].id);
  const [split, setSplit] = useState<SplitStrategy>('geo-temporal-disjoint');
  const [minorityRatioPct, setMinorityRatioPct] = useState<number>(2);
  const [useLogitAdjustment, setUseLogitAdjustment] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);

  const activePillar =
    TECH_PILLARS.find((p) => p.id === selectedPillarId) ?? TECH_PILLARS[0];

  const metrics = computeFairEvaluationMetrics({
    split,
    minorityRatioPct,
    useLogitAdjustment,
  });

  return (
    <section
      id="tech-picks"
      aria-labelledby="tech-picks-heading"
      className="mx-auto max-w-7xl border-t border-slate-200 px-6 py-14"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-sky-700">
            Past 3-Year Peer-Reviewed Tech Selection (CVPR · ECCV · NeurIPS)
          </p>
          <h2
            id="tech-picks-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {storyMode === 'toddler'
              ? 'Picking the Best Tools Without Cheating on the Test'
              : '4-Pillar Technology Selection & Fair Metric Verification'}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            {storyMode === 'toddler'
              ? 'Imagine sorting red triangles and blue circles on a wooden table. Even if 98 blocks are empty blue sky, Birdie still has to spot the 2 tiny red triangles—and we never let Birdie peek at the answer key!'
              : 'Every stack choice below is grounded in peer-reviewed top-conference papers (2023–2026) and high-star reproducible repositories, benchmarked strictly without temporal frame leakage or majority-class accuracy distortion.'}
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {!imgError ? (
              <img
                src="/src/assets/images/sensor_vision_blocks_1796916032107.jpg"
                alt="Friendly camera sensor sorting colourful red triangles, blue circles, and yellow blocks on a tidy workbench"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 p-6 text-center text-sm font-medium text-slate-600">
                Visual Sorting Workbench Illustration
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Engineering Pillar Selector */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TECH_PILLARS.map((pillar) => {
          const isActive = pillar.id === activePillar.id;
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setSelectedPillarId(pillar.id)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                isActive
                  ? 'border-sky-600 bg-sky-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-sky-700">
                  {pillar.indexLabel}
                </span>
                <span className="font-mono tabular-nums">{pillar.keyMetricValue}</span>
              </div>
              <div className="mt-2 font-display text-base font-bold text-slate-900">
                {storyMode === 'toddler' ? pillar.toddlerTitle : pillar.pillarTitle}
              </div>
              <div className="mt-1 text-xs text-slate-500">{pillar.originalReq}</div>
            </button>
          );
        })}
      </div>

      {/* Active Pillar Details */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
          <h3 className="font-display text-xl font-bold text-slate-900">
            {activePillar.indexLabel}. {activePillar.pillarTitle}
          </h3>
          <div className="text-xs text-slate-500">
            <span>{activePillar.keyMetricLabel}:</span>{' '}
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {activePillar.keyMetricValue}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <div className="text-xs font-semibold text-sky-700">
              Canadian Toddler Story
            </div>
            <p className="mt-1.5 text-base leading-relaxed text-slate-800">
              {activePillar.toddlerStory}
            </p>
            <div className="mt-4 text-xs font-semibold text-slate-500">
              Peer-Reviewed &amp; GitHub Primary Evidence
            </div>
            <p className="mt-1 text-sm text-slate-700">
              {activePillar.peerReviewedSource}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500">
              {activePillar.githubReference}
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Selected Production Stack
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900">
                {activePillar.selectedStack}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Baseline Rejected
              </div>
              <div className="mt-1 text-sm text-slate-700">
                {activePillar.baselineCompared}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Anti-Leakage &amp; Anti-Bias Evaluation Protocol
              </div>
              <div className="mt-1 text-sm leading-relaxed text-slate-700">
                {activePillar.antiBiasProtocol}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Anti-Leakage & Class-Imbalance Bias Explorer */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Interactive Fair-Score Tester (No Data Leakage, No Sky-Bias!)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Toggle how we split photos and balance tiny obstacles to see why raw Accuracy tricks engineers.
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
              metrics.isTrustworthy ? 'text-emerald-700' : 'text-amber-700'
            }`}
            data-testid="fair-verdict-badge"
          >
            {metrics.isTrustworthy ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            {metrics.isTrustworthy ? 'TRUSTWORTHY BENCHMARK' : 'BIASED OR LEAKY SCORE'}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <div className="text-xs font-semibold text-slate-700">
                Dataset Split Method
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSplit('geo-temporal-disjoint')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    split === 'geo-temporal-disjoint'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New-Park Split (Fair)
                </button>
                <button
                  type="button"
                  onClick={() => setSplit('random-frame-leaky')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    split === 'random-frame-leaky'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Random Frame (Leaky)
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="rare-ratio">Rare Kite / Wire Share in Sky</label>
                <span className="font-mono tabular-nums text-slate-900">
                  {minorityRatioPct}%
                </span>
              </div>
              <input
                id="rare-ratio"
                type="range"
                min={1}
                max={25}
                value={minorityRatioPct}
                onChange={(e) => setMinorityRatioPct(Number(e.target.value))}
                className="mt-1.5 w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
              <label
                htmlFor="logit-adj-toggle"
                className="text-xs font-semibold text-slate-800 cursor-pointer"
              >
                Logit Adjustment for Rare Obstacles
              </label>
              <input
                id="logit-adj-toggle"
                type="checkbox"
                checked={useLogitAdjustment}
                onChange={(e) => setUseLogitAdjustment(e.target.checked)}
                className="h-4 w-4 accent-sky-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">Raw Accuracy (Misleading)</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  {metrics.apparentAccuracyPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">Rare Obstacle Recall</div>
                <div
                  className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                    metrics.rareObstacleRecallPct < 50 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {metrics.rareObstacleRecallPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">Macro-F1 / PR-AUC</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  {metrics.macroF1Pct}% / {metrics.prAucPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5">
                <div className="text-xs text-slate-500">Calibration Error (ECE)</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  {metrics.calibrationEcePct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5 sm:col-span-2">
                <div className="text-xs text-slate-500">Data-Leakage Score Inflation</div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
                  +{metrics.leakageInflationPct}% fake boost
                </div>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              <span className="font-semibold text-slate-900">Birdie’s Note: </span>
              {metrics.toddlerVerdict}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
