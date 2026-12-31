import { PAE_DATES, PAE_LABS } from './pae.js?v=2.1.0';
import { evaluate } from './engine.js?v=2.1.0';
import { esc, icon } from './ui.js';

const fecha = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const paeDate = iso => `<time datetime="${iso}">${esc(fecha.format(new Date(iso)))}</time>`;
const labGroups = 'Módulos 7 y 8 · Grupo 1 en KS109 · Grupo 2 en KS110';
const role = key => key === 'g' ? 'Global' : (key[0] === 'c' ? 'Certamen ' : 'Control ') + key[1];

export function paeCalendarHTML() {
  const rows = Object.entries(PAE_DATES).map(([key, date]) =>
    `<li>${paeDate(date)}<strong>${role(key)}</strong><span>${key.startsWith('q') ? 'Inicio de clase' : '09:40'}</span></li>`);
  return `<h2>Calendario de Física PAE</h2>
    <p>Del 17 de diciembre de 2026 al 20 de enero de 2027. Revisa AULA por si cambian las fechas.</p>
    <h3>Cátedra</h3><ul class="pae-dates">${rows.join('')}</ul>
    <h3>Laboratorio</h3><p>${labGroups}</p>
    <ul class="pae-dates lab-dates">${PAE_LABS.map(e => `<li>${paeDate(e.date)}<strong>${e.number}. ${e.title}</strong><span>${e.complete ? 'CE + IN' : 'CE + IS'}</span></li>`).join('')}</ul>
    <p>En cada sesión hay un control de entrada (CE) y un informe simple (IS) o completo (IN). Los dos informes completos requieren planilla.</p>
    <p>La tabla de experiencias fija la última sesión el 18 de enero. La programación general también marca otros espacios de laboratorio, incluido el 19. Confirma con tu grupo en AULA.</p>
    <p><strong>20 de enero</strong> · Publicación de ETAs y nota de laboratorio.<br><strong>22 de enero</strong> · Notas en SIGA.</p>
    <div class="dialog-actions"><button class="primary-button" data-action="close">Cerrar calendario</button></div>`;
}

export function paeAttendanceHTML(group, select, groupHTML, scenario) {
  return `<section class="pae-attendance" aria-label="Asistencia del PAE">
    <div class="pae-attendance-row"><div><h3>Asistencia del PAE${scenario ? ' · simulación' : ''}</h3>
    <p>Clases y ayudantías ≥ 80 % cada una · Laboratorio 100 %</p></div>
    ${select('alpha', 'Situación de asistencia', [['unknown','Por confirmar o por porcentajes'],['1','Cumplo las tres · α = 1'],['0.5','Factor 0,5 confirmado']])}</div>
    <details class="pae-percentages"><summary>Ingresar porcentajes de asistencia</summary>
      ${groupHTML(group)}
      <p>Elige “Por confirmar o por porcentajes” para calcular el factor con estos datos. Si solo cumples una de las dos asistencias de cátedra, confirma el factor efectivo. Usa 0,5 solo si te lo confirmaron y tienes el laboratorio habilitado.</p>
    </details>
  </section>`;
}

export function paeSettingsHTML(select, config) {
  return `<details class="settings pae-absence" ${config.justified !== 'none' ? 'open' : ''}>
    <summary>¿Faltaste a un certamen con justificación aceptada?</summary>
    <div class="settings-content">
      ${select('justified', 'Certamen justificado', [['none','Ninguno'],['c1','Certamen 1'],['c2','Certamen 2'],['c3','Certamen 3']])}
      <p class="setting-note">El Global sustituye ese certamen antes de calcular el promedio. Si faltaste a más de uno, consulta a coordinación.</p>
    </div></details>`;
}

export function paeLabHTML(group, select, fieldHTML, groupHTML) {
  const detail = group.id === 'experiences';
  const byId = Object.fromEntries(group.fields.map(f => [f.id, f]));
  return `<section class="pae-lab" id="pae-lab" tabindex="-1">
    <div class="lab-settings"><h3>${icon('flask')} Laboratorio PAE</h3>
      <p>20 % del ramo · Mínimo 55 · Asistencia completa, sin recuperativo.</p>
      ${select('labMode', '¿Cómo ingresarás el laboratorio?', [['details','Por experiencia'],['official','Nota final oficial']])}
      ${detail ? `<p>${labGroups}</p>` : ''}
    </div><div id="lab-result"></div>
    ${detail ? `<p class="pae-lab-hint">Usa las notas con los descuentos ya aplicados. En las experiencias 3 y 5 la planilla forma parte del informe completo.</p>
      ${PAE_LABS.map(e => `<section class="pae-session">
        <header><span class="pae-session-index">${e.number}</span><h4>${e.title}</h4>${paeDate(e.date)}</header>
        <div class="grade-grid">${fieldHTML(byId[e.control])}${fieldHTML(byId[e.report])}</div>
      </section>`).join('')}` : groupHTML(group)}
    </section>`;
}

export function paeSummaryHint(a, fmt) {
  if (!a.presentationTarget || a.issues.length || a.status === 'empty' || a.status === 'recovery') return '';
  if (a.target && a.presentationTarget.gte(a.target.low)) return '';
  const n = a.pending.length === 1 ? 'en ' + a.pending[0].label.toLowerCase() : 'en cada pendiente';
  return a.presentationTarget.eq(0)
    ? 'Ya tienes asegurados los mínimos de presentación si necesitas Global.'
    : `Con ${fmt(a.presentationTarget)} ${n} alcanzas al menos los requisitos de presentación al Global.`;
}

// The lab result can be known well before PS, even with attendance pending.
export function paeRequirements(lab) {
  const nl = !lab?.invalid ? lab?.final : null;
  return [
    { label: 'Laboratorio ≥ 55', value: nl ?? undefined, met: nl?.gte(55) },
    { label: 'Promedio semestral ≥ 54,5 (directa)' },
    { label: 'PS ≥ 49,5 (presentación al Global)' }
  ];
}

// Replay the exact candidate with the stored grades. Only the text is rounded.
export function paeCalculationHTML(a, fmt) {
  if (a.errors.length) return '<p>Corrige los campos marcados para ver el desarrollo.</p>';
  const n = value => esc(fmt(value, 6));
  const entries = [...a.gradeFields, {id:'g', label:'Global'}].filter(f => a.values[f.id] != null);
  const used = entries.map(f => {
    const notes = [];
    if (a.simulated.includes(f.id)) notes.push('simulada');
    if (a.dropped.controls?.includes(f.id)) notes.push('descartado');
    if (f.id === 'g' && a.canSkipGlobal) notes.push('no se aplica');
    return `<tr><td>${esc(f.label)}${notes.length ? ' (' + notes.join(', ') + ')' : ''}</td><td>${n(a.values[f.id])}</td></tr>`;
  });
  const grades = used.length ? `<details class="pae-used"><summary>Revisar notas ingresadas</summary><table class="calculation-table"><tbody>${used.join('')}</tbody></table></details>` : '';
  if (a.issues.length || a.status === 'empty') return grades;
  let detail = '';
  if (a.justified) detail = '<p>El Global sustituye el certamen justificado antes de calcular PS. Su mínimo debe cumplir todas las condiciones después del reemplazo.</p>';
  if (a.exactBefore?.eligible && a.recoveryTarget) {
    detail = `<div class="formula">G mínimo = máx(50, (54,5 − 0,60 × ${n(a.exactBefore.semester)}) / 0,40) ≈ ${n(a.recoveryTarget.high)}</div>`;
  } else if (a.canSkipGlobal) {
    detail = '<p>El promedio semestral y el laboratorio ya cumplen los mínimos sin Global.</p>';
  }
  const ordinary = a.target?.high ?? a.presentationTarget;
  const recovery = a.justified && !a.hasG ? a.recoveryTarget?.high : a.values.g;
  if (a.status === 'recovery' || a.status === 'progress') {
    const canReplay = a.pending.length ? ordinary != null : a.justified && recovery != null;
    if (canReplay) {
      const values = {...a.values};
      for (const f of a.pending) values[f.id] = ordinary;
      const e = evaluate(a.id, a.config, values, {...a.variants[0], recovery});
      const label = a.pending.length === 1 ? a.pending[0].label.toLowerCase() : 'cada evaluación pendiente';
      const assumption = a.pending.length ? `${n(ordinary)} en ${esc(label)}` : `${n(recovery)} en el Global`;
      const {alpha, nc, pco, nl} = e.details;
      const goal = e.eligible && recovery == null ? 'alcanzas la presentación al Global' : 'cumples los requisitos para aprobar';
      detail += `<p>Con <strong>${assumption}</strong> ${goal}.</p>
        <div class="formula">PS ≈ ${n(alpha)} × (0,60 × ${n(nc)} + 0,20 × ${n(pco)} + 0,20 × ${n(nl)}) ≈ ${n(e.semester)}</div>`;
      if (e.eligible && recovery != null) detail += `<div class="formula">NF ≈ 0,60 × ${n(e.semester)} + 0,40 × ${n(recovery)} ≈ ${n(e.final)}</div>`;
    }
  }
  return detail + grades;
}
