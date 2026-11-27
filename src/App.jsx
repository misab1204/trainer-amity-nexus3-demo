import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  Eye,
  EyeOff,
  Zap,
  BarChart3,
  RotateCcw,
  Settings,
  GraduationCap,
  HeartPulse,
  Landmark,
  Briefcase,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { SCENARIOS, MODALITY_WEIGHTS, FRICTION_VECTORS } from './data/scenarios';
import { classifyBlockerSmart, classifyBlockerOffline } from './utils/classifier';
import { useEdgeTelemetry } from './hooks/useEdgeTelemetry';
import { EdgeCanvasOverlay } from './components/EdgeCanvasOverlay';
import { HostWorkspace } from './components/HostWorkspace';
import { AmbientHud } from './components/AmbientHud';
import { DiagnosticModal } from './components/DiagnosticModal';
import { CohortDashboardModal } from './components/CohortDashboardModal';

const SECTOR_TABS = [
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse },
  { id: 'government', label: 'Government', icon: Landmark },
  { id: 'corporate', label: 'Corporate', icon: Briefcase },
];

export default function App() {
  const [sectorId, setSectorId] = useState('education');
  const [showSensorOverlay, setShowSensorOverlay] = useState(true);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [strikeCount, setStrikeCount] = useState(0);
  const [activeAdaptation, setActiveAdaptation] = useState(null);
  const [adaptedCompleted, setAdaptedCompleted] = useState(false);
  const [modalityDeficit, setModalityDeficit] = useState(0);
  const [paidDebt, setPaidDebt] = useState(0);
  const [tokenMastered, setTokenMastered] = useState(false);
  const [modalMode, setModalMode] = useState(null); // null | 'diagnostic' | 'paydown'
  const [cohortOpen, setCohortOpen] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState({}); // { [sectorId]: [] }
  const [toast, setToast] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState('');

  const workspaceRef = useRef(null);
  const scenario = SCENARIOS[sectorId];
  const token = scenario.activeToken;
  const hardFloorLocked = strikeCount >= 3;

  const pushToast = useCallback((message, tone = 'sky') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  const triggerIntervention = useCallback(
    (classification) => {
      if (strikeCount >= 3) {
        setModalMode('diagnostic');
        return;
      }

      const nextStrikes = strikeCount + 1;
      setStrikeCount(nextStrikes);

      if (nextStrikes >= 3) {
        // Engage 3-Strike Hard Floor Safeguard!
        const newAlert = {
          id: `live-${Date.now()}`,
          anonUser: 'Live Session User (Anon #77)',
          token: token.id,
          reason: `3 consecutive stalls (${classification.meta.shortLabel}) → Downward shifts locked`,
          status: 'Live Hard Floor Alert',
          isLiveSession: true,
        };
        setLiveAlerts((prev) => ({
          ...prev,
          [sectorId]: [newAlert, ...(prev[sectorId] || [])],
        }));
        setModalMode('diagnostic');
        pushToast('Safety Net triggered after 3 stalls! Shortcuts locked → Quick check-up opened.', 'rose');
        return;
      }

      const modality = MODALITY_WEIGHTS[classification.meta.modalityKey];
      const addedDeficit = Number((token.complexityCeu * (1 - modality.weight)).toFixed(2));

      setActiveAdaptation(classification);
      setAdaptedCompleted(false);
      setModalityDeficit((prev) => Number((prev + addedDeficit).toFixed(2)));
      pushToast(
        `${classification.meta.shortLabel} spotted (${Math.round(classification.confidence * 100)}%) → trAIner switched to ${modality.label} (+${addedDeficit.toFixed(2)} pts debt)`,
        'sky'
      );
    },
    [strikeCount, token.id, token.complexityCeu, sectorId, pushToast]
  );

  const handleAutoThreshold = useCallback(
    (snap) => {
      if (strikeCount >= 3 || tokenMastered) return;
      const inferred = classifyBlockerOffline('', snap);
      triggerIntervention(inferred);
    },
    [strikeCount, tokenMastered, triggerIntervention]
  );

  const { metrics, pointerBufRef, resetTelemetry, simulateStruggle, allowAutoTriggerAgain } = useEdgeTelemetry({
    workspaceRef,
    tauBaseDemoSec: token.tauBaseDemoSec,
    densityScore: token.densityScore,
    failedAttempts,
    paused: Boolean(modalMode) || cohortOpen || tokenMastered,
    onAutoThreshold: handleAutoThreshold,
  });

  // Unified Real-Time Cognitive Debt Equation:
  // D_cog(t) = sum[ C_i * (1 - w_m) ] + lambda * min(1, max(0, (tau_dwell - tau_base)/tau_base)) - P_paid
  const dwellOverrun = Math.max(0, (metrics.activeDwellSec - token.tauBaseDemoSec) / token.tauBaseDemoSec);
  const dwellDebt = Number(Math.min(1.0, 0.25 * dwellOverrun).toFixed(2));
  const cognitiveDebt = Number(Math.max(0, modalityDeficit + dwellDebt - paidDebt).toFixed(2));

  // Rolling Dynamic Velocity V(t)
  const velocity = useMemo(() => {
    if (tokenMastered) return 1.42;
    if (adaptedCompleted) return 1.34;
    if (metrics.frictionScore >= 0.7) return 0.68;
    if (metrics.frictionScore >= 0.4) return 0.84;
    return 1.08;
  }, [tokenMastered, adaptedCompleted, metrics.frictionScore]);

  const resetSectorState = useCallback(
    (nextSector = sectorId) => {
      setFailedAttempts(0);
      setStrikeCount(0);
      setActiveAdaptation(null);
      setAdaptedCompleted(false);
      setModalityDeficit(0);
      setPaidDebt(0);
      setTokenMastered(false);
      setModalMode(null);
      setToast(null);
      resetTelemetry();
      setSectorId(nextSector);
    },
    [sectorId, resetTelemetry]
  );

  const handleClassifyBlocker = async (text) => {
    const result = await classifyBlockerSmart(text, geminiApiKey, {
      failedAttempts,
      hoverTension: metrics.hoverTension,
      scrollFlips: metrics.scrollFlips,
    });
    triggerIntervention(result);
  };

  const handleQuickVector = (vecKey) => {
    const meta = FRICTION_VECTORS[vecKey];
    triggerIntervention({
      vector: vecKey,
      meta,
      confidence: vecKey === 'CONCEPTUAL' ? 0.94 : vecKey === 'OPERATIONAL' ? 0.91 : 0.93,
      source: '3-Vector NLP Classifier (Local)',
      rationale: meta.description,
    });
  };

  const handleDiagnosticPass = () => {
    setStrikeCount(0);
    setModalMode(null);
    allowAutoTriggerAgain();
    pushToast('Check-up passed! Root gap cleared — adaptive help is unlocked again.', 'emerald');
  };

  const handlePaydownPass = () => {
    const totalAccrued = modalityDeficit + dwellDebt;
    setPaidDebt(Number(totalAccrued.toFixed(2)));
    setModalMode(null);
    setTokenMastered(true);
    setStrikeCount(0);
    pushToast('Debt cleared to 0.00 pts! 100% mastery verified.', 'emerald');
  };

  const handleMasterySuccess = () => {
    const totalAccrued = modalityDeficit + dwellDebt;
    setPaidDebt(Number(totalAccrued.toFixed(2)));
    setTokenMastered(true);
    setStrikeCount(0);
    pushToast('Step mastered on time! Learning Debt cleared to 0.00 pts.', 'emerald');
  };

  const outboundPayload = useMemo(
    () => ({
      cohort_hash: scenario.cohortHash,
      sector_policy: scenario.configSummary.policy,
      token_id: token.id,
      friction_scalar: metrics.frictionScore,
      friction_vector: activeAdaptation?.vector || 'NONE',
      cognitive_debt_ceu: cognitiveDebt,
      velocity_ratio: velocity,
      strike_count: strikeCount,
      hard_floor_locked: hardFloorLocked,
      raw_telemetry_included: false,
    }),
    [scenario, token.id, metrics.frictionScore, activeAdaptation, cognitiveDebt, velocity, strikeCount, hardFloorLocked]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* STICKY TOP PRESENTATION & CONTROL BAR */}
      <header className="sticky top-0 z-30 border-b border-sky-400/20 bg-[#061121]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {/* Brand + SDG 9 */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white">
                tr<span className="text-sky-400">AI</span>ner
              </span>
              <span className="hidden xl:inline-block h-4 w-px bg-slate-700" />
              <span className="hidden xl:inline-block text-xs font-medium text-slate-300">
                Cross-Sector Adaptive Intelligence Framework
              </span>
            </div>
            <span className="rounded-md bg-[#F97316]/20 border border-[#F97316]/50 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FDBA74]">
              SDG 9 · NEXUS 3.0
            </span>
          </div>

          {/* 1-Click Cross-Sector Switcher */}
          <nav className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#0A192F] p-1">
            {SECTOR_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = sectorId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => resetSectorState(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-sky-400 text-navy-950 shadow'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Presenter Stage Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSensorOverlay((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                showSensorOverlay
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700 bg-navy-900 text-slate-400 hover:text-white'
              }`}
              title="Show or hide live cursor tracking overlay"
            >
              {showSensorOverlay ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Cursor Sensor</span>
            </button>

            <button
              type="button"
              disabled={metrics.isSimulating || hardFloorLocked}
              onClick={simulateStruggle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40 transition"
              title="Simulate a learner getting stuck on stage"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{metrics.isSimulating ? 'Simulating...' : 'Simulate Struggle'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCohortOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 transition"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Instructor View</span>
            </button>

            <button
              type="button"
              onClick={() => resetSectorState(sectorId)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-navy-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white transition"
              title="Reset current demo state"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              className={`rounded-lg border p-1.5 transition ${
                geminiApiKey
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-navy-900 text-slate-400 hover:text-white'
              }`}
              title="Optional Live Gemini API Key Settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Optional Live API Key Drawer */}
        {settingsOpen && (
          <div className="border-t border-slate-800 bg-[#081529] px-4 py-2.5">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Sparkles className="h-4 w-4 text-sky-400" />
                <span>
                  <strong>AI Mode:</strong>{' '}
                  {geminiApiKey ? 'Live Gemini API (with instant offline fallback)' : 'Deterministic Offline-Safe Engine (Stage Default)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="Optional Gemini API Key (blank = 100% offline-safe)"
                  className="w-72 rounded-lg border border-slate-700 bg-[#050E1D] px-2.5 py-1 font-mono text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button type="button" onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Live Toast Notification Strip */}
      {toast && (
        <div className="mx-auto mt-3 w-full max-w-[1600px] px-4">
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-xs font-medium ${
              toast.tone === 'emerald'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                : toast.tone === 'rose'
                ? 'border-rose-400/45 bg-rose-500/15 text-rose-100'
                : 'border-sky-400/40 bg-sky-500/15 text-sky-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* MAIN SPLIT-SCREEN STAGE LAYOUT */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 lg:grid-cols-12 gap-5 px-4 pt-4">
        {/* LEFT (~66% / 8 cols): SIMULATED HOST PLATFORM + LIVE EDGE CURSOR CANVAS */}
        <section ref={workspaceRef} className="relative lg:col-span-8 rounded-2xl">
          <EdgeCanvasOverlay
            workspaceRef={workspaceRef}
            pointerBufRef={pointerBufRef}
            metrics={metrics}
            enabled={showSensorOverlay}
          />
          <HostWorkspace
            scenario={scenario}
            activeAdaptation={activeAdaptation}
            showSensorOverlay={showSensorOverlay}
            tokenMastered={tokenMastered}
            cognitiveDebt={cognitiveDebt}
            onWrongAttempt={() => {
              setFailedAttempts((c) => c + 1);
              pushToast('Wrong try logged → Struggle Radar noticed the error.', 'rose');
            }}
            onMasterySuccess={handleMasterySuccess}
            onCompleteAdaptedStep={() => {
              setAdaptedCompleted(true);
              pushToast('Helper step done! Pace is rising — ready to clear your Learning Debt.', 'emerald');
            }}
            adaptedCompleted={adaptedCompleted}
            onOpenPaydown={() => setModalMode('paydown')}
          />
        </section>

        {/* RIGHT (~34% / 4 cols): trAIner AMBIENT MIDDLEWARE HUD */}
        <section className="lg:col-span-4 lg:sticky lg:top-[68px] lg:self-start lg:max-h-[calc(100vh-80px)] lg:overflow-y-auto lg:pr-1 pb-6">
          <AmbientHud
            scenario={scenario}
            metrics={metrics}
            cognitiveDebt={cognitiveDebt}
            modalityDeficit={modalityDeficit}
            dwellDebt={dwellDebt}
            paidDebt={paidDebt}
            velocity={velocity}
            strikeCount={strikeCount}
            hardFloorLocked={hardFloorLocked}
            failedAttempts={failedAttempts}
            activeAdaptation={activeAdaptation}
            onClassifyBlocker={handleClassifyBlocker}
            onQuickVector={handleQuickVector}
            onOpenDiagnostic={() => setModalMode('diagnostic')}
            onOpenPaydown={() => setModalMode('paydown')}
            outboundPayload={outboundPayload}
          />
        </section>
      </main>

      {/* MODALS */}
      <DiagnosticModal
        scenario={scenario}
        mode={modalMode}
        cognitiveDebt={cognitiveDebt}
        onClose={() => setModalMode(null)}
        onDiagnosticPass={handleDiagnosticPass}
        onPaydownPass={handlePaydownPass}
      />

      <CohortDashboardModal
        open={cohortOpen}
        scenario={scenario}
        liveAlerts={liveAlerts[sectorId] || []}
        onClose={() => setCohortOpen(false)}
      />
    </div>
  );
}
