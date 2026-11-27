import React from 'react';
import { X, BarChart3, ShieldCheck, AlertOctagon, Lock } from 'lucide-react';

export function CohortDashboardModal({ open, scenario, liveAlerts, onClose }) {
  if (!open) return null;

  const cohort = scenario.cohortData;
  const allAlerts = [...liveAlerts, ...cohort.initialAlerts];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-sky-400/35 bg-[#0A192F] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-700/70 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-white">Anonymized Cohort &amp; Supervisor Dashboard</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  <Lock className="h-3 w-3" /> Zero Raw Mouse / Keystroke Logs
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {cohort.cohortName} · Supervisor Role: <span className="text-sky-300 font-semibold">{scenario.supervisorRole}</span> · Cohort Hash:{' '}
                <span className="font-mono text-slate-300">{scenario.cohortHash}</span>
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* KPI Strip */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
            <div className="text-xs text-emerald-200/80">Projected Cohort Completion</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-emerald-300 whitespace-nowrap">{cohort.completionRate}</span>
              <span className="font-mono text-xs text-slate-400">vs {cohort.staticBaseline} static</span>
            </div>
          </div>
          <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 p-4">
            <div className="text-xs text-sky-200/80">Avg Cognitive Debt Recovery</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-sky-300 whitespace-nowrap">{cohort.avgRecoveryMin}</span>
              <span className="font-mono text-xs text-slate-400">stall → resumption</span>
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-4">
            <div className="text-xs text-rose-200/80">3-Strike Hard Floor Alerts</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-rose-300">{allAlerts.length}</span>
              <span className="font-mono text-xs text-slate-400">anonymized persistence flags</span>
            </div>
          </div>
        </div>

        {/* Token Bottleneck Heatmap */}
        <div className="mt-5 rounded-2xl border border-slate-700/70 bg-[#071529] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
            <h3 className="text-sm font-bold text-white">Aggregate Token Bottleneck Heatmap (3-Vector Breakdown)</h3>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-sky-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Conceptual
              </span>
              <span className="flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Operational
              </span>
              <span className="flex items-center gap-1.5 text-violet-300">
                <span className="h-2.5 w-2.5 rounded-sm bg-violet-400" /> Emotional
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {cohort.tokens.map((row) => {
              const total = row.conceptual + row.operational + row.emotional;
              return (
                <div key={row.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">
                      <span className="font-mono text-sky-300 mr-2">{row.id}</span>
                      {row.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {row.conceptual}% Conceptual · {row.operational}% Operational · {row.emotional}% Emotional
                    </span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-navy-950 border border-slate-800">
                    <div style={{ width: `${row.conceptual}%` }} className="bg-sky-400" />
                    <div style={{ width: `${row.operational}%` }} className="bg-amber-400" />
                    <div style={{ width: `${row.emotional}%` }} className="bg-violet-400" />
                  </div>
                  {total >= 65 && (
                    <div className="text-[10.5px] font-mono text-amber-300">
                      ↑ Cohort Hotspot Detected: High aggregate friction — recommended for curriculum/SOP review
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Anonymized Escalation Feed */}
        <div className="mt-5 rounded-2xl border border-slate-700/70 bg-[#071529] p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertOctagon className="h-4 w-4 text-rose-400" />
              Live Anonymized Hard Floor Escalation Feed
            </h3>
            <span className="font-mono text-[10px] text-emerald-300 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> Edge Privacy Verified
            </span>
          </div>

          <div className="space-y-2">
            {allAlerts.map((al) => (
              <div
                key={al.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                  al.isLiveSession
                    ? 'border-rose-400/50 bg-rose-500/15 text-rose-100'
                    : 'border-slate-800 bg-navy-900/70 text-slate-300'
                }`}
              >
                <div>
                  <span className="font-mono font-bold text-white mr-2">{al.anonUser}</span>
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-300 mr-2">
                    {al.token}
                  </span>
                  <span>{al.reason}</span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                    al.isLiveSession
                      ? 'bg-rose-500/30 text-rose-200'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {al.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
