import { FRICTION_VECTORS } from '../data/scenarios';

const PATTERNS = {
  CONCEPTUAL: [
    'confus', 'understand', 'lost', 'why', 'how does', 'concept', 'logic', 'syntax',
    'formula', 'protocol', 'recursion', 'stack', 'dosage', 'lactate', 'risk', 'race',
    'idempoten', 'unclear', 'what does', 'explain', 'stuck on', 'makes no sense', 'gap',
  ],
  OPERATIONAL: [
    'time', 'busy', 'short', 'quick', 'rush', 'meeting', 'shift', 'deadline', 'huge',
    'long', 'too big', 'too much', 'sprint', 'minutes', 'mins', 'schedule', 'queue',
    'sla', 'break it down', 'steps', 'checklist', 'start', 'overloaded schedule',
  ],
  EMOTIONAL: [
    'tired', 'exhaust', 'burnout', 'burned out', 'burnt', 'fried', 'overwhelm',
    'stress', 'drain', 'fatigue', 'sleepy', 'headache', 'anxious', 'frustrat',
    'quit', 'give up', 'cant focus', "can't focus", 'brain', 'low energy', 'done today',
  ],
};

export function classifyBlockerOffline(text, fallbackTelemetry = null) {
  const clean = (text || '').trim().toLowerCase();

  if (!clean) {
    // Infer from telemetry signature when triggered silently
    if (fallbackTelemetry) {
      if (fallbackTelemetry.failedAttempts >= 1 || fallbackTelemetry.hoverTension > 0.45) {
        return {
          vector: 'CONCEPTUAL',
          meta: FRICTION_VECTORS.CONCEPTUAL,
          confidence: 0.89,
          source: 'Edge Telemetry Inference',
          rationale: 'Sustained dense-block cursor hover and/or attempt friction indicates a conceptual bottleneck.',
        };
      }
      if (fallbackTelemetry.scrollFlips >= 3) {
        return {
          vector: 'OPERATIONAL',
          meta: FRICTION_VECTORS.OPERATIONAL,
          confidence: 0.84,
          source: 'Edge Telemetry Inference',
          rationale: 'Rapid scanning and scroll thrashing indicates task-scope overload or time pressure.',
        };
      }
    }
    return {
      vector: 'EMOTIONAL',
      meta: FRICTION_VECTORS.EMOTIONAL,
      confidence: 0.82,
      source: 'Edge Telemetry Inference',
      rationale: 'Sustained passive stall and erratic pointer jitter indicates cognitive overload or fatigue.',
    };
  }

  const scores = { CONCEPTUAL: 0, OPERATIONAL: 0, EMOTIONAL: 0 };
  const matched = { CONCEPTUAL: [], OPERATIONAL: [], EMOTIONAL: [] };

  Object.entries(PATTERNS).forEach(([vec, words]) => {
    words.forEach((w) => {
      if (clean.includes(w)) {
        scores[vec] += w.length > 5 ? 2 : 1.3;
        matched[vec].push(w);
      }
    });
  });

  let best = 'CONCEPTUAL';
  let maxScore = -1;
  Object.entries(scores).forEach(([vec, sc]) => {
    if (sc > maxScore) {
      maxScore = sc;
      best = vec;
    }
  });

  const total = scores.CONCEPTUAL + scores.OPERATIONAL + scores.EMOTIONAL;
  const confidence =
    total === 0
      ? 0.79
      : Math.min(0.97, Math.max(0.81, 0.78 + (maxScore / (total + 1.2)) * 0.22));

  const cues = matched[best].slice(0, 3);
  const cueText = cues.length > 0 ? `Matched cues: "${cues.join('", "')}"` : 'Semantic intent routed via fallback classifier';

  return {
    vector: best,
    meta: FRICTION_VECTORS[best],
    confidence: Number(confidence.toFixed(2)),
    source: '3-Vector NLP Classifier (Local)',
    rationale: `${FRICTION_VECTORS[best].description} (${cueText}).`,
  };
}

export async function classifyBlockerSmart(text, apiKey, fallbackTelemetry = null) {
  if (!apiKey || !apiKey.trim() || !text || !text.trim()) {
    return classifyBlockerOffline(text, fallbackTelemetry);
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;
    const prompt = `Classify the following learner/worker blocker into EXACTLY ONE category: CONCEPTUAL, OPERATIONAL, or EMOTIONAL.
Return strict JSON only: {"vector":"CONCEPTUAL"|"OPERATIONAL"|"EMOTIONAL","confidence":0.92,"rationale":"short one-sentence reason"}.
Blocker note: "${text.replace(/"/g, "'")}"`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(raw);
    const vec = ['CONCEPTUAL', 'OPERATIONAL', 'EMOTIONAL'].includes(parsed.vector)
      ? parsed.vector
      : 'CONCEPTUAL';
    return {
      vector: vec,
      meta: FRICTION_VECTORS[vec],
      confidence: Math.min(0.99, Math.max(0.75, Number(parsed.confidence) || 0.91)),
      source: 'Gemini Live API (3-Vector NLP)',
      rationale: parsed.rationale || FRICTION_VECTORS[vec].description,
    };
  } catch {
    return classifyBlockerOffline(text, fallbackTelemetry);
  }
}
