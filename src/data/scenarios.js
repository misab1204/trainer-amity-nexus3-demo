export const MODALITY_WEIGHTS = {
  M1_ACTIVE: { code: 'M1', label: 'Active Mastery', weight: 1.0 },
  M2_MICRO_STEPS: { code: 'M2', label: 'Guided Micro-Steps', weight: 0.7 },
  M3_WORKED: { code: 'M3', label: 'Worked Example', weight: 0.55 },
  M4_VISUAL: { code: 'M4', label: 'Visual Flow Diagram', weight: 0.4 },
  M5_PASSIVE: { code: 'M5', label: 'Passive Micro-Brief', weight: 0.25 },
};

export const FRICTION_VECTORS = {
  CONCEPTUAL: {
    id: 'CONCEPTUAL',
    shortLabel: 'Confusion',
    fullLabel: 'Conceptual Friction',
    modalityKey: 'M4_VISUAL',
    color: 'sky',
    description: 'Prerequisite misunderstanding or conceptual bottleneck detected.',
  },
  OPERATIONAL: {
    id: 'OPERATIONAL',
    shortLabel: 'Lack of Time',
    fullLabel: 'Operational Friction',
    modalityKey: 'M2_MICRO_STEPS',
    color: 'amber',
    description: 'Schedule pressure or task-scope overload detected.',
  },
  EMOTIONAL: {
    id: 'EMOTIONAL',
    shortLabel: 'Burnout',
    fullLabel: 'Emotional Friction',
    modalityKey: 'M5_PASSIVE',
    color: 'violet',
    description: 'Cognitive fatigue or overwhelm detected — protecting momentum.',
  },
};

export const SCENARIOS = {
  education: {
    id: 'education',
    name: 'Education',
    shortName: 'Education',
    hostPlatform: 'Moodle LMS · CS-204 Algorithms Lab',
    hostBadge: 'LTI 1.3 Overlay',
    hostAccent: 'from-sky-500/20 to-indigo-500/10',
    guardrailLabel: 'Mastery Lock: 100% Rubric Enforced',
    supervisorRole: 'Course Professor',
    cohortHash: 'cohort_siu_cs204_secA',
    configSummary: {
      connector: 'LTI 1.3 + IDE Edge Hook',
      policy: 'FIXED_EXAM_MASTERY',
      privacy: 'EDGE_LOCAL_ZERO_PII',
      maxStrikes: 3,
    },
    tokens: [
      { id: 'EDU-DFS-01', title: 'Adjacency Lists & Graph Representation', status: 'mastered', ceu: 1.5 },
      { id: 'EDU-DFS-02', title: 'Recursive DFS & Cycle Prevention', status: 'active', ceu: 2.0 },
      { id: 'EDU-DFS-03', title: 'Topological Ordering & DAG Verification', status: 'upcoming', ceu: 2.2 },
    ],
    activeToken: {
      id: 'EDU-DFS-02',
      title: 'Recursive Depth-First Search (DFS) & Cycle Prevention in Cyclic Graphs',
      subtitle: 'Module 4 · Lab Assignment 2 · Time Complexity O(V + E)',
      bloomLevel: 4,
      complexityCeu: 2.0,
      densityScore: 1.3,
      tauBaseDemoSec: 25,
      requiredConcepts: [
        'Base-case termination check',
        'Visited-set insertion prior to recursion',
        'O(V + E) cycle safety invariant',
        'Call-stack unwinding order',
      ],
      denseBlocks: [
        {
          id: 'edu-theory',
          heading: 'Invariant Specification: Guarding Against Cyclic Infinite Recursion',
          body: 'In undirected or cyclic directed graphs G = (V, E), invoking recursive traversal without mutating membership state prior to descending into incident adjacency sets induces an unbounded call-stack cycle whenever a back-edge (u, v) points to an ancestor currently active on the recursion stack. To maintain strict O(V + E) asymptotic bounds and prevent RecursionError stack overflow, node membership in the visited set V_seen must be evaluated as a guard predicate and committed atomically before iterating over adjacent vertices N(u).',
        },
        {
          id: 'edu-code',
          heading: 'Faulty Lab Implementation (Triggers RecursionError on Cycle A <-> B)',
          isCode: true,
          body: `def dfs_traverse(graph, node, visited=None, order=None):
    if visited is None: visited = set()
    if order is None: order = []
    # BUG: Missing pre-recursion guard & visited insertion!
    order.append(node)
    for neighbor in graph.get(node, []):
        dfs_traverse(graph, neighbor, visited, order)
    visited.add(node)  # Too late — stack overflows before unwinding!
    return order`,
        },
      ],
      activeTask: {
        prompt: 'Active Mastery Lab Check (M1 · w = 1.0): Which fix guarantees O(V + E) cycle safety without breaking traversal order?',
        options: [
          {
            id: 'a',
            text: 'Add `if node in visited: return` at entry, and move `visited.add(node)` BEFORE the neighbor loop.',
            correct: true,
            feedback: 'Exact match! Marking the node visited before recursing cuts off back-edges immediately and keeps complexity O(V + E).',
          },
          {
            id: 'b',
            text: 'Keep `visited.add(node)` at the bottom and increase `sys.setrecursionlimit(10000)`.',
            correct: false,
            feedback: 'Incorrect — raising the recursion limit only delays the stack overflow; cyclic edges still loop infinitely.',
          },
          {
            id: 'c',
            text: 'Use `visited.remove(node)` before the loop so each vertex can be explored from all neighbors.',
            correct: false,
            feedback: 'Incorrect — removing nodes from `visited` breaks cycle detection in standard DFS traversal.',
          },
          {
            id: 'd',
            text: 'Replace `set()` with a Python `list` at the end of the function after `return order`.',
            correct: false,
            feedback: 'Incorrect — code after `return` is unreachable, and list membership checks degrade lookup to O(V).',
          },
        ],
      },
      adaptations: {
        CONCEPTUAL: {
          title: 'Visual Call-Stack & Cycle Guard Flowchart',
          subtitle: 'Swapped dense proof & code block for a 3-minute visual mental model',
          diagramType: 'education',
          keyTakeaway: 'Think of the `visited` set as dropping a chalk mark the instant you step into a room—never wait until you leave the room to mark it.',
        },
        OPERATIONAL: {
          title: '3 Atomic 5-Minute Micro-Steps (Zero Scope Reduction)',
          subtitle: 'Decomposed the full DFS lab into immediate micro-checkpoints',
          steps: [
            { id: 's1', time: '3 min', title: 'Step 1: Add the Entry Guard', detail: 'Write `if node in visited: return order` on line 4 to stop repeat visits.' },
            { id: 's2', time: '4 min', title: 'Step 2: Commit State Before Recursing', detail: 'Move `visited.add(node)` right above `order.append(node)` before the `for` loop.' },
            { id: 's3', time: '3 min', title: 'Step 3: Dry-Run Cycle A <-> B', detail: 'Trace `A -> B -> A`: on the second call to `A`, `A in visited` is True and unwinds safely.' },
          ],
        },
        EMOTIONAL: {
          title: 'Low-Load Momentum Brief: "The Maze with Chalk Marks"',
          subtitle: '2-minute passive assimilation to keep your study streak alive without burnout',
          analogy: 'Imagine walking through a dark maze with circular hallways. If you wait until you finish the entire hallway to drop chalk at the door, you will walk in circles forever. Drop the chalk (`visited.add(node)`) the very second you cross the doorway—then look down every connecting corridor.',
          bullets: [
            'Check door for chalk → if marked, turn back immediately (`return`).',
            'Drop chalk first → then explore neighbors.',
            'Each room and doorway is crossed at most once → guaranteed O(V + E).',
          ],
        },
      },
      paydownCheck: {
        prompt: 'High-Velocity Mastery Paydown Verification: On a 3-node cycle A → B → C → A starting at A, how many times is `visited.add()` executed when properly guarded?',
        options: [
          { id: 'p1', text: 'Exactly 3 times (once per unique vertex: A, B, C).', correct: true },
          { id: 'p2', text: '4 times (including the back-edge return to A).', correct: false },
          { id: 'p3', text: 'Infinite times until the call stack hits limit.', correct: false },
        ],
      },
      diagnostic: {
        title: 'Hard Floor Diagnostic Review — Pinpointing Root Gap',
        subtitle: 'Downward shifts paused after 3 consecutive stalls. Answer 3 quick checks to isolate syntax vs. logic gaps.',
        questions: [
          {
            q: '1. [Root Check — Base Case] What stops a recursive function from running forever?',
            options: ['A base-case guard that returns without recursing', 'A larger CPU cache', 'Renaming the function'],
            correctIndex: 0,
          },
          {
            q: '2. [Root Check — Timing] When must `visited.add(node)` execute in cyclic DFS?',
            options: ['After all recursive calls finish', 'Immediately upon entering the node, before looping neighbors', 'Only on leaf nodes'],
            correctIndex: 1,
          },
          {
            q: '3. [Root Check — Complexity] Why use a Python `set` instead of a `list` for `visited`?',
            options: ['Sets preserve sorted alphabetical order', 'O(1) average membership lookup keeps DFS at O(V + E)', 'Lists cannot store strings'],
            correctIndex: 1,
          },
        ],
      },
    },
    cohortData: {
      cohortName: 'CS-204 Algorithms · Fall Cohort (N = 64 Students)',
      completionRate: '92%',
      staticBaseline: '39%',
      avgRecoveryMin: '3.8 min',
      tokens: [
        { id: 'EDU-DFS-01', label: 'Token 1: Graph Rep', conceptual: 14, operational: 9, emotional: 6 },
        { id: 'EDU-DFS-02', label: 'Token 2: Cyclic DFS', conceptual: 46, operational: 19, emotional: 12 },
        { id: 'EDU-DFS-03', label: 'Token 3: Topo Sort', conceptual: 28, operational: 15, emotional: 9 },
        { id: 'EDU-DFS-04', label: 'Token 4: Shortest Path', conceptual: 22, operational: 11, emotional: 8 },
      ],
      initialAlerts: [
        { id: 'al-1', anonUser: 'Anon Student #19', token: 'EDU-DFS-02', reason: '3 consecutive conceptual stalls (recursion unwinding)', status: 'Diagnostic Completed' },
        { id: 'al-2', anonUser: 'Anon Student #42', token: 'EDU-DFS-02', reason: 'Repeated syntax/guard test failures', status: 'In Review' },
      ],
    },
  },

  healthcare: {
    id: 'healthcare',
    name: 'Healthcare',
    shortName: 'Healthcare',
    hostPlatform: 'MedLearn EHR Sandbox · Clinical Residency',
    hostBadge: 'Zero-PHI Edge Overlay',
    hostAccent: 'from-emerald-500/20 to-teal-500/10',
    guardrailLabel: 'Clinical Safety Lock: 100% Protocol Accuracy',
    supervisorRole: 'Clinical Preceptor',
    cohortHash: 'cohort_med_res_icu_2026',
    configSummary: {
      connector: 'EHR Training SDK + LTI',
      policy: 'STRICT_CLINICAL_SAFETY',
      privacy: 'HIPAA_ZERO_PHI_EDGE',
      maxStrikes: 3,
    },
    tokens: [
      { id: 'MED-SEP-01', title: 'Early Sepsis & qSOFA Screening', status: 'mastered', ceu: 1.8 },
      { id: 'MED-SEP-02', title: 'Hour-1 Sepsis Bundle & Fluid Resuscitation', status: 'active', ceu: 2.4 },
      { id: 'MED-SEP-03', title: 'Vasopressor Escalation & Reassessment', status: 'upcoming', ceu: 2.5 },
    ],
    activeToken: {
      id: 'MED-SEP-02',
      title: 'Hour-1 Sepsis Bundle Escalation & Crystalloid Fluid Resuscitation',
      subtitle: 'ICU Clinical Onboarding · Protocol Version 2026.2 · Mandatory Sign-Off',
      bloomLevel: 5,
      complexityCeu: 2.4,
      densityScore: 1.4,
      tauBaseDemoSec: 25,
      requiredConcepts: [
        'Lactate measurement within 1 hour',
        'Blood cultures prior to antibiotics',
        'Broad-spectrum IV antibiotics',
        '30 mL/kg crystalloid bolus criteria',
      ],
      denseBlocks: [
        {
          id: 'med-sop',
          heading: 'Clinical Protocol Mandate: Surviving Sepsis Hour-1 Bundle Execution',
          body: 'Upon recognition of suspected sepsis or septic shock (Time Zero), clinical teams must initiate five time-critical interventions within 60 minutes: (1) Measure serum lactate level—and schedule repeat measurement within 2–4 hours if initial lactate exceeds 2.0 mmol/L; (2) Obtain at least two sets of aerobic/anaerobic blood cultures strictly PRIOR to administration of antimicrobial therapy, provided collection causes no substantial delay (>45 min); (3) Administer empiric broad-spectrum intravenous antibiotics; (4) Initiate rapid administration of 30 mL/kg isotonic crystalloid for hypotension (MAP < 65 mmHg) or lactate >= 4.0 mmol/L; (5) Apply vasopressors if hypotensive during or after fluid resuscitation to maintain MAP >= 65 mmHg.',
        },
        {
          id: 'med-case',
          heading: 'Active EHR Patient Case · Bed 07 (Time Zero: 14:00)',
          isCode: false,
          body: 'Patient: 68yo Male, 80 kg, febrile (39.1°C), HR 118 bpm, BP 82/50 mmHg (MAP 61 mmHg), RR 24/min, initial stat Lactate 4.6 mmol/L, suspected urosepsis. No known drug allergies. EHR order set requires exact sequence and fluid dosage calculation before sign-off.',
        },
      ],
      activeTask: {
        prompt: 'Active Clinical Order-Entry Check (M1 · w = 1.0): Select the protocol-compliant Hour-1 EHR order sequence for Bed 07 (80 kg, MAP 61, Lactate 4.6):',
        options: [
          {
            id: 'a',
            text: 'Draw blood cultures FIRST → start broad-spectrum IV antibiotics → infuse 2,400 mL (30 mL/kg) crystalloid → schedule repeat lactate.',
            correct: true,
            feedback: 'Protocol verified! Cultures precede antibiotics, 30 mL/kg × 80 kg = 2,400 mL crystalloid addresses both MAP < 65 and Lactate >= 4, and repeat lactate tracks clearance.',
          },
          {
            id: 'b',
            text: 'Administer broad-spectrum IV antibiotics immediately, then draw blood cultures 2 hours later after 500 mL saline.',
            correct: false,
            feedback: 'Clinical safety flag — drawing cultures after IV antibiotics risks false-negative pathogen identification, and 500 mL under-doses the 30 mL/kg resuscitation target.',
          },
          {
            id: 'c',
            text: 'Wait for repeat lactate in 4 hours before ordering IV antibiotics or fluid resuscitation.',
            correct: false,
            feedback: 'Clinical safety flag — delaying antibiotics beyond Hour-1 significantly elevates septic shock mortality.',
          },
          {
            id: 'd',
            text: 'Order oral antibiotics and 10 mL/kg crystalloid bolus with routine vitals every 4 hours.',
            correct: false,
            feedback: 'Clinical safety flag — septic shock mandates IV broad-spectrum antimicrobials and 30 mL/kg isotonic crystalloid.',
          },
        ],
      },
      adaptations: {
        CONCEPTUAL: {
          title: 'Interactive Hour-1 Sepsis Clinical Decision Tree',
          subtitle: 'Converted dense SOP text into a source-verified visual triage flow (100% fidelity checked)',
          diagramType: 'healthcare',
          keyTakeaway: 'Sequence discipline saves lives: Lactate + Blood Cultures FIRST → IV Antibiotics IMMEDIATELY → 30 mL/kg Crystalloid if MAP < 65 or Lactate ≥ 4.',
        },
        OPERATIONAL: {
          title: '3 Bedside Action Cards (Immediate Shift-Ready Sequence)',
          subtitle: 'Chunked protocol execution into 3 verifiable bedside checkpoints',
          steps: [
            { id: 's1', time: 'Min 0–15', title: 'Card 1: Stat Diagnostics (L + C)', detail: 'Draw stat serum Lactate + 2 sets of Blood Cultures BEFORE antimicrobials.' },
            { id: 's2', time: 'Min 15–30', title: 'Card 2: Source Control (A)', detail: 'Infuse empiric broad-spectrum IV antibiotics immediately post-culture draw.' },
            { id: 's3', time: 'Min 30–60', title: 'Card 3: Hemodynamic Rescue (F)', detail: 'Calculate weight × 30 mL/kg (80 kg = 2,400 mL crystalloid); escalate vasopressors if MAP stays < 65.' },
          ],
        },
        EMOTIONAL: {
          title: 'High-Clarity Mnemonic Anchor: "L-C-A-F in 60"',
          subtitle: 'Low-load visual anchor designed for high-fatigue clinical shifts',
          analogy: 'During a high-pressure shift, anchor the entire Hour-1 Sepsis Bundle to four letters in strict order: L-C-A-F (Lactate → Cultures → Antibiotics → Fluids at 30 mL/kg). Never flip C and A.',
          bullets: [
            'L — Lactate now (repeat if > 2.0 mmol/L).',
            'C — Cultures BEFORE antibiotics (avoid sterilizing the draw).',
            'A — Antibiotics (broad-spectrum IV within 60 min).',
            'F — Fluids: 30 mL/kg crystalloid if MAP < 65 or Lactate ≥ 4.',
          ],
        },
      },
      paydownCheck: {
        prompt: 'High-Velocity Clinical Paydown Check: A 70 kg septic patient presents with Lactate 4.2 mmol/L and BP 88/52 (MAP 64). What is the target crystalloid bolus volume?',
        options: [
          { id: 'p1', text: '2,100 mL isotonic crystalloid (30 mL/kg × 70 kg).', correct: true },
          { id: 'p2', text: '700 mL isotonic crystalloid (10 mL/kg × 70 kg).', correct: false },
          { id: 'p3', text: 'No fluids indicated until repeat lactate returns.', correct: false },
        ],
      },
      diagnostic: {
        title: 'Clinical Hard Floor Diagnostic — Safety Verification',
        subtitle: '3 consecutive stalls triggered mandatory clinical safety review & anonymized preceptor notification.',
        questions: [
          {
            q: '1. [Sequence Check] Which step MUST precede broad-spectrum IV antibiotics if no major delay occurs?',
            options: ['Obtaining blood cultures', 'Repeat 4-hour lactate', 'Discharge summary'],
            correctIndex: 0,
          },
          {
            q: '2. [Threshold Check] Which lactate value independently triggers the 30 mL/kg crystalloid bolus?',
            options: ['>= 1.0 mmol/L', '>= 4.0 mmol/L', '>= 0.5 mmol/L'],
            correctIndex: 1,
          },
          {
            q: '3. [Target Check] What is the minimum Mean Arterial Pressure (MAP) resuscitation target?',
            options: ['MAP >= 45 mmHg', 'MAP >= 65 mmHg', 'MAP >= 110 mmHg'],
            correctIndex: 1,
          },
        ],
      },
    },
    cohortData: {
      cohortName: 'ICU & Emergency Residency Onboarding (N = 48 Clinicians)',
      completionRate: '96%',
      staticBaseline: '54%',
      avgRecoveryMin: '3.1 min',
      tokens: [
        { id: 'MED-SEP-01', label: 'Token 1: qSOFA', conceptual: 12, operational: 16, emotional: 14 },
        { id: 'MED-SEP-02', label: 'Token 2: Hour-1 Bundle', conceptual: 41, operational: 24, emotional: 18 },
        { id: 'MED-SEP-03', label: 'Token 3: Vasopressors', conceptual: 33, operational: 15, emotional: 11 },
        { id: 'MED-SEP-04', label: 'Token 4: EHR Sign-Off', conceptual: 19, operational: 21, emotional: 9 },
      ],
      initialAlerts: [
        { id: 'al-m1', anonUser: 'Anon Resident #08', token: 'MED-SEP-02', reason: '3 consecutive dosing/order sequence stalls', status: 'Preceptor Notified' },
      ],
    },
  },

  government: {
    id: 'government',
    name: 'Government',
    shortName: 'Government',
    hostPlatform: 'UAE Gov Digital Academy · Jahiz / AI+ Workforce',
    hostBadge: 'Sovereign Cloud · Edge AI',
    hostAccent: 'from-amber-500/20 to-sky-500/10',
    guardrailLabel: 'Compliance Lock: Sovereign Policy Enforced',
    supervisorRole: 'Department Training Lead',
    cohortHash: 'cohort_uae_aiplus_dept04',
    configSummary: {
      connector: 'Gov Portal Overlay + REST',
      policy: 'SOVEREIGN_COMPLIANCE_100',
      privacy: 'UAE_RESIDENCY_EDGE_ONLY',
      maxStrikes: 3,
    },
    tokens: [
      { id: 'GOV-AI-01', title: 'Public Sector AI Ethics Foundations', status: 'mastered', ceu: 1.6 },
      { id: 'GOV-AI-02', title: 'AI Risk Tiering & Human-in-the-Loop Escalation', status: 'active', ceu: 2.1 },
      { id: 'GOV-AI-03', title: 'Audit Trails & Citizen Appeals Workflow', status: 'upcoming', ceu: 2.0 },
    ],
    activeToken: {
      id: 'GOV-AI-02',
      title: 'AI Risk Classification & Human-in-the-Loop Escalation for Citizen Services',
      subtitle: 'AI+ Workforce Transformation Track · SOP-DG-2026 · Public Administration',
      bloomLevel: 4,
      complexityCeu: 2.1,
      densityScore: 1.25,
      tauBaseDemoSec: 25,
      requiredConcepts: [
        '3-tier service risk classification',
        'Sovereign data boundary (no external public LLM uploads)',
        'Confidence < 0.85 triggers human officer review',
        'Statutory benefit denials require mandatory human sign-off',
      ],
      denseBlocks: [
        {
          id: 'gov-sop',
          heading: 'Regulatory Directive SOP-DG-2026: Automated Citizen Decision Safeguards',
          body: 'Government digital service officers operating AI-assisted triage portals must classify every case into Low Risk (informational routing), Medium Risk (permit pre-screening), or High Risk (statutory subsidies, licensing revocation, or legal eligibility). Under Sovereign Data Governance mandates, citizen PII and case attachments shall never be pasted into unapproved external public AI endpoints. Automated recommendations with model confidence below 0.85—or any High-Risk adverse determination affecting citizen rights or benefits—cannot auto-close and must be routed to a Human-in-the-Loop (HITL) officer with an explainable decision audit log.',
        },
        {
          id: 'gov-case',
          heading: 'Live Simulation Case #DXB-8841 · Housing Support Application',
          isCode: false,
          body: 'An AI pre-screening assistant flags Housing Subsidy Application #DXB-8841 as "Ineligible" with 0.78 confidence due to an ambiguous utility-record mismatch. The officer has 12 pending cases before end-of-day SLA.',
        },
      ],
      activeTask: {
        prompt: 'Active Compliance Decision (M1 · w = 1.0): What is the ONLY compliant action for Case #DXB-8841 (High-Risk benefit, AI confidence 0.78)?',
        options: [
          {
            id: 'a',
            text: 'Block auto-rejection, escalate to Human-in-the-Loop officer verification inside the sovereign portal, and log the explainable review rationale.',
            correct: true,
            feedback: 'Compliant! Both High-Risk statutory impact AND confidence < 0.85 mandate sovereign HITL review with an audit trail.',
          },
          {
            id: 'b',
            text: 'Auto-approve the AI rejection to meet the end-of-day queue SLA faster.',
            correct: false,
            feedback: 'Policy violation — High-Risk adverse citizen decisions and sub-0.85 confidence outputs can never auto-close.',
          },
          {
            id: 'c',
            text: 'Copy the citizen ID and utility PDF into a public consumer chatbot to double-check the mismatch.',
            correct: false,
            feedback: 'Critical sovereign data breach — citizen PII must remain strictly inside approved sovereign infrastructure.',
          },
          {
            id: 'd',
            text: 'Delete the case record and ask the citizen to reapply next quarter.',
            correct: false,
            feedback: 'Policy violation — deleting audit-tracked citizen submissions breaks public accountability standards.',
          },
        ],
      },
      adaptations: {
        CONCEPTUAL: {
          title: 'Policy-to-Action Visual Swimlane (Low / Medium / High Risk)',
          subtitle: 'Transformed dense regulatory directive into a 3-tier governance swimlane',
          diagramType: 'government',
          keyTakeaway: 'Two golden triggers always require a human officer: (1) High-Risk citizen rights/benefits, OR (2) AI confidence below 0.85.',
        },
        OPERATIONAL: {
          title: '3 Quick Case-Review Compliance Checkpoints',
          subtitle: 'Fast 5-minute operational triage checklist for busy public service queues',
          steps: [
            { id: 's1', time: '1 min', title: 'Check 1: Sovereign Boundary', detail: 'Verify all attachments stay inside the internal portal—zero external copy-paste.' },
            { id: 's2', time: '2 min', title: 'Check 2: Risk & Confidence Gate', detail: 'If High-Risk benefit OR confidence < 0.85 → trigger mandatory HITL queue.' },
            { id: 's3', time: '2 min', title: 'Check 3: Explainable Audit Log', detail: 'Record 1-sentence human justification so citizen appeals remain fully transparent.' },
          ],
        },
        EMOTIONAL: {
          title: '2-Min Executive Summary: Red-Flag Governance Card',
          subtitle: 'Clear low-friction summary to keep daily upskilling momentum steady',
          analogy: 'Treat AI in public service like an autopilot on approach: it handles routine routing smoothly, but whenever visibility drops (confidence < 0.85) or stakes are high (citizen rights/benefits), the human officer always takes the controls.',
          bullets: [
            'Never move citizen PII outside sovereign cloud tools.',
            'Confidence < 0.85 = mandatory human check.',
            'Adverse High-Risk decision = human officer sign-off + audit reason.',
          ],
        },
      },
      paydownCheck: {
        prompt: 'High-Velocity Governance Paydown Check: An AI model recommends revoking a business license with 0.96 confidence. Can the portal auto-close the revocation without human sign-off?',
        options: [
          { id: 'p1', text: 'No — license revocation is a High-Risk adverse determination requiring mandatory human sign-off regardless of high AI confidence.', correct: true },
          { id: 'p2', text: 'Yes — confidence above 0.85 allows full auto-execution for all tiers.', correct: false },
          { id: 'p3', text: 'Only if processed after 5:00 PM.', correct: false },
        ],
      },
      diagnostic: {
        title: 'Regulatory Hard Floor Diagnostic — Policy Verification',
        subtitle: '3 consecutive stalls triggered mandatory compliance check & anonymized department training alert.',
        questions: [
          {
            q: '1. [Data Sovereignty] Where may citizen PII case files be processed?',
            options: ['Any public consumer AI chat', 'Only inside approved sovereign government infrastructure', 'Personal mobile messaging apps'],
            correctIndex: 1,
          },
          {
            q: '2. [Confidence Gate] What model confidence threshold automatically triggers Human-in-the-Loop review?',
            options: ['Below 0.85', 'Below 0.10', 'No threshold exists'],
            correctIndex: 0,
          },
          {
            q: '3. [Accountability] Why must human officers log a brief review rationale?',
            options: ['Optional internal notes', 'Ensures explainability and transparent citizen appeal audit trails', 'Increases file size'],
            correctIndex: 1,
          },
        ],
      },
    },
    cohortData: {
      cohortName: 'UAE AI+ Public Administration Cohort (N = 120 Officers)',
      completionRate: '94%',
      staticBaseline: '41%',
      avgRecoveryMin: '4.1 min',
      tokens: [
        { id: 'GOV-AI-01', label: 'Token 1: AI Ethics', conceptual: 11, operational: 14, emotional: 8 },
        { id: 'GOV-AI-02', label: 'Token 2: Risk Tiering', conceptual: 38, operational: 27, emotional: 10 },
        { id: 'GOV-AI-03', label: 'Token 3: Audit Trails', conceptual: 21, operational: 18, emotional: 7 },
        { id: 'GOV-AI-04', label: 'Token 4: Citizen Redress', conceptual: 17, operational: 13, emotional: 6 },
      ],
      initialAlerts: [
        { id: 'al-g1', anonUser: 'Anon Officer #31', token: 'GOV-AI-02', reason: '3 consecutive risk-tier classification stalls', status: 'Diagnostic Completed' },
      ],
    },
  },

  corporate: {
    id: 'corporate',
    name: 'Corporate',
    shortName: 'Corporate',
    hostPlatform: 'Jira + Enterprise Docs · Ticket ENG-412',
    hostBadge: 'Webhook + Repo Overlay',
    hostAccent: 'from-violet-500/20 to-sky-500/10',
    guardrailLabel: 'SLA Lock: Sprint 14 Release Immutable',
    supervisorRole: 'Engineering Lead',
    cohortHash: 'cohort_eng_payments_sq2',
    configSummary: {
      connector: 'Jira + GitHub Webhooks',
      policy: 'IMMUTABLE_SPRINT_SLA',
      privacy: 'ENTERPRISE_EDGE_AGGREGATE',
      maxStrikes: 3,
    },
    tokens: [
      { id: 'CORP-PAY-01', title: 'HMAC Webhook Signature Validation', status: 'mastered', ceu: 1.7 },
      { id: 'CORP-PAY-02', title: 'Idempotent Retry & Dead-Letter Queue Refactor', status: 'active', ceu: 2.2 },
      { id: 'CORP-PAY-03', title: 'Canary Rollout & PagerDuty Alerting', status: 'upcoming', ceu: 1.9 },
    ],
    activeToken: {
      id: 'CORP-PAY-02',
      title: 'Idempotent Payment Webhook Retry & Dead-Letter Queue (DLQ) Refactor',
      subtitle: 'Jira ENG-412 · Priority: P1 · Sprint Deadline Unchanged (Fri 18:00)',
      bloomLevel: 5,
      complexityCeu: 2.2,
      densityScore: 1.35,
      tauBaseDemoSec: 25,
      requiredConcepts: [
        'Atomic Idempotency-Key deduplication',
        'Non-blocking 202 acknowledgement to queue',
        'Bounded exponential backoff with jitter',
        'Dead-Letter Queue (DLQ) routing for exhausted failures',
      ],
      denseBlocks: [
        {
          id: 'corp-spec',
          heading: 'Incident Root Cause & Architecture Requirement (ENG-412)',
          body: 'Payment gateway retries occurring during downstream ledger latency spikes triggered duplicate settlement postings because webhook handlers performed non-atomic SELECT-then-INSERT checks and held HTTP connections open synchronously beyond the 5-second gateway timeout. The refactor must enforce an atomic unique constraint / Redis SETNX on `event_id` (Idempotency-Key), acknowledge ingress promptly via durable queue dispatch, execute consumer retries with capped exponential backoff + random jitter, and route poison messages exceeding 5 retry attempts into an observable Dead-Letter Queue (DLQ).',
        },
        {
          id: 'corp-code',
          heading: 'Current Stagnant PR Diff (Race Condition Under Concurrent Retry)',
          isCode: true,
          body: `app.post('/webhooks/stripe', async (req, res) => {
  const existing = await db.events.findOne({ id: req.body.id });
  if (!existing) {
    // RACE WINDOW: Concurrent retry enters here before insert commits!
    await ledger.creditAccount(req.body.amount);
    await db.events.insert({ id: req.body.id });
  }
  res.status(200).send('ok');
});`,
        },
      ],
      activeTask: {
        prompt: 'Active Engineering Execution Check (M1 · w = 1.0): Which design eliminates duplicate charges AND prevents gateway timeout storms?',
        options: [
          {
            id: 'a',
            text: 'Perform an atomic `INSERT ... ON CONFLICT DO NOTHING` (or Redis SETNX) on `event_id`, enqueue for async worker with exponential backoff + jitter, and route exhausted retries to a DLQ.',
            correct: true,
            feedback: 'Production-grade fix! Atomic key acquisition kills the race window, async dispatch prevents timeouts, and bounded retries + DLQ protect downstream systems.',
          },
          {
            id: 'b',
            text: 'Add `setTimeout(3000)` before `findOne()` so concurrent retries wait their turn.',
            correct: false,
            feedback: 'Anti-pattern — arbitrary sleeps still race under load and push ingress past the 5s gateway timeout.',
          },
          {
            id: 'c',
            text: 'Disable webhook retries on the payment gateway so events are only delivered once.',
            correct: false,
            feedback: 'Data-loss risk — transient network blips would permanently drop paid customer settlements.',
          },
          {
            id: 'd',
            text: 'Retry failed ledger writes in an infinite `while(true)` loop inside the HTTP handler.',
            correct: false,
            feedback: 'Outage risk — infinite synchronous retries exhaust worker threads and cause cascading failures.',
          },
        ],
      },
      adaptations: {
        CONCEPTUAL: {
          title: 'Idempotent Webhook → Queue → Retry → DLQ Sequence Diagram',
          subtitle: 'Converted dense incident ticket into a clean system architecture flow',
          diagramType: 'corporate',
          keyTakeaway: 'Never check-then-write in two separate queries. Claim the `event_id` atomically first, push work async, and cap retries into a DLQ.',
        },
        OPERATIONAL: {
          title: '3 Immediate 15-Minute PR Slices (Sprint SLA Protected)',
          subtitle: 'Broke intimidating multi-hour ticket ENG-412 into 3 low-friction commits',
          steps: [
            { id: 's1', time: '15 min', title: 'PR Slice 1: Atomic Idempotency Key', detail: 'Add UNIQUE index on `webhook_events.event_id` and swap `findOne` for `INSERT ... ON CONFLICT DO NOTHING`.' },
            { id: 's2', time: '15 min', title: 'PR Slice 2: Async Queue Dispatch', detail: 'Push validated payload to `payments.ingest` queue and return HTTP 202 within <100ms.' },
            { id: 's3', time: '15 min', title: 'PR Slice 3: Backoff + DLQ Hook', detail: 'Configure max 5 retries with exponential jitter and bind `payments.dlq` alert channel.' },
          ],
        },
        EMOTIONAL: {
          title: 'Calm 3-Line Diff Walkthrough (Beat Ticket Paralysis)',
          subtitle: 'Low-overhead summary to get your first green commit moving right now',
          analogy: 'Think of the `Idempotency-Key` like a concert ticket scanner: the barcode is burned atomically on the first scan—even if someone scans a photocopy two milliseconds later at another gate, the database rejects it immediately.',
          bullets: [
            '1. Claim `event_id` atomically in DB/Redis before touching the ledger.',
            '2. Reply `202 Accepted` fast; let a background worker handle slow DB calls.',
            '3. After 5 jittered retries, park broken payloads safely in the DLQ.',
          ],
        },
      },
      paydownCheck: {
        prompt: 'High-Velocity Architecture Paydown Check: Why add random jitter to exponential backoff when retrying failed payment webhooks?',
        options: [
          { id: 'p1', text: 'Prevents synchronized "thundering herd" retry spikes from hammering a recovering database simultaneously.', correct: true },
          { id: 'p2', text: 'Makes webhook JSON payloads smaller over HTTPS.', correct: false },
          { id: 'p3', text: 'Bypasses the need for a Dead-Letter Queue.', correct: false },
        ],
      },
      diagnostic: {
        title: 'Engineering Hard Floor Diagnostic — Root Cause Check',
        subtitle: 'Ticket ENG-412 hit 3 consecutive stalls. Complete 3 quick checks to unblock & update anonymized squad telemetry.',
        questions: [
          {
            q: '1. [Concurrency] Why does `SELECT` followed by `INSERT` fail under concurrent retries?',
            options: ['Both requests read "not found" before either writes (TOCTOU race)', 'SQL databases disallow SELECT queries', 'JSON keys cannot be strings'],
            correctIndex: 0,
          },
          {
            q: '2. [Resilience] Where should poison messages go after exhausting max retry attempts?',
            options: ['Silently dropped with no log', 'Dead-Letter Queue (DLQ) for inspection and replay', 'Infinite synchronous loop'],
            correctIndex: 1,
          },
          {
            q: '3. [Latency] Why return HTTP 202 quickly after enqueueing the webhook?',
            options: ['Prevents gateway timeouts from triggering redundant retries', 'Skips signature verification', 'Avoids writing unit tests'],
            correctIndex: 0,
          },
        ],
      },
    },
    cohortData: {
      cohortName: 'Payments & Platform Engineering Org (N = 52 Engineers)',
      completionRate: '89%',
      staticBaseline: '47%',
      avgRecoveryMin: '4.5 min',
      tokens: [
        { id: 'CORP-PAY-01', label: 'Token 1: HMAC Auth', conceptual: 15, operational: 12, emotional: 7 },
        { id: 'CORP-PAY-02', label: 'Token 2: Idempotent DLQ', conceptual: 42, operational: 31, emotional: 14 },
        { id: 'CORP-PAY-03', label: 'Token 3: Canary Ops', conceptual: 18, operational: 22, emotional: 9 },
        { id: 'CORP-PAY-04', label: 'Token 4: SLA Audit', conceptual: 13, operational: 19, emotional: 8 },
      ],
      initialAlerts: [
        { id: 'al-c1', anonUser: 'Anon Dev #11', token: 'CORP-PAY-02', reason: '3 consecutive ticket decomposition stalls', status: 'Squad Lead Flagged' },
      ],
    },
  },
};
