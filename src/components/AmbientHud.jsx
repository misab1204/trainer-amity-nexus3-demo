import React, { useState, useRef } from 'react';
import {
  Activity,
  Brain,
  ShieldAlert,
  Lock,
  Mic,
  MicOff,
  Send,
  ChevronDown,
  ChevronUp,
  Gauge,
  CheckCircle2,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { InfoTip } from './InfoTip';

export function AmbientHud({
  scenario,
  metrics,
  cognitiveDebt,
  modalityDeficit,
  dwellDebt,
  paidDebt,
  velocity,
  strikeCount,
  hardFloorLocked,
  failedAttempts,
  activeAdaptation,
  onClassifyBlocker,
  onQuickVector,
  onOpenDiagnostic,
  onOpenPaydown,
  outboundPayload,
}) {
  const [blockerText, setBlockerText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  const friction = metrics.frictionScore;
  const frictionStatus =
    friction >= 0.7
      ? {
          label: 'Stuck — Help Ready',
          color: 'text-rose-200',
          bar: 'bg-rose-500',
          pill: 'bg-rose-500/20 border-rose-400/45',
        }
      : friction >= 0.4
      ? {
          label: 'Getting Tough',
          color: 'text-amber-200',
          bar: 'bg-amber-400',
          pill: 'bg-amber-500/20 border-amber-400/45',
        }
      : {
          label: 'Going Smoothly',
          color: 'text-emerald-200',
          bar: 'bg-emerald-400',
          pill: 'bg-emerald-500/20 border-emerald-400/45',
        };

  const velocityRegime =
    velocity > 1.2
      ? { label: 'Fast Recovery', cls: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/40' }
      : velocity < 0.8
      ? { label: 'Slowed Down', cls: 'text-amber-200 bg-amber-500/20 border-amber-400/40' }
      : { label: 'Steady Pace', cls: 'text-sky-200 bg-sky-500/20 border-sky-400/40' };

  const handleSubmitBlocker = async (e) => {
    e.preventDefault();
    if (!blockerText.trim() || hardFloorLocked || classifying) return;
    setClassifying(true);
    await onClassifyBlocker(blockerText.trim());
    setBlockerText('');
    setClassifying(false);
  };

  const toggleVoice = () => {
    if (!SpeechRecognition || hardFloorLocked) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) setBlockerText(transcript);
      setIsListening(false);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  return (
    <aside className="rounded-3xl border border-indigo-400/40 bg-gradient-to-b from-[#171F46] via-[#12193A] to-[#0D132E] p-3 shadow-[0_0_45px_rgba(99,102,241,0.18)] space-y-2.5">
      {/* HUD Title Strip */}
      <div className="flex items-center justify-between rounded-2xl border border-indigo-300/30 bg-[#1F2A5A]/90 px-3.5 py-2 shadow-md">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
          </span>
          <span className="text-xs font-extrabold tracking-wide text-white uppercase">
            tr<span className="text-sky-400">AI</span>ner AI Layer
          </span>
          <InfoTip
            title="trAIner AI Layer (Side-by-Side Overlay)"
            body="This panel is trAIner's invisible study buddy sitting next to the original website. The study material on the left stays untouched while trAIner watches for struggle and steps in to help."
            techNote="LTI / API Ambient Middleware Overlay"
            align="right"
          />
        </div>
        <span className="rounded-full border border-indigo-300/30 bg-indigo-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-100">
          Invisible Study Buddy
        </span>
      </div>

      {/* MODULE 1: STRUGGLE RADAR */}
      <div className="rounded-2xl border border-indigo-300/20 bg-[#1C2652]/85 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Activity className="h-4 w-4 text-sky-400" />
            <span>1. Struggle Radar</span>
            <InfoTip
              title="Struggle Radar"
              body="Watches active reading time, mouse hesitation, scrolling back and forth, and wrong attempts locally on your device so trAIner spots confusion early—before you fail an exam."
              techNote="Edge Behavioral Telemetry"
              align="right"
            />
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-200">
            <Lock className="h-2.5 w-2.5" /> On-Device Only
          </span>
        </div>

        {/* Struggle Level Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
              <span>Struggle Level</span>
              <InfoTip
                title="Struggle Level (0.00 to 1.00)"
                body="Combines your reading time, mouse hesitation, up/down scrolling, and wrong tries into one score. Below 0.40 is smooth; 0.70+ triggers automatic AI help."
                techNote="Composite Friction F(t) = 0.35·Dwell + 0.25·Cursor + 0.20·Scroll + 0.20·Attempts"
                align="right"
              />
            </span>
            <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${frictionStatus.pill} ${frictionStatus.color}`}>
              {friction.toFixed(2)} · {frictionStatus.label}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0C122B] border border-indigo-400/25">
            <div
              className={`h-full rounded-full transition-all duration-300 ${frictionStatus.bar}`}
              style={{ width: `${Math.min(100, Math.round(friction * 100))}%` }}
            />
          </div>
        </div>

        {/* 4 Live Signal Cells */}
        <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div className="rounded-xl bg-[#121A3D] border border-indigo-400/20 px-2.5 py-2">
            <div className="flex items-center justify-between gap-1 text-[10px] text-indigo-200/80 font-sans">
              <span>Time on Page</span>
              <InfoTip
                title="Time on Page"
                body="Measures active, focused time spent on this step compared to its expected baseline. Pauses automatically if you switch tabs. Scaled at 1s = 15s for live demos."
                techNote="Active Dwell (τ_dwell vs τ_base)"
                align="left"
              />
            </div>
            <div className="mt-0.5 font-bold text-slate-100">
              {metrics.activeDwellSec.toFixed(1)}s{' '}
              <span className="text-indigo-200/60 font-normal">/ {scenario.activeToken.tauBaseDemoSec}s</span>
            </div>
          </div>

          <div className="rounded-xl bg-[#121A3D] border border-indigo-400/20 px-2.5 py-2">
            <div className="flex items-center justify-between gap-1 text-[10px] text-indigo-200/80 font-sans">
              <span>Mouse Hesitation</span>
              <InfoTip
                title="Mouse Hesitation"
                body="Detects circling, jittery re-reading, or lingering over dense paragraphs and code blocks—a silent clue that a concept feels confusing."
                techNote="Cursor Tortuosity + Dense Micro-Hover"
                align="right"
              />
            </div>
            <div className={`mt-0.5 font-bold ${metrics.tortuosity >= 2.8 ? 'text-amber-300' : 'text-sky-300'}`}>
              {metrics.tortuosity.toFixed(2)}x{' '}
              <span className="text-[9.5px] font-normal text-indigo-200/65">
                ({metrics.hoverTension > 0.35 ? 'Hovering!' : 'Normal'})
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-[#121A3D] border border-indigo-400/20 px-2.5 py-2">
            <div className="flex items-center justify-between gap-1 text-[10px] text-indigo-200/80 font-sans">
              <span>Up/Down Scrolling</span>
              <InfoTip
                title="Up/Down Scrolling"
                body="Counts how many times you rapidly scroll up and down within 10 seconds hunting back for context you missed."
                techNote="Scroll Thrashing (10s direction flips)"
                align="left"
              />
            </div>
            <div className={`mt-0.5 font-bold ${metrics.scrollFlips >= 3 ? 'text-amber-300' : 'text-slate-100'}`}>
              {metrics.scrollFlips} flips
            </div>
          </div>

          <div className="rounded-xl bg-[#121A3D] border border-indigo-400/20 px-2.5 py-2">
            <div className="flex items-center justify-between gap-1 text-[10px] text-indigo-200/80 font-sans">
              <span>Wrong Tries</span>
              <InfoTip
                title="Wrong Tries"
                body="Counts incorrect answers submitted on the current step so trAIner knows when practice attempts are stalling."
                techNote="Failed Mastery Attempts (S_attempt)"
                align="right"
              />
            </div>
            <div className={`mt-0.5 font-bold ${failedAttempts > 0 ? 'text-rose-300' : 'text-slate-100'}`}>
              {failedAttempts} retries
            </div>
          </div>
        </div>
      </div>

      {/* MODULE 2: LEARNING DEBT & PACE */}
      <div className="rounded-2xl border border-indigo-300/20 bg-[#1C2652]/85 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Brain className="h-4 w-4 text-sky-400" />
            <span>2. Learning Debt &amp; Pace</span>
            <InfoTip
              title="Learning Debt & Pace"
              body="Think of Learning Debt like a credit card for brainpower: switching to a lighter diagram or quick checklist gives temporary relief, then trAIner slips the missed practice back in once you speed up."
              techNote="Cognitive Debt Balance & Dynamic Velocity Engine"
              align="right"
            />
          </div>
          <span className="font-mono text-[10px] text-emerald-300 font-semibold">100% Mastery Kept</span>
        </div>

        <div className="mt-2.5 flex items-end justify-between rounded-xl bg-[#121A3D] border border-indigo-400/25 p-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-indigo-200/75">
              <span>Debt Owed</span>
              <InfoTip
                title="Debt Owed (CEU Points)"
                body="Shows how much deeper practice you still owe after using an easier format or taking extra time. The Golden Rule: total required mastery never drops—you clear this to 0.00 before finishing."
                techNote="D_cog(t) in Cognitive Effort Units (CEU)"
                align="left"
              />
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className={`font-mono text-2xl font-extrabold ${cognitiveDebt > 0.05 ? 'text-amber-300' : 'text-emerald-400'}`}>
                {cognitiveDebt.toFixed(2)}
              </span>
              <span className="font-mono text-xs text-indigo-200/70">pts (CEU)</span>
            </div>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-1 text-[10px] text-indigo-200/75">
              <Gauge className="h-3 w-3 text-sky-400" />
              <span>Your Pace</span>
              <InfoTip
                title="Your Pace"
                body="Tracks your live learning speed. When your pace rebounds to Fast Recovery, trAIner opens a quick verification check to clear your Learning Debt."
                techNote="Dynamic Velocity V(t)"
                align="right"
              />
            </div>
            <div className={`mt-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${velocityRegime.cls}`}>
              {velocity.toFixed(2)}x · {velocityRegime.label}
            </div>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-indigo-200/75 px-0.5">
          <span>Format Gap: +{modalityDeficit.toFixed(2)}</span>
          <span>Extra Time: +{dwellDebt.toFixed(2)}</span>
          <span className="text-emerald-300">Repaid: −{paidDebt.toFixed(2)}</span>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-300/90 leading-snug">
          Credit card for brainpower — easier formats add temporary debt that gets repaid once you regain momentum.
        </p>

        {cognitiveDebt > 0.05 && (
          <button
            type="button"
            onClick={onOpenPaydown}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/45 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Clear {cognitiveDebt.toFixed(2)} pts Debt (Quick Check)
          </button>
        )}
      </div>

      {/* MODULE 3: ANTI-SHORTCUT SAFETY NET */}
      <div
        className={`rounded-2xl border p-3 shadow-lg transition ${
          hardFloorLocked
            ? 'border-rose-500/70 bg-rose-950/45 shadow-[0_0_20px_rgba(244,63,94,0.25)]'
            : 'border-indigo-300/20 bg-[#1C2652]/85'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <ShieldAlert className={`h-4 w-4 ${hardFloorLocked ? 'text-rose-400' : 'text-amber-400'}`} />
            <span>3. Anti-Shortcut Safety Net</span>
            <InfoTip
              title="Anti-Shortcut Safety Net (3 Strikes)"
              body="Stops anyone from gaming the AI with constant excuses. After 3 consecutive simplified modes, trAIner locks shortcuts, gives a 3-question check-up to find the real gap, and alerts the supervisor anonymously."
              techNote="3-Strike Hard Floor Safeguard"
              align="right"
            />
          </div>
          <span className="font-mono text-[10.5px] font-bold text-indigo-100">
            Strikes: {strikeCount} / 3
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((slot) => {
            const active = strikeCount >= slot;
            return (
              <div
                key={slot}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 font-mono text-[10.5px] font-bold transition ${
                  active
                    ? slot === 3
                      ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                      : 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                    : 'border-indigo-400/20 bg-[#121A3D] text-slate-400'
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${active ? (slot === 3 ? 'bg-rose-400' : 'bg-amber-400') : 'bg-slate-600'}`} />
                Strike {slot}
              </div>
            );
          })}
        </div>

        {hardFloorLocked ? (
          <div className="mt-2.5 space-y-2">
            <div className="rounded-lg bg-rose-500/15 border border-rose-400/40 p-2 text-[11px] text-rose-200">
              <strong>Shortcuts Locked:</strong> 3 stalls in a row triggered a quick check-up to find what&apos;s missing. An anonymous alert was sent to{' '}
              <span className="underline">{scenario.supervisorRole}</span>.
            </div>
            <button
              type="button"
              onClick={onOpenDiagnostic}
              className="w-full rounded-lg bg-rose-500 py-1.5 text-xs font-bold text-white hover:bg-rose-400 transition"
            >
              Start Quick Check-Up
            </button>
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-slate-300/90">
            Prevents shortcut gaming — 3 stalls in a row pause easier formats and launch a quick root-cause check-up.
          </p>
        )}
      </div>

      {/* MODULE 4: TELL TRAINER YOU'RE STUCK */}
      <div className="rounded-2xl border border-indigo-300/20 bg-[#1C2652]/85 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4 text-sky-400" />
            <span>4. Tell trAIner You&apos;re Stuck</span>
            <InfoTip
              title="3-Way Blocker Detector"
              body="Type, speak, or tap how you feel. AI sorts your blocker into Confusion (gives a visual diagram), No Time (breaks into 3 quick steps), or Burned Out (gives an easy 2-min summary)."
              techNote="3-Vector NLP Blocker Classifier"
              align="right"
              side="top"
            />
          </div>
          {activeAdaptation && (
            <span className="font-mono text-[9.5px] text-sky-300">
              Active: {activeAdaptation.meta.shortLabel}
            </span>
          )}
        </div>

        {/* 1-Click Quick-Demo Chips */}
        <div className="grid grid-cols-3 gap-1.5 mb-2.5">
          <button
            type="button"
            disabled={hardFloorLocked}
            onClick={() => onQuickVector('CONCEPTUAL')}
            className="rounded-lg border border-sky-400/40 bg-sky-500/15 py-1.5 px-1 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/25 disabled:opacity-35 disabled:cursor-not-allowed transition"
          >
            {hardFloorLocked ? '🔒 ' : ''}Confused
          </button>
          <button
            type="button"
            disabled={hardFloorLocked}
            onClick={() => onQuickVector('OPERATIONAL')}
            className="rounded-lg border border-amber-400/40 bg-amber-500/15 py-1.5 px-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/25 disabled:opacity-35 disabled:cursor-not-allowed transition"
          >
            {hardFloorLocked ? '🔒 ' : ''}No Time
          </button>
          <button
            type="button"
            disabled={hardFloorLocked}
            onClick={() => onQuickVector('EMOTIONAL')}
            className="rounded-lg border border-violet-400/40 bg-violet-500/15 py-1.5 px-1 text-[11px] font-semibold text-violet-100 hover:bg-violet-500/25 disabled:opacity-35 disabled:cursor-not-allowed transition"
          >
            {hardFloorLocked ? '🔒 ' : ''}Burned Out
          </button>
        </div>

        <form onSubmit={handleSubmitBlocker} className="flex items-center gap-1.5">
          <input
            type="text"
            disabled={hardFloorLocked}
            value={blockerText}
            onChange={(e) => setBlockerText(e.target.value)}
            placeholder={
              hardFloorLocked
                ? 'Locked until check-up passes...'
                : "Type or speak what's blocking you..."
            }
            className="w-full rounded-lg border border-indigo-400/25 bg-[#121A3D] px-2.5 py-1.5 text-xs text-white placeholder-slate-400 focus:border-sky-400 focus:outline-none disabled:opacity-40"
          />
          <button
            type="button"
            disabled={!SpeechRecognition || hardFloorLocked}
            onClick={toggleVoice}
            title={SpeechRecognition ? 'Voice input' : 'Voice input not supported in this browser'}
            className={`rounded-lg border p-1.5 transition disabled:opacity-35 ${
              isListening
                ? 'border-rose-400 bg-rose-500/20 text-rose-300 animate-pulse'
                : 'border-indigo-400/25 bg-[#121A3D] text-slate-300 hover:border-sky-400'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            type="submit"
            disabled={hardFloorLocked || !blockerText.trim() || classifying}
            className="rounded-lg bg-sky-400 p-1.5 text-navy-950 hover:bg-sky-300 disabled:opacity-35 transition"
            title="Get Tailored Help"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* MODULE 5: ON-DEVICE PRIVACY */}
      <div className="rounded-2xl border border-indigo-300/20 bg-[#1C2652]/85 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <EyeOff className="h-4 w-4 text-emerald-400" />
            <span>5. On-Device Privacy</span>
            <InfoTip
              title="On-Device Privacy Guarantee"
              body="All mouse movements, scroll logs, and messy drafts stay inside your browser's local memory. Only anonymous summary numbers ever reach the server—zero personal spying."
              techNote="Edge-Computed Zero-PII Architecture"
              align="right"
              side="top"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowJson((s) => !s)}
            className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-300 hover:text-sky-200"
          >
            {showJson ? 'Hide Data' : 'Inspect Data Sent'}
            {showJson ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div className="rounded-xl bg-[#121A3D] border border-indigo-400/20 px-2.5 py-2">
            <div className="text-[9.5px] font-sans text-indigo-200/80">Kept Private on Device</div>
            <div className="mt-0.5 text-sm font-bold text-sky-300">
              {metrics.rawEventCount.toLocaleString()} <span className="text-[10px] font-normal">events</span>
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-2">
            <div className="text-[9.5px] font-sans text-emerald-200/90">Personal Data Sent</div>
            <div className="mt-0.5 text-sm font-bold text-emerald-300">0 bytes</div>
          </div>
        </div>

        {showJson && (
          <pre className="mt-2.5 overflow-x-auto rounded-xl bg-[#0B1026] border border-emerald-500/30 p-2.5 font-mono text-[10px] leading-relaxed text-emerald-200">
            {JSON.stringify(outboundPayload, null, 2)}
          </pre>
        )}
      </div>
    </aside>
  );
}
