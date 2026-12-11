import { BIAS_SOLUTIONS } from '../data/engineeringContent';

interface RootCauseSolutionsSectionProps {
  storyMode: 'toddler' | 'engineer';
}

export function RootCauseSolutionsSection({
  storyMode,
}: RootCauseSolutionsSectionProps) {
  return (
    <section
      id="fix-it"
      aria-labelledby="fix-it-heading"
      className="mx-auto max-w-7xl border-t border-slate-200 px-6 py-14"
    >
      <p className="text-xs font-medium text-sky-700">
        Past 5-Year Peer-Reviewed ML Papers &amp; Resolved Official Framework Issues
      </p>
      <h2
        id="fix-it-heading"
        className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
      >
        {storyMode === 'toddler'
          ? 'Three Tricky Bugs Birdie Found—And How Science Fixes Them'
          : 'Root-Cause Diagnosis & 3 Theoretically Backed Bias / Defect Solutions'}
      </h2>
      <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">
        {storyMode === 'toddler'
          ? 'Sometimes a robot sees too much blue sky, trips on big numbers, or gets surprised by fluffy snow. Here are three smart fixes proven by real scientists!'
          : 'Zero speculation or informal troubleshooting: each root cause maps structural algorithmic defects and sampling bias directly to peer-reviewed theory (2021–2024) and resolved official issue trackers.'}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {BIAS_SOLUTIONS.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <div className="text-xs font-mono font-semibold text-sky-700">
                {item.indexLabel}. Root Cause &amp; Fix
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                {item.rootCauseTitle}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {storyMode === 'toddler'
                  ? item.toddlerStory
                  : item.structuralDefectDetail}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-emerald-700">
                  Proven Solution: {item.solutionTitle}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                  {storyMode === 'toddler'
                    ? item.solutionToddler
                    : item.solutionTheory}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Primary Source: </span>
              {item.primarySource}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
