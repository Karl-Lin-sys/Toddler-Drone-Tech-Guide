/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { DroneSandbox } from './components/DroneSandbox';
import { TechSelectionSection } from './components/TechSelectionSection';
import { OfficialCodeLab } from './components/OfficialCodeLab';
import { RootCauseSolutionsSection } from './components/RootCauseSolutionsSection';
import { NistCsfShieldSection } from './components/NistCsfShieldSection';
import {
  INITIAL_DRONE_STATE,
  stepDroneSimulation,
  type DroneSimParams,
  type DroneSimState,
  type NistFunctionCode,
} from './utils/simulationLogic';

const STORAGE_KEY_NIST = 'maplewing_nist_checks_v1';
const DEFAULT_CHECKS: NistFunctionCode[] = ['GV', 'PR'];

function loadSavedChecks(): NistFunctionCode[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_NIST);
    if (!raw) return DEFAULT_CHECKS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CHECKS;
    const validCodes: NistFunctionCode[] = ['GV', 'ID', 'PR', 'DE', 'RS', 'RC'];
    return parsed.filter(
      (item): item is NistFunctionCode =>
        typeof item === 'string' && validCodes.includes(item as NistFunctionCode)
    );
  } catch {
    return DEFAULT_CHECKS;
  }
}

export default function App() {
  const [storyMode, setStoryMode] = useState<'toddler' | 'engineer'>('toddler');
  const [isFlying, setIsFlying] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  const [simParams, setSimParams] = useState<DroneSimParams>({
    fogLevel: 10,
    windSpeed: 15,
    pipeline: 'edge-int8-nmsfree',
    fault: 'none',
    resolutionWidth: 640,
    resolutionHeight: 480,
  });

  const [simState, setSimState] = useState<DroneSimState>(INITIAL_DRONE_STATE);
  const [checkedCodes, setCheckedCodes] = useState<NistFunctionCode[]>(loadSavedChecks);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_NIST, JSON.stringify(checkedCodes));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [checkedCodes]);

  useEffect(() => {
    if (!isFlying) return;
    const timer = window.setInterval(() => {
      setSimState((prev) => stepDroneSimulation(prev, simParams));
    }, 260);
    return () => window.clearInterval(timer);
  }, [isFlying, simParams]);

  const handleToggleFlight = () => {
    setIsFlying((prev) => !prev);
  };

  const handleStep = () => {
    setSimState((prev) => stepDroneSimulation(prev, simParams));
  };

  const handleReset = () => {
    setIsFlying(false);
    setSimParams({
      fogLevel: 10,
      windSpeed: 15,
      pipeline: 'edge-int8-nmsfree',
      fault: 'none',
      resolutionWidth: 640,
      resolutionHeight: 480,
    });
    setSimState(INITIAL_DRONE_STATE);
  };

  const handleChangeParams = (next: Partial<DroneSimParams>) => {
    setSimParams((prev) => {
      const updated = { ...prev, ...next };
      setSimState((cur) => stepDroneSimulation(cur, updated));
      return updated;
    });
  };

  const handleToggleCheck = (code: NistFunctionCode) => {
    setCheckedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar isFlying={isFlying} onToggleFlight={handleToggleFlight} />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-6 pt-10 pb-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs font-medium text-sky-700">
                Canadian English Storybook · NIST CSF 2.0 · Peer-Reviewed Vision
              </div>
              <h1
                className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {storyMode === 'toddler'
                  ? 'Little Birdie Drone Learns to Fly Safe and Spot Kites, Eh!'
                  : 'Autonomous UAV Vision, Zero-Leak Edge Python & NIST CSF 2.0'}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                {storyMode === 'toddler'
                  ? 'Come meet Little Birdie! Birdie flies gently over Canadian pine trees using fast Linux picture slides, a reusable memory lunchbox, honest kite-spotting tests, and a six-step safety bubble.'
                  : 'An objective, zero-leakage engineering reference built on CVPR, ECCV, and NeurIPS (2023–2026) research, official PyTorch/TensorFlow/OpenCV APIs, and the NIST Cybersecurity Framework.'}
              </p>

              {/* Story vs Engineer View Switcher */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div
                  role="group"
                  aria-label="Explanation style"
                  className="grid w-full grid-cols-2 rounded-lg bg-slate-200/75 p-1 sm:inline-flex sm:w-auto"
                >
                  <button
                    type="button"
                    onClick={() => setStoryMode('toddler')}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer truncate ${
                      storyMode === 'toddler'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Toddler Story (CA)
                  </button>
                  <button
                    type="button"
                    onClick={() => setStoryMode('engineer')}
                    className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer truncate ${
                      storyMode === 'engineer'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Science &amp; Papers
                  </button>
                </div>

                <a
                  href="#sandbox"
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Try the Sky Sandbox
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-white">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_maple_drone_1796916031080.jpg"
                    alt="Friendly rounded autonomous quadcopter drone with maple-red propellers flying safely above green pine trees"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center bg-sky-50 p-8 text-center text-sm font-medium text-sky-900">
                    Little Birdie Maple Drone Illustration
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <DroneSandbox
          simState={simState}
          params={simParams}
          isFlying={isFlying}
          storyMode={storyMode}
          onToggleFlight={handleToggleFlight}
          onStep={handleStep}
          onReset={handleReset}
          onChangeParams={handleChangeParams}
        />

        <TechSelectionSection storyMode={storyMode} />

        <OfficialCodeLab storyMode={storyMode} />

        <RootCauseSolutionsSection storyMode={storyMode} />

        <NistCsfShieldSection
          storyMode={storyMode}
          activeNistFn={simState.activeNistFn}
          auditLog={simState.auditLog}
          checkedCodes={checkedCodes}
          onToggleCheck={handleToggleCheck}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-slate-500">
          <span>MapleWing Safe Drone Lab · Built in Canadian English</span>
          <span>NIST CSF 2.0 Aligned · Zero-Leak Official Reference Code</span>
        </div>
      </footer>
    </div>
  );
}
