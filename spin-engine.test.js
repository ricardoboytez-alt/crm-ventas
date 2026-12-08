/**
 * Pruebas unitarias — Motor SPIN
 * node spin-engine.test.js
 */
'use strict';

const {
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
} = require('./spin-engine.js');

let passed = 0;
let failed = 0;
const errors = [];

function assert(cond, msg) {
  if (cond) {
    passed += 1;
    console.log('  ✓', msg);
  } else {
    failed += 1;
    errors.push(msg);
    console.log('  ✗', msg);
  }
}

function assertEq(a, b, msg) {
  assert(a === b, msg + ' (got ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b) + ')');
}

function assertApprox(a, b, tol, msg) {
  assert(Math.abs(a - b) <= tol, msg + ' (got ' + a + ', expected ~' + b + ')');
}

console.log('\n=== SPIN Engine Unit Tests ===\n');

// --- Estructura ---
console.log('1. Estructura SPIN');
assertEq(SPIN_ORDER.join(''), 'SPIN', 'orden S-P-I-N');
assertApprox(SPIN_WEIGHTS.S + SPIN_WEIGHTS.P + SPIN_WEIGHTS.I + SPIN_WEIGHTS.N, 1, 0.001, 'pesos suman 1');
assert(SPIN_WEIGHTS.P === 0.3 && SPIN_WEIGHTS.I === 0.3, 'P e I pesan 30%');
SPIN_ORDER.forEach((k) => {
  assert(SPIN_STAGES[k].questions.length === 5, k + ' tiene 5 preguntas');
});

// --- questionScore ---
console.log('\n2. questionScore (profundidad)');
assertEq(questionScore(''), 0, 'vacío = 0');
assertEq(questionScore('   '), 0, 'solo espacios = 0');
assertEq(questionScore('Sí'), 0.4, '1 palabra = base 0.4');
assertEq(questionScore('no hay control'), 0.7, '3+ palabras = 0.7');
assertApprox(questionScore('no hay control claro de visitas en campo'), 0.9, 0.01, '8+ palabras = 0.9');
assertApprox(
  questionScore('no hay control claro de las visitas en campo y falta evidencia cada semana en gerencia'),
  1,
  0.001,
  '15+ palabras = 1.0'
);

// --- session ---
console.log('\n3. Sesión');
const s0 = createSpinSession();
assertEq(s0.stage, 'S', 'stage inicial S');
assertEq(Object.keys(s0.answers).length, 0, 'answers vacío');
setSpinAnswer(s0, 's1', 'Equipo de 8 en zona norte');
assertEq(s0.answers.s1, 'Equipo de 8 en zona norte', 'setSpinAnswer persiste');
const s1 = resetSpinSession();
assertEq(Object.keys(s1.answers).length, 0, 'reset limpia answers');
assertEq(s1.stage, 'S', 'reset vuelve a S');

// --- navegación etapas ---
console.log('\n4. Navegación de etapas');
assert(isValidStage('P'), 'P válido');
assert(!isValidStage('X'), 'X inválido');
assertEq(nextStage('S'), 'P', 'S→P');
assertEq(nextStage('N'), 'N', 'N no avanza');
assertEq(prevStage('P'), 'S', 'P→S');
assertEq(prevStage('S'), 'S', 'S no retrocede');

// --- stageProgress ---
console.log('\n5. stageProgress');
const answers = {};
let prog = stageProgress(SPIN_STAGES, answers);
assertEq(prog.S.filled, 0, 'S filled 0');
assertEq(prog.S.total, 5, 'S total 5');
assertEq(prog.S.pct, 0, 'S pct 0');
answers.s1 = 'a';
answers.s2 = 'b';
prog = stageProgress(SPIN_STAGES, answers);
assertEq(prog.S.filled, 2, 'S filled 2');
assertEq(prog.S.pct, 40, 'S pct 40');

// --- computeSpinScore vacío ---
console.log('\n6. computeSpinScore vacío');
let r = computeSpinScore(SPIN_STAGES, {});
assertEq(r.score, 0, 'score 0 sin respuestas');
assertEq(r.label, 'Inicial', 'label Inicial');
assert(r.gaps.length === 4, '4 gaps al inicio');

// --- solo situación breve ---
console.log('\n7. Solo situación breve');
const onlyS = { s1: 'Sí', s2: 'Excel', s3: 'WhatsApp' };
r = computeSpinScore(SPIN_STAGES, onlyS);
assert(r.score > 0 && r.score < 20, 'score bajo solo S corta: ' + r.score);
assert(r.detail.S.score > 0, 'detalle S > 0');
assertEq(r.detail.P.score, 0, 'P en 0');

// --- situación profunda ---
console.log('\n8. Situación con respuestas profundas');
const deepS = {};
SPIN_STAGES.S.questions.forEach((q, i) => {
  deepS[q.id] =
    'Respuesta detallada número ' + (i + 1) + ' sobre el contexto actual del equipo de campo y sus herramientas diarias';
});
r = computeSpinScore(SPIN_STAGES, deepS);
assertEq(r.detail.S.score, 100, 'S score 100 con 5 respuestas profundas');
// max contribution S = 15
assertApprox(r.score, 15, 1, 'score total ~15 solo con S completa');

// --- pipeline completo excelente ---
console.log('\n9. Sesión completa (Excelente)');
const full = {};
SPIN_ORDER.forEach((k) => {
  SPIN_STAGES[k].questions.forEach((q, i) => {
    full[q.id] =
      'Respuesta completa y profunda de más de quince palabras para la pregunta ' +
      q.id +
      ' del cliente en campo real';
  });
});
r = computeSpinScore(SPIN_STAGES, full);
assertEq(r.score, 100, 'score 100 sesión completa profunda');
assertEq(r.label, 'Excelente', 'label Excelente');
assertEq(r.gaps.length, 0, 'sin gaps');
assertEq(countAnswered(SPIN_STAGES, full), 20, '20 respuestas');

// --- medio: P+I parcial ---
console.log('\n10. Score medio con P e I');
const mid = {
  s1: 'Equipo de cinco personas en la zona centro de la ciudad',
  p1: 'No hay evidencia clara de las visitas reportadas en el sistema actual',
  p2: 'Se pierde mucho tiempo en reporteo manual cada viernes sin valor',
  i1: 'Esto impacta costos y confianza de gerencia en los números de campo'
};
r = computeSpinScore(SPIN_STAGES, mid);
assert(r.score >= 15 && r.score < 70, 'score intermedio: ' + r.score);
assert(['Inicial','Básico', 'Medio', 'Fuerte'].includes(r.label), 'label intermedio: ' + r.label);

// --- export ---
console.log('\n11. exportSpinNotes');
const notes = exportSpinNotes(SPIN_STAGES, mid, r);
assert(notes.indexOf('=== SPIN SESSION ===') === 0, 'header export');
assert(notes.indexOf('[Score]') >= 0, 'incluye score');
assert(notes.indexOf('Situación') >= 0, 'incluye Situación');
assert(notes.indexOf(mid.p1) >= 0, 'incluye texto de respuesta');

// --- pesos relativos: P/I pesan más que S ---
console.log('\n12. Pesos relativos');
const onlyP = {};
SPIN_STAGES.P.questions.forEach((q) => {
  onlyP[q.id] = 'Problema grave de control de visitas y evidencia en campo cada semana del mes';
});
const onlySfull = {};
SPIN_STAGES.S.questions.forEach((q) => {
  onlySfull[q.id] = 'Situación completa del equipo con herramientas y supervisión semanal en zona';
});
const scoreP = computeSpinScore(SPIN_STAGES, onlyP).score;
const scoreS = computeSpinScore(SPIN_STAGES, onlySfull).score;
assert(scoreP > scoreS, 'P completa (30%) aporta más que S completa (15%): P=' + scoreP + ' S=' + scoreS);

// --- invariantes ---
console.log('\n13. Invariantes');
r = computeSpinScore(SPIN_STAGES, full);
assert(r.score >= 0 && r.score <= 100, 'score en rango 0-100');
SPIN_ORDER.forEach((k) => {
  assert(r.detail[k].score >= 0 && r.detail[k].score <= 100, 'detail ' + k + ' en rango');
});

// Summary
console.log('\n=== Resultado ===');
console.log('Passed:', passed);
console.log('Failed:', failed);
if (errors.length) {
  console.log('Fallos:');
  errors.forEach((e) => console.log(' -', e));
}
process.exit(failed ? 1 : 0);
