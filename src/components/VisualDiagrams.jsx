import React from 'react';

export function VisualDiagram({ type }) {
  if (type === 'education') {
    return (
      <svg viewBox="0 0 740 245" className="w-full h-auto rounded-lg bg-[#071529] border border-sky-500/25 p-2">
        <defs>
          <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
          </marker>
          <marker id="arrow-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
          </marker>
        </defs>

        <text x="20" y="24" fill="#7DD3FC" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          M4 VISUAL FLOW · CYCLIC DFS CALL-STACK &amp; PRE-RECURSION GUARD
        </text>

        {/* Step 1 */}
        <rect x="20" y="48" width="150" height="62" rx="10" fill="#0F2644" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="95" y="73" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">1. Enter dfs(node)</text>
        <text x="95" y="93" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">Check: node in visited?</text>

        {/* Branch YES -> Unwind */}
        <line x1="95" y1="110" x2="95" y2="162" stroke="#F43F5E" strokeWidth="1.8" markerEnd="url(#arrow-rose)" />
        <text x="104" y="140" fill="#FDA4AF" fontSize="10" fontWeight="700">YES (Back-Edge)</text>
        <rect x="20" y="168" width="150" height="54" rx="10" fill="#2A1220" stroke="#F43F5E" strokeWidth="1.5" />
        <text x="95" y="191" textAnchor="middle" fill="#FECDD3" fontSize="12" fontWeight="700">Immediate return</text>
        <text x="95" y="209" textAnchor="middle" fill="#FDA4AF" fontSize="10">Cycle blocked! Safe unwind</text>

        {/* Branch NO -> Mark Visited */}
        <line x1="170" y1="79" x2="228" y2="79" stroke="#10B981" strokeWidth="1.8" markerEnd="url(#arrow-emerald)" />
        <text x="180" y="70" fill="#6EE7B7" fontSize="10" fontWeight="700">NO</text>

        <rect x="234" y="48" width="170" height="62" rx="10" fill="#0B2E2A" stroke="#10B981" strokeWidth="1.8" />
        <text x="319" y="73" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="700">2. visited.add(node)</text>
        <text x="319" y="93" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontFamily="JetBrains Mono, monospace">CRITICAL: Mark BEFORE loop</text>

        {/* Step 3 -> Recurse */}
        <line x1="404" y1="79" x2="454" y2="79" stroke="#38BDF8" strokeWidth="1.8" markerEnd="url(#arrow-sky)" />
        <rect x="460" y="48" width="160" height="62" rx="10" fill="#0F2644" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="540" y="73" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">3. Loop Neighbors</text>
        <text x="540" y="93" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">dfs(nbr) pushes stack</text>

        {/* Call Stack Trace Box */}
        <rect x="234" y="142" width="486" height="80" rx="10" fill="#0B1C34" stroke="#334155" strokeWidth="1.2" />
        <text x="252" y="164" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          LIVE TRACE ON CYCLE A ↔ B:
        </text>
        <text x="252" y="185" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">
          Call 1: dfs(A) → visited={'{A}'} → calls dfs(B)
        </text>
        <text x="252" y="206" fill="#6EE7B7" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Call 2: dfs(B) → visited={'{A,B}'} → dfs(A) → GUARD HIT → O(V+E) ✓
        </text>

        {/* Loop back arrow */}
        <path d="M 620 79 L 690 79 L 690 124 L 540 124 L 540 138" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arrow-sky)" />
      </svg>
    );
  }

  if (type === 'healthcare') {
    return (
      <svg viewBox="0 0 740 245" className="w-full h-auto rounded-lg bg-[#071529] border border-emerald-500/25 p-2">
        <defs>
          <marker id="arrow-med" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
          </marker>
          <marker id="arrow-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
        </defs>

        <text x="20" y="24" fill="#6EE7B7" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          M4 CLINICAL DECISION TREE · HOUR-1 SEPSIS BUNDLE (100% PROTOCOL GROUNDED)
        </text>

        {/* Node 1 */}
        <rect x="16" y="48" width="145" height="68" rx="10" fill="#0B2D2A" stroke="#10B981" strokeWidth="1.6" />
        <text x="88" y="72" textAnchor="middle" fill="#ECFDF5" fontSize="11.5" fontWeight="700">1. Stat Lactate</text>
        <text x="88" y="90" textAnchor="middle" fill="#6EE7B7" fontSize="9.5">Time Zero (&lt;15m)</text>
        <text x="88" y="105" textAnchor="middle" fill="#94A3B8" fontSize="9">Repeat if &gt; 2.0 mmol/L</text>

        <line x1="161" y1="82" x2="195" y2="82" stroke="#10B981" strokeWidth="1.8" markerEnd="url(#arrow-med)" />

        {/* Node 2 */}
        <rect x="200" y="48" width="155" height="68" rx="10" fill="#0B2D2A" stroke="#10B981" strokeWidth="1.6" />
        <text x="277" y="72" textAnchor="middle" fill="#ECFDF5" fontSize="11.5" fontWeight="700">2. Blood Cultures</text>
        <text x="277" y="90" textAnchor="middle" fill="#FCD34D" fontSize="9.5" fontWeight="700">STRICTLY BEFORE ABX</text>
        <text x="277" y="105" textAnchor="middle" fill="#94A3B8" fontSize="9">2 sets (aerobic/anaerobic)</text>

        <line x1="355" y1="82" x2="389" y2="82" stroke="#10B981" strokeWidth="1.8" markerEnd="url(#arrow-med)" />

        {/* Node 3 */}
        <rect x="394" y="48" width="155" height="68" rx="10" fill="#0F2644" stroke="#38BDF8" strokeWidth="1.6" />
        <text x="471" y="72" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700">3. IV Antibiotics</text>
        <text x="471" y="90" textAnchor="middle" fill="#7DD3FC" fontSize="9.5">Broad-Spectrum Empiric</text>
        <text x="471" y="105" textAnchor="middle" fill="#94A3B8" fontSize="9">Infuse within 60 min</text>

        <line x1="549" y1="82" x2="583" y2="82" stroke="#F59E0B" strokeWidth="1.8" markerEnd="url(#arrow-warn)" />

        {/* Node 4 */}
        <rect x="588" y="48" width="136" height="68" rx="10" fill="#2C1D0D" stroke="#F59E0B" strokeWidth="1.6" />
        <text x="656" y="70" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="700">4. Fluid Gate</text>
        <text x="656" y="87" textAnchor="middle" fill="#FCD34D" fontSize="9.5">MAP &lt; 65 OR</text>
        <text x="656" y="102" textAnchor="middle" fill="#FCD34D" fontSize="9.5">Lactate ≥ 4.0?</text>

        {/* Bottom Decision Box */}
        <line x1="656" y1="116" x2="656" y2="148" stroke="#F59E0B" strokeWidth="1.8" markerEnd="url(#arrow-warn)" />
        <rect x="16" y="152" width="708" height="72" rx="10" fill="#0B1C34" stroke="#10B981" strokeWidth="1.3" />
        <text x="34" y="176" fill="#FCD34D" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          BED 07 CASE CALCULATION (80 kg · MAP 61 · LACTATE 4.6):
        </text>
        <text x="34" y="197" fill="#E2E8F0" fontSize="11.5">
          YES → Infuse <tspan fill="#6EE7B7" fontWeight="700">30 mL/kg × 80 kg = 2,400 mL</tspan> Isotonic Crystalloid → Start Vasopressors if MAP remains &lt; 65 mmHg.
        </text>
        <text x="34" y="214" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Fidelity Gate: 4/4 Mandatory Clinical Criteria Preserved · Zero Hallucination Verified ✓
        </text>
      </svg>
    );
  }

  if (type === 'government') {
    return (
      <svg viewBox="0 0 740 245" className="w-full h-auto rounded-lg bg-[#071529] border border-amber-500/25 p-2">
        <defs>
          <marker id="arrow-gov" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
          </marker>
        </defs>

        <text x="20" y="24" fill="#FCD34D" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          M4 GOVERNANCE SWIMLANE · UAE SOVEREIGN AI RISK TRIAGE (SOP-DG-2026)
        </text>

        {/* Tier 1 */}
        <rect x="20" y="44" width="215" height="84" rx="10" fill="#0B2E2A" stroke="#10B981" strokeWidth="1.4" />
        <text x="34" y="66" fill="#6EE7B7" fontSize="11.5" fontWeight="700">LOW RISK · Informational</text>
        <text x="34" y="85" fill="#CBD5E1" fontSize="10">FAQ routing, form status lookup</text>
        <text x="34" y="103" fill="#6EE7B7" fontSize="10" fontFamily="JetBrains Mono, monospace">Action: Auto-serve (Conf ≥ 0.85)</text>
        <text x="34" y="118" fill="#94A3B8" fontSize="9.5">Sovereign audit log archived</text>

        {/* Tier 2 */}
        <rect x="255" y="44" width="225" height="84" rx="10" fill="#2B210B" stroke="#F59E0B" strokeWidth="1.4" />
        <text x="269" y="66" fill="#FCD34D" fontSize="11.5" fontWeight="700">MEDIUM RISK · Pre-Screening</text>
        <text x="269" y="85" fill="#CBD5E1" fontSize="10">Document check, permit drafts</text>
        <text x="269" y="103" fill="#FCD34D" fontSize="10" fontFamily="JetBrains Mono, monospace">Gate: Conf &lt; 0.85 → Human Review</text>
        <text x="269" y="118" fill="#94A3B8" fontSize="9.5">No external public AI paste</text>

        {/* Tier 3 */}
        <rect x="500" y="44" width="220" height="84" rx="10" fill="#2C1220" stroke="#F43F5E" strokeWidth="1.6" />
        <text x="514" y="66" fill="#FDA4AF" fontSize="11.5" fontWeight="700">HIGH RISK · Statutory Rights</text>
        <text x="514" y="85" fill="#CBD5E1" fontSize="10">Subsidies, revocations, eligibility</text>
        <text x="514" y="103" fill="#FECDD3" fontSize="10" fontFamily="JetBrains Mono, monospace">Action: MANDATORY HITL SIGN-OFF</text>
        <text x="514" y="118" fill="#FDA4AF" fontSize="9.5">Auto-rejection strictly blocked</text>

        {/* Case Routing */}
        <line x1="610" y1="128" x2="610" y2="152" stroke="#F59E0B" strokeWidth="1.8" markerEnd="url(#arrow-gov)" />
        <rect x="20" y="156" width="700" height="70" rx="10" fill="#0B1C34" stroke="#38BDF8" strokeWidth="1.3" />
        <text x="36" y="179" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ACTIVE CASE #DXB-8841 · HOUSING SUBSIDY (HIGH RISK + CONFIDENCE 0.78):
        </text>
        <text x="36" y="200" fill="#F8FAFC" fontSize="11.5">
          Triggers <tspan fill="#FDA4AF" fontWeight="700">BOTH Safeguard Gates</tspan> → Route inside Sovereign Portal to Human Officer + Log Explainable Reason ✓
        </text>
        <text x="36" y="216" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
          Zero PII External Leakage · Aligned with Jahiz &amp; Dubai AI+ Governance Standards
        </text>
      </svg>
    );
  }

  // Corporate Engineering Sequence Diagram
  return (
    <svg viewBox="0 0 740 245" className="w-full h-auto rounded-lg bg-[#071529] border border-violet-500/25 p-2">
      <defs>
        <marker id="arrow-corp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#A78BFA" />
        </marker>
        <marker id="arrow-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
        </marker>
      </defs>

      <text x="20" y="24" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        M4 ARCHITECTURE SEQUENCE · IDEMPOTENT WEBHOOK &amp; DLQ PIPELINE (ENG-412)
      </text>

      {/* Boxes */}
      <rect x="18" y="48" width="128" height="62" rx="10" fill="#1B1536" stroke="#A78BFA" strokeWidth="1.5" />
      <text x="82" y="73" textAnchor="middle" fill="#F5F3FF" fontSize="11.5" fontWeight="700">1. Webhook</text>
      <text x="82" y="92" textAnchor="middle" fill="#C4B5FD" fontSize="9.5">POST + event_id</text>

      <line x1="146" y1="79" x2="178" y2="79" stroke="#A78BFA" strokeWidth="1.8" markerEnd="url(#arrow-corp)" />

      <rect x="184" y="48" width="160" height="62" rx="10" fill="#0B2D2A" stroke="#10B981" strokeWidth="1.7" />
      <text x="264" y="72" textAnchor="middle" fill="#ECFDF5" fontSize="11.5" fontWeight="700">2. Atomic Claim</text>
      <text x="264" y="90" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontFamily="JetBrains Mono, monospace">SETNX / ON CONFLICT</text>
      <text x="264" y="103" textAnchor="middle" fill="#94A3B8" fontSize="8.8">Kills race window</text>

      <line x1="344" y1="79" x2="376" y2="79" stroke="#10B981" strokeWidth="1.8" markerEnd="url(#arrow-ok)" />

      <rect x="382" y="48" width="154" height="62" rx="10" fill="#0F2644" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="459" y="72" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="700">3. Queue + 202</text>
      <text x="459" y="90" textAnchor="middle" fill="#7DD3FC" fontSize="9.5">Fast ACK (&lt;100ms)</text>
      <text x="459" y="103" textAnchor="middle" fill="#94A3B8" fontSize="8.8">Async Worker Pool</text>

      <line x1="536" y1="79" x2="568" y2="79" stroke="#A78BFA" strokeWidth="1.8" markerEnd="url(#arrow-corp)" />

      <rect x="574" y="48" width="148" height="62" rx="10" fill="#2C1220" stroke="#F43F5E" strokeWidth="1.5" />
      <text x="648" y="72" textAnchor="middle" fill="#FECDD3" fontSize="11.5" fontWeight="700">4. Retry → DLQ</text>
      <text x="648" y="90" textAnchor="middle" fill="#FDA4AF" fontSize="9.5">Exp Backoff + Jitter</text>
      <text x="648" y="103" textAnchor="middle" fill="#94A3B8" fontSize="8.8">Max 5 → payments.dlq</text>

      {/* Bottom Summary */}
      <rect x="18" y="142" width="704" height="82" rx="10" fill="#0B1C34" stroke="#334155" strokeWidth="1.2" />
      <text x="36" y="166" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">
        WHY THIS FIXES ENG-412 WITHOUT MOVING FRIDAY&apos;S SPRINT SLA:
      </text>
      <text x="36" y="188" fill="#E2E8F0" fontSize="11">
        • Duplicate Retries → Rejected atomically in O(1) at Step 2 (zero double-credits).
      </text>
      <text x="36" y="208" fill="#6EE7B7" fontSize="11">
        • Downstream Latency → Absorbed by Step 3 queue + Step 4 jittered retries &amp; DLQ replay ✓
      </text>
    </svg>
  );
}
