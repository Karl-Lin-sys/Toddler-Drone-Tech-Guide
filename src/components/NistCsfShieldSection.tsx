import { useState } from 'react';
import { ShieldCheck, CheckSquare, Square } from 'lucide-react';
import { NIST_CSF_PILLARS } from '../data/engineeringContent';
import type { NistAuditEntry, NistFunctionCode } from '../utils/simulationLogic';

interface NistCsfShieldSectionProps {
  storyMode: 'toddler' | 'engineer';
  activeNistFn: NistFunctionCode;
  auditLog: NistAuditEntry[];
  checkedCodes: NistFunctionCode[];
  onToggleCheck: (code: NistFunctionCode) => void;
}

export function NistCsfShieldSection({
  storyMode,
  activeNistFn,
  auditLog,
  checkedCodes,
  onToggleCheck,
}: NistCsfShieldSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="safety-shield"
      aria-labelledby="safety-shield-heading"
      className="mx-auto max-w-7xl border-t border-slate-200 px-6 py-14"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium text-sky-700">
            NIST Cybersecurity Framework (CSF 2.0) Project Architecture
          </p>
          <h2
            id="safety-shield-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            {storyMode === 'toddler'
              ? 'Birdie’s Six-Step Safety Bubble (Govern to Recover)'
              : 'End-to-End NIST CSF 2.0 Governance, Protection & Failsafe Recovery'}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
            {storyMode === 'toddler'
              ? 'Just like wearing a bike helmet, knee pads, and holding a grown-up’s hand when crossing the street, Birdie follows six gentle safety rules every single flight, eh!'
              : 'Every stage of this UAV vision project—from dataset split provenance and signed model loading to bounded memory arenas and deterministic hover fallback—maps directly to NIST CSF 2.0 functions.'}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {checkedCodes.length} / {NIST_CSF_PILLARS.length}
            </span>
            <span>Safety Checks Confirmed</span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {!imgError ? (
              <img
                src="/src/assets/images/safety_shield_dome_1796916032806.jpg"
                alt="Friendly autonomous drone safely inside a clear blue protective dome beside a brass padlock and compass"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-slate-100 p-6 text-center text-sm font-medium text-slate-600">
                NIST Protective Safety Dome Illustration
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6 NIST CSF 2.0 Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {NIST_CSF_PILLARS.map((pillar) => {
          const isCurrent = pillar.code === activeNistFn;
          const isChecked = checkedCodes.includes(pillar.code);

          return (
            <div
              key={pillar.code}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                isCurrent
                  ? 'border-sky-600 bg-sky-50/60'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-800">
                    {pillar.code} · {pillar.name}
                  </span>
                  <span className="text-slate-500">
                    {isCurrent ? 'ACTIVE IN SANDBOX' : pillar.subcategories}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {storyMode === 'toddler' ? pillar.toddlerName : pillar.name}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {storyMode === 'toddler'
                    ? pillar.toddlerExplanation
                    : pillar.engineeringControl}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleCheck(pillar.code)}
                aria-pressed={isChecked}
                className="mt-4 flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {isChecked ? (
                  <CheckSquare
                    className="h-4 w-4 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <span>{pillar.checkPrompt}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Bounded NIST Audit Log */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-display text-base font-bold text-slate-900">
            Flight Safety Diary (Bounded O(1) Ring Log)
          </h3>
          <span className="font-mono text-xs text-slate-500">
            Max 8 recent events
          </span>
        </div>

        <ul className="mt-3 divide-y divide-slate-100">
          {auditLog.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-bold text-sky-700">
                  {entry.fn}
                </span>
                <span className="text-slate-800">{entry.summaryToddler}</span>
              </div>
              <span className="font-mono text-xs text-slate-500">
                Step {entry.step} · {entry.controlRef}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
