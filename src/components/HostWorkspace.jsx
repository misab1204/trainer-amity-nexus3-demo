import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Square,
  Layers,
  Eye,
  Clock,
  HeartPulse,
  GraduationCap,
  Landmark,
  Briefcase,
} from 'lucide-react';
import { VisualDiagram } from './VisualDiagrams';
import { MODALITY_WEIGHTS } from '../data/scenarios';
import { InfoTip } from './InfoTip';

const SECTOR_ICONS = {
  education: GraduationCap,
  healthcare: HeartPulse,
  government: Landmark,
  corporate: Briefcase,
};

export function HostWorkspace({
  scenario,
  activeAdaptation,
  showSensorOverlay,
  tokenMastered,
  cognitiveDebt,
  onWrongAttempt,
  onMasterySuccess,
  onCompleteAdaptedStep,
  adaptedCompleted,
  onOpenPaydown,
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [submissionFeedback, setSubmissionFeedback] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});

  const token = scenario.activeToken;
  const SectorIcon = SECTOR_ICONS[scenario.id] || Layers;

  useEffect(() => {
    setSelectedOption(null);
    setSubmissionFeedback(null);
    setCheckedSteps({});
  }, [scenario.id]);

  useEffect(() => {
    setCheckedSteps({});
  }, [activeAdaptation?.vector]);

  const handleSubmitTask = () => {
    if (!selectedOption) return;
    const chosen = token.activeTask.options.find((o) => o.id === selectedOption);
    if (!chosen) return;
    setSubmissionFeedback(chosen);
    if (chosen.correct) {
      onMasterySuccess();
    } else {
      onWrongAttempt();
    }
  };

  const toggleMicroStep = (id) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const adaptationData = activeAdaptation ? token.adaptations[activeAdaptation.vector] : null;
  const modalityMeta = activeAdaptation ? MODALITY_WEIGHTS[activeAdaptation.meta.modalityKey] : MODALITY_WEIGHTS.M1_ACTIVE;

  const microStepList = adaptationData?.steps || [];
  const checkedCount = microStepList.filter((s) => checkedSteps[s.id]).length;

  return (
    <div className="space-y-4 pb-6">
      {/* Original Host Platform Chrome Banner */}
      <div className={`rounded-2xl border border-slate-600/50 bg-gradient-to-r ${scenario.hostAccent} p-4 backdrop-blur-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900/90 border border-slate-500/40 text-sky-300 shadow-inner">
              <SectorIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white tracking-tight">{scenario.hostPlatform}</span>
                <span className="rounded-full bg-slate-900/70 border border-slate-500/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-200">
                  Original Host Platform
                </span>
                <InfoTip
                  title="Zero-Migration Host Website"
                  body="This left area represents the platform your university, hospital, ministry, or company already uses. Nothing is migrated—trAIner plugs straight in via standard APIs."
                  techNote={scenario.hostBadge}
                  align="left"
                />
              </div>
              <p className="text-xs text-slate-300/90 mt-0.5">
                Study &amp; work material stays untouched · Standards remain fixed
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              <Lock className="h-3.5 w-3.5" />
              {scenario.guardrailLabel}
            </span>
          </div>
        </div>

        {/* Lesson Stepper (Knowledge Tokens) */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {scenario.tokens.map((t, idx) => {
            const isActive = t.status === 'active' && !tokenMastered;
            const isDone = t.status === 'mastered' || (t.status === 'active' && tokenMastered);
            return (
              <div
                key={t.id}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                  isDone
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                    : isActive
                    ? 'border-sky-400/50 bg-sky-500/15 text-white shadow-[0_0_15px_rgba(56,189,248,0.12)]'
                    : 'border-slate-700/70 bg-navy-900/50 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : isActive ? (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-400 text-[10px] font-bold text-navy-950">
                    {idx + 1}
                  </span>
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] opacity-80">Step {idx + 1}</span>
                    <span className="font-mono text-[10px] text-sky-300/90">{t.ceu.toFixed(1)} pts</span>
                  </div>
                  <div className="truncate font-semibold">{t.title}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Study / Work Material Container */}
      <div className="rounded-2xl border border-slate-700/70 bg-[#0A1628]/95 p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-700/60 pb-3.5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-slate-800 border border-slate-600/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                CURRENT STEP · {token.id}
              </span>
              <InfoTip
                title="Bite-Sized Lesson Block (Knowledge Token)"
                body={`trAIner automatically breaks long lectures, PDFs, or big tasks into smaller steps. Expected baseline: ${token.tauBaseDemoSec}s (demo scale).`}
                techNote={`Bloom L${token.bloomLevel} · ${token.complexityCeu.toFixed(1)} CEU · Baseline ${token.tauBaseDemoSec}s`}
                align="left"
              />
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-white leading-snug">{token.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{token.subtitle}</p>
          </div>
          {showSensorOverlay && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] text-sky-300">
              <Eye className="h-3 w-3" />
              Hover or circle mouse below to test live tracking
            </span>
          )}
        </div>

        {/* Dense Study / Task Blocks */}
        <div className="mt-4 space-y-3.5">
          {token.denseBlocks.map((block) => (
            <div
              key={block.id}
              data-dense="true"
              data-zone-label={block.heading.slice(0, 28)}
              className={`rounded-xl border p-4 transition ${
                showSensorOverlay
                  ? 'border-dashed border-slate-600/80 bg-[#071120] hover:border-amber-400/60'
                  : 'border-slate-700/70 bg-[#071120]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  {block.heading}
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                  <span>Dense Section</span>
                  <InfoTip
                    title="Dense Reading / Code Zone"
                    body="Hard sections get extra attention from Struggle Radar. Lingering or circling your mouse here signals you may be confused."
                    techNote={`Content density ρ = ${token.densityScore.toFixed(2)}`}
                    align="right"
                  />
                </span>
              </div>
              {block.isCode ? (
                <pre className="overflow-x-auto rounded-lg bg-[#040B16] border border-slate-800 p-3 font-mono text-xs leading-relaxed text-sky-100">
                  <code>{block.body}</code>
                </pre>
              ) : (
                <p className="text-sm leading-relaxed text-slate-200">{block.body}</p>
              )}
            </div>
          ))}
        </div>

        {/* IN-WORKFLOW ADAPTIVE MODALITY DRAWER (Matches the Right-Side trAIner AI Indigo Theme!) */}
        {activeAdaptation && adaptationData && (
          <div className="mt-5 rounded-2xl border-2 border-indigo-400/70 bg-gradient-to-b from-[#1B2452] to-[#11193B] p-4 shadow-[0_0_35px_rgba(99,102,241,0.28)]">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-indigo-400/25 pb-3">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-400/25 border border-indigo-300/45 text-sky-300">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-500/30 border border-indigo-300/40 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-100">
                      Injected by trAIner AI
                    </span>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                      Easier Format · {modalityMeta.label}
                    </span>
                    <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                      Detected: {activeAdaptation.meta.shortLabel} ({Math.round(activeAdaptation.confidence * 100)}%)
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-white">{adaptationData.title}</h3>
                  <p className="text-xs text-indigo-100/85 mt-0.5">{activeAdaptation.rationale}</p>
                </div>
              </div>

              {/* Accuracy Check Pill */}
              <div className="flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Accuracy Check: {token.requiredConcepts.length}/{token.requiredConcepts.length} Key Ideas Kept ✓</span>
                <InfoTip
                  title="No Watered-Down Content"
                  body="Before showing an easier diagram or summary, trAIner verifies that every mandatory concept from the original lesson is still preserved accurately."
                  techNote={`Generative Fidelity Gate · ${modalityMeta.code} (w = ${modalityMeta.weight.toFixed(2)})`}
                  align="right"
                />
              </div>
            </div>

            {/* Modality Body */}
            <div className="mt-3.5">
              {activeAdaptation.vector === 'CONCEPTUAL' && (
                <div className="space-y-3">
                  <VisualDiagram type={adaptationData.diagramType} />
                  <div className="rounded-xl border border-indigo-300/30 bg-indigo-500/15 px-3.5 py-2.5 text-xs text-sky-100">
                    <span className="font-bold text-sky-300">Simple Takeaway: </span>
                    {adaptationData.keyTakeaway}
                  </div>
                </div>
              )}

              {activeAdaptation.vector === 'OPERATIONAL' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-indigo-100">
                    <span>Follow these 3 tiny steps right now — your main deadline stays untouched:</span>
                    <span className="font-mono font-semibold text-amber-300">
                      {checkedCount}/{microStepList.length} Done
                    </span>
                  </div>
                  {microStepList.map((step) => {
                    const done = Boolean(checkedSteps[step.id]);
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => toggleMicroStep(step.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                          done
                            ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-100'
                            : 'border-indigo-400/25 bg-[#121A3D] text-slate-200 hover:border-amber-400/50'
                        }`}
                      >
                        {done ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-bold ${done ? 'line-through opacity-80' : 'text-white'}`}>
                              {step.title}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-200">
                              <Clock className="h-2.5 w-2.5" />
                              {step.time}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">{step.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeAdaptation.vector === 'EMOTIONAL' && (
                <div className="space-y-3 rounded-xl border border-violet-400/35 bg-violet-500/15 p-4">
                  <p className="text-sm leading-relaxed text-violet-100">{adaptationData.analogy}</p>
                  <ul className="space-y-1.5 pt-1">
                    {adaptationData.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-300" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Explainable Footer & Step Completion CTA */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-400/20 pt-3">
              <div className="text-[11px] font-mono text-indigo-200">
                Learning Debt added: +{(token.complexityCeu * (1 - modalityMeta.weight)).toFixed(2)} pts (repaid when pace recovers)
              </div>
              <div className="flex items-center gap-2">
                {!adaptedCompleted ? (
                  <button
                    type="button"
                    onClick={onCompleteAdaptedStep}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-1.5 text-xs font-bold text-navy-950 hover:bg-sky-300 transition shadow"
                  >
                    Mark Helper Step Done
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenPaydown}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-navy-950 hover:bg-emerald-300 transition shadow"
                  >
                    Back on Track · Clear Debt Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Final Mastery Check (Host Platform Assessment) */}
        <div className="mt-5 rounded-xl border border-slate-700/80 bg-[#071120] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <span>Final Mastery Check (Full Credit)</span>
              <InfoTip
                title="Standard Mastery Check"
                body="Everyone still passes the exact same real check required by the institution—trAIner changes how you learn, never the passing bar."
                techNote="Active Mastery Verification (M1 · w = 1.00)"
                align="left"
              />
            </span>
            {tokenMastered && cognitiveDebt <= 0.01 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed · 0.00 pts Debt · On Time
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-white mb-3">{token.activeTask.prompt}</p>

          <div className="space-y-2">
            {token.activeTask.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedOption(opt.id);
                    setSubmissionFeedback(null);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/15 text-white'
                      : 'border-slate-700/70 bg-navy-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                      isSelected ? 'border-sky-400 bg-sky-400 text-navy-950' : 'border-slate-500 text-slate-400'
                    }`}
                  >
                    {opt.id.toUpperCase()}
                  </span>
                  <span className="leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!selectedOption}
              onClick={handleSubmitTask}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              Submit Answer
            </button>
            <span className="text-[11px] text-slate-400">
              Tip: Picking a wrong answer tests live <span className="font-semibold text-rose-300">Wrong Tries</span> detection.
            </span>
          </div>

          {submissionFeedback && (
            <div
              className={`mt-3 flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                submissionFeedback.correct
                  ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-400/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {submissionFeedback.correct ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span>{submissionFeedback.feedback}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
