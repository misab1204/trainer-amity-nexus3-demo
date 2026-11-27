import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, X, Brain, AlertTriangle } from 'lucide-react';

export function DiagnosticModal({ scenario, mode, cognitiveDebt, onClose, onDiagnosticPass, onPaydownPass }) {
  const [answers, setAnswers] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [paydownChoice, setPaydownChoice] = useState(null);

  if (!mode) return null;

  if (mode === 'paydown') {
    const check = scenario.activeToken.paydownCheck;
    const handleVerifyPaydown = () => {
      const picked = check.options.find((o) => o.id === paydownChoice);
      if (!picked) return;
      if (picked.correct) {
        onPaydownPass();
      } else {
        setErrorMsg('Not quite — review the core invariant and try again to retire your Cognitive Debt.');
      }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
        <div className="w-full max-w-xl rounded-2xl border border-emerald-400/45 bg-[#0B1C34] p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-slate-700/70 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                <Brain className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Asymmetric Cognitive Debt Paydown</h3>
                <p className="text-xs text-emerald-300 font-mono">
                  Retiring {cognitiveDebt.toFixed(2)} CEU → 0.00 CEU · High-Velocity Window
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 text-sm font-medium text-slate-100 leading-relaxed">{check.prompt}</p>

          <div className="mt-4 space-y-2">
            {check.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPaydownChoice(opt.id);
                  setErrorMsg('');
                }}
                className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                  paydownChoice === opt.id
                    ? 'border-emerald-400 bg-emerald-500/15 text-white'
                    : 'border-slate-700 bg-[#071529] text-slate-300 hover:border-slate-500'
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-400/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              {errorMsg}
            </div>
          )}

          <div className="mt-5 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-300 hover:text-white">
              Later
            </button>
            <button
              type="button"
              disabled={!paydownChoice}
              onClick={handleVerifyPaydown}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-emerald-300 disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              Verify &amp; Clear Debt to 0.00 CEU
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Strike-3 Mandatory Hard Floor Diagnostic Review
  const diag = scenario.activeToken.diagnostic;
  const allAnswered = diag.questions.every((_, idx) => answers[idx] !== undefined);

  const handleVerifyDiagnostic = () => {
    const allCorrect = diag.questions.every((q, idx) => answers[idx] === q.correctIndex);
    if (allCorrect) {
      onDiagnosticPass();
    } else {
      setErrorMsg('One or more prerequisite checks missed — review the highlighted root concepts and retry to unlock.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-rose-500/60 bg-[#0B1A30] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-rose-500/25 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 border border-rose-400/50 text-rose-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-300">
                3-Strike Hard Floor Safeguard Engaged
              </span>
              <h3 className="text-base font-bold text-white">{diag.title}</h3>
              <p className="text-xs text-slate-300 mt-0.5">{diag.subtitle}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white" title="Minimize (Hard Floor remains locked)">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {diag.questions.map((item, qIdx) => (
            <div key={qIdx} className="rounded-xl border border-slate-700/80 bg-[#071529] p-3.5">
              <p className="text-xs font-bold text-white mb-2.5">{item.q}</p>
              <div className="space-y-1.5">
                {item.options.map((optText, oIdx) => {
                  const picked = answers[qIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
                        setErrorMsg('');
                      }}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                        picked
                          ? 'border-sky-400 bg-sky-500/20 text-white font-semibold'
                          : 'border-slate-700/70 bg-navy-900/60 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {optText}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-400/45 bg-rose-500/15 p-3 text-xs text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            {errorMsg}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/70 pt-4">
          <span className="font-mono text-[10.5px] text-slate-400">
            Anonymized bottleneck logged to {scenario.supervisorRole} Dashboard (0 raw logs shared)
          </span>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleVerifyDiagnostic}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-sky-300 disabled:opacity-40"
          >
            <CheckCircle2 className="h-4 w-4" />
            Pass Diagnostic &amp; Unlock Adaptive Flow
          </button>
        </div>
      </div>
    </div>
  );
}
