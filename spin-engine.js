/**
 * Motor SPIN — lógica de scoring (espejo del CoachEngine del CRM Field)
 * Ejecutar tests: node spin-engine.test.js
 */
'use strict';

const SPIN_STAGES = {
  S: {
    key: 'S',
    name: 'Situación',
    questions: [
      { id: 's1', q: '¿Cómo está organizado hoy el equipo de campo o de ventas?' },
      { id: 's2', q: '¿Qué herramientas usan para planear y reportar visitas?' },
      { id: 's3', q: '¿Con qué frecuencia supervisan o revisan lo que pasó en calle?' },
      { id: 's4', q: '¿Cuántas visitas o puntos atienden en una semana típica?' },
      { id: 's5', q: '¿Quién decide cambios de proceso o inversión en herramientas?' }
    ]
  },
  P: {
    key: 'P',
    name: 'Problema',
    questions: [
      { id: 'p1', q: '¿Qué es lo más difícil de controlar o medir en el trabajo de campo hoy?' },
      { id: 'p2', q: '¿Les ha pasado que una visita se reportó pero no hay evidencia clara?' },
      { id: 'p3', q: '¿Dónde se pierde más tiempo: rutas, reporteo, seguimiento o reclamos?' },
      { id: 'p4', q: '¿Qué tan confiable es la información que llega del equipo a gerencia?' },
      { id: 'p5', q: '¿Hay fricción entre lo que pide oficina y lo que se puede hacer en calle?' }
    ]
  },
  I: {
    key: 'I',
    name: 'Implicación',
    questions: [
      { id: 'i1', q: 'Si ese problema sigue 3–6 meses, ¿qué impacto tiene en ventas o costos?' },
      { id: 'i2', q: '¿Cómo afecta a la supervisión o a la confianza en el equipo?' },
      { id: 'i3', q: '¿Qué riesgo hay frente a clientes, auditoría o dirección?' },
      { id: 'i4', q: '¿Cuánto tiempo de gerencia se va en apagar incendios por falta de visibilidad?' },
      { id: 'i5', q: '¿Qué pasa cuando un vendedor se va: se pierde el conocimiento de la zona?' }
    ]
  },
  N: {
    key: 'N',
    name: 'Need-payoff',
    questions: [
      { id: 'n1', q: 'Si tuvieran evidencia clara de cada visita, ¿qué les cambiaría en la operación?' },
      { id: 'n2', q: '¿Qué valor tendría para usted reducir el tiempo de reporteo a la mitad?' },
      { id: 'n3', q: 'Si gerencia viera el mapa real de la operación, ¿qué decisiones tomarían más rápido?' },
      { id: 'n4', q: '¿Qué significaría para el equipo ganar tiempo en calle en lugar de en papelería?' },
      { id: 'n5', q: 'Si resolvieran el dolor #1 en 30–60 días, ¿cómo se vería el éxito?' }
    ]
  }
};

const SPIN_WEIGHTS = { S: 0.15, P: 0.30, I: 0.30, N: 0.25 };
const SPIN_ORDER = ['S', 'P', 'I', 'N'];

function createSpinSession() {
  return { stage: 'S', answers: {}, visitId: null, clientName: '' };
}

function questionScore(answer) {
  const ans = String(answer || '').trim();
  if (!ans) return 0;
  const words = ans.split(/\s+/).filter(Boolean).length;
  let qScore = 0.4;
  if (words >= 3) qScore += 0.3;
  if (words >= 8) qScore += 0.2;
  if (words >= 15) qScore += 0.1;
  return Math.min(1, Math.round(qScore * 1000) / 1000);
}

function stageProgress(spin, answers) {
  const out = {};
  SPIN_ORDER.forEach((k) => {
    const qs = spin[k].questions;
    const filled = qs.filter((q) => String(answers[q.id] || '').trim()).length;
    out[k] = {
      filled,
      total: qs.length,
      pct: Math.round((filled / qs.length) * 100)
    };
  });
  return out;
}

function computeSpinScore(spin, answers) {
  let total = 0;
  const detail = {};
  SPIN_ORDER.forEach((k) => {
    const qs = spin[k].questions;
    let stageScore = 0;
    qs.forEach((q) => {
      stageScore += questionScore(answers[q.id]);
    });
    const norm = qs.length ? stageScore / qs.length : 0;
    detail[k] = {
      score: Math.round(norm * 100),
      weight: SPIN_WEIGHTS[k],
      contribution: norm * SPIN_WEIGHTS[k] * 100
    };
    total += norm * SPIN_WEIGHTS[k];
  });
  const score = Math.round(total * 100);
  let label = 'Inicial';
  let advice = 'Completa Situación y al menos un Problema para orientar el diagnóstico.';
  if (score >= 85) {
    label = 'Excelente';
    advice = 'Descubrimiento sólido. Usa un cierre resumen SPIN o co-diseño de piloto.';
  } else if (score >= 70) {
    label = 'Fuerte';
    advice = 'Buen nivel. Profundiza Implicación o Need-payoff antes de cerrar.';
  } else if (score >= 45) {
    label = 'Medio';
    advice = 'Hay dolor, pero falta impacto o valor verbalizado. Sigue a I y N.';
  } else if (score >= 20) {
    label = 'Básico';
    advice = 'Aún es situacional. Explora Problemas concretos antes de proponer.';
  }
  const gaps = SPIN_ORDER.filter((k) => detail[k].score < 40).map((k) => spin[k].name);
  return { score, label, advice, detail, gaps };
}

function setSpinAnswer(session, qid, text) {
  session.answers[qid] = text;
  return session;
}

function resetSpinSession() {
  return createSpinSession();
}

function isValidStage(stage) {
  return SPIN_ORDER.includes(stage);
}

function nextStage(stage) {
  const i = SPIN_ORDER.indexOf(stage);
  if (i < 0 || i >= SPIN_ORDER.length - 1) return stage;
  return SPIN_ORDER[i + 1];
}

function prevStage(stage) {
  const i = SPIN_ORDER.indexOf(stage);
  if (i <= 0) return stage;
  return SPIN_ORDER[i - 1];
}

function exportSpinNotes(spin, answers, scoreResult) {
  const lines = ['=== SPIN SESSION ==='];
  if (scoreResult) {
    lines.push('[Score] ' + scoreResult.score + '/100 · ' + scoreResult.label);
  }
  SPIN_ORDER.forEach((k) => {
    lines.push('[' + spin[k].name + ']');
    spin[k].questions.forEach((q) => {
      const ans = String(answers[q.id] || '').trim();
      if (ans) lines.push('• ' + q.q + ' → ' + ans);
    });
  });
  return lines.join('\n');
}

function countAnswered(spin, answers) {
  let n = 0;
  SPIN_ORDER.forEach((k) => {
    spin[k].questions.forEach((q) => {
      if (String(answers[q.id] || '').trim()) n += 1;
    });
  });
  return n;
}

module.exports = {
  SPIN_STAGES,
  SPIN_WEIGHTS,
  SPIN_ORDER,
  createSpinSession,
  questionScore,
  stageProgress,
  computeSpinScore,
  setSpinAnswer,
  resetSpinSession,
  isValidStage,
  nextStage,
  prevStage,
  exportSpinNotes,
  countAnswered
};
