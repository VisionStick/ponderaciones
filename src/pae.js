// PAE 2026–27. One graded experience per date, regardless of the student's group.
export const PAE_ID = 'fis11125-pae';
export const isPhysics = id => id === 'physics' || id === PAE_ID;

export const PAE_LABS = [
  ['2026-12-23', 'Mediciones directas', 'is1'],
  ['2026-12-30', 'Mediciones indirectas', 'is2'],
  ['2027-01-04', 'Errores aleatorios', 'in1'],
  ['2027-01-06', 'Ley de Hooke', 'is3'],
  ['2027-01-11', 'Segunda ley de Newton', 'in2'],
  ['2027-01-13', 'Máquina de Atwood', 'is4'],
  ['2027-01-18', 'Dinámica de rotación', 'is5']
].map(([date, title, report], i) => ({
  date, title, report, number: i + 1, control: 'ce' + (i + 1), complete: report.startsWith('in')
}));
export const PAE_DATES = {
  q1: '2026-12-23', q2: '2026-12-29', c1: '2026-12-30', q3: '2027-01-06',
  c2: '2027-01-07', q4: '2027-01-13', c3: '2027-01-18', g: '2027-01-20'
};
export const paeCourse = {
  id: PAE_ID, code: 'FIS11125-PAE', name: 'Física General Mecánica · PAE',
  short: 'Física PAE', icon: 'orbit', color: 'pae-gold', recoveryName: 'Global',
  groups: '3 certámenes · 4 controles · 7 experiencias de laboratorio',
  intro: 'Programa Académico Especial 2026–2027',
  defaults: { labMode: 'details', alpha: 'unknown', justified: 'none' },
  formulas: [
    'PCe = promedio de los 3 certámenes',
    'PCo = promedio de los 3 mejores controles de cátedra de un total de 4',
    'NL = 0,50 × promedio conjunto de 5 IS y 7 CE + 0,50 × promedio de 2 IN',
    'PS = α × (0,60 × PCe + 0,20 × PCo + 0,20 × NL)',
    'Si NL ≥ 55 y PS ≥ 54,5, apruebas con NF = PS.',
    'Si NL ≥ 55 y 49,5 ≤ PS < 54,5, necesitas G ≥ 50 y NF = 0,60 × PS + 0,40 × G ≥ 54,5.',
    'Si repruebas, NF = mínimo entre PS y 54.'
  ],
  rules: [
    'No hay mínimo por certamen ni tareas. Se descarta el menor de los cuatro controles de cátedra.',
    'Necesitas al menos 55 en el laboratorio. Si el promedio semestral es menor que 49,5 o el laboratorio queda bajo 55, no puedes aprobar por Global.',
    'El Global ordinario solo se rinde si corresponde por tu promedio. No reemplaza la peor nota. Si faltaste a un certamen con justificación aceptada, el Global lo sustituye primero. Con ese nuevo promedio se vuelven a evaluar todas las condiciones.',
    'Se exige al menos 80 % en clases y 80 % en ayudantías por separado. El laboratorio exige 100 % de asistencia y no tiene recuperativo. Cátedra y laboratorio mencionan factores de 1 y 0,5 sin explicar cómo se combinan. Confirma el factor efectivo si tienes dudas.',
    'Justifica una ausencia de laboratorio en SIGA y AULA dentro de cinco días hábiles desde la actividad. Puedes pedir revisión al profesor con copia al ayudante dentro de los dos días posteriores a la publicación de la nota.',
    'Llegar tarde al control de entrada implica un cero en ese control. El trabajo sin inscripción en el grupo y los informes fuera de plazo reciben cero. Si falta la planilla obligatoria de un informe completo se descuentan 40 puntos. Ingresa las notas oficiales con los descuentos ya aplicados.',
    'Entrega el certamen en AULA. No se revisan envíos por correo. Si hay una sanción académica o una situación excepcional, confirma con coordinación qué notas son válidas.',
    'Las fechas pueden cambiar. Revisa los avisos en AULA y tu correo institucional.'
  ],
  sources: [
    { title: 'Reglas de Física General Mecánica PAE', pages: 'pp. 1–2', file: 'Reglas FIS111 PAE26-27 VF.pdf' },
    { title: 'Reglas del laboratorio PAE', pages: 'pp. 1–2', file: 'Reglas_FIS111L_PAE.pdf' },
    { title: 'Calendario de cátedra', pages: 'p. 1', file: 'Programación_FIS11125_PAE_VF.pdf' },
    { title: 'Calendario de laboratorio', pages: 'grupos 1 y 2', file: 'Tabla de experiencias PAE 2026–2027' }
  ]
};

export function paeModel(config) {
  const grade = (id, label, weight = null) => ({ id, label, weight, kind: 'grade' });
  const group = (id, title, subtitle, fields) => ({ id, title, subtitle, fields });
  const regular = (prefix, label, n, weight) => Array.from({length:n}, (_, i) =>
    ({...grade(prefix + (i+1), label + ' ' + (i+1), weight), date: PAE_DATES[prefix + (i+1)]}));
  const lab = config.labMode === 'official'
    ? group('lab', 'Nota oficial de laboratorio', 'Usa la nota final publicada en AULA.', [grade('nl', 'Nota final de laboratorio', 0.2)])
    : group('experiences', 'Experiencias de laboratorio', 'Una fila por experiencia', PAE_LABS.flatMap(e => [
        grade(e.control, 'Control de entrada ' + e.number, 1/120),
        grade(e.report, (e.complete ? 'Informe completo' : 'Informe simple') + ' · Exp. ' + e.number, e.complete ? 1/20 : 1/120)
      ]));
  return [
    group('certs', 'Certámenes', '60 % del ramo · 20 % cada uno, sin mínimo individual', regular('c','Certamen',3,0.2)),
    group('controls', 'Controles de cátedra', '20 % del ramo · cuentan los tres mejores de cuatro', regular('q','Control',4,null)),
    lab,
    group('attendance', 'Asistencia final', 'Clases y ayudantías se revisan por separado. El laboratorio exige asistencia completa.', [
      ['aClass', 'Clases (%)'], ['aHelp', 'Ayudantías (%)'], ['aLab', 'Laboratorio (%)']
    ].map(([id,label])=>({id, label, weight: null, kind:'attendance'})))
  ];
}

// A CE goes in the same pool as a simple report, including on IN dates.
export const PAE_POOLS = {
  simpleAndEntry: PAE_LABS.flatMap(e => e.complete ? [e.control] : [e.control, e.report]),
  reports: PAE_LABS.filter(e => e.complete).map(e => e.report)
};

export function paeAttendance(config, values) {
  const {aClass, aHelp, aLab} = values;
  const labShort = aLab?.lt(100);
  const classShort = aClass?.lt(80), helpShort = aHelp?.lt(80);
  const complete = aClass != null && aHelp != null && aLab != null;
  if (labShort) return { blocked: true, issue: 'El PAE exige 100 % de asistencia al laboratorio y no tiene recuperativo. El laboratorio indica α = 0,5 si faltas. Confirma tu situación con coordinación antes de contar con la aprobación o el Global.' };
  if (config.alpha === '1' && (classShort || helpShort) ||
      config.alpha === '0.5' && complete && !classShort && !helpShort) {
    return { blocked: true, issue: 'El factor α seleccionado y los porcentajes de asistencia no coinciden. Revisa los datos de asistencia.' };
  }
  if (config.alpha === '1' || config.alpha === '0.5') return { alpha: config.alpha };
  if (complete && !classShort && !helpShort) return { alpha: '1' };
  if (complete && classShort && helpShort) return { alpha: '0.5' };
  return { issue: 'Confirma tu asistencia para precisar la meta. Las proyecciones contemplan α = 1 y α = 0,5 con laboratorio habilitado. Si solo una asistencia de cátedra está bajo 80 %, consulta el factor efectivo.' };
}
