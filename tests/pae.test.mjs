import test from 'node:test';
import assert from 'node:assert/strict';
import { PAE_ID as id, PAE_LABS, PAE_DATES, PAE_POOLS } from '../src/pae.js';
import { paeCalendarHTML, paeRequirements, paeCalculationHTML } from '../src/pae-view.js';
import { COURSES, modelFor } from '../src/courses.js';
import { analyze, evaluate } from '../src/engine.js';
import { blankState, readState, validateState } from '../src/state.js';
import { buildCases, applyCaseToCourse, undoCaseForCourse, labProgress } from '../src/scenarios.js';
import { stateFor } from './fixtures.mjs';

const official = { ...COURSES[id].defaults, alpha:'1', labMode:'official' };
const detailed = { ...official, labMode:'details' };
const eq = (x,y) => assert.ok(x?.eq(y), 'Esperado ' + y + ', recibido ' + (x == null ? x : Number(x)));
const base = (c=50, co=42.5, nl=55) => ({c1:c,c2:c,c3:c,q1:co,q2:co,q3:co,q4:0,nl});
const check = (grades,config=official) => analyze(id,stateFor(id,grades,config));
function lab(is, ce, first, second) {
  const grades = {in1:first, in2:second};
  for(let n=1;n<=5;n++)grades['is'+n]=is;
  for(let n=1;n<=7;n++)grades['ce'+n]=ce;
  return grades;
}

test('PAE independiente, 21 notas ordinarias o 8 con laboratorio oficial, sin tareas',()=>{
  const s=blankState();
  assert.equal(COURSES[id].code,'FIS11125-PAE');
  assert.equal(analyze(id,s.courses[id]).status,'empty');
  assert.equal(analyze(id,s.courses[id]).totalCount,21);
  assert.equal(check({}).totalCount,8);
  assert.ok(!modelFor(id,detailed).some(g=>g.id==='tasks'));
  assert.notEqual(s.courses[id],s.courses.physics);
  const fields=modelFor(id,detailed).flatMap(g=>g.fields).map(f=>f.id);
  assert.equal(new Set(fields).size,fields.length);
  assert.equal(PAE_POOLS.simpleAndEntry.length,12);
  assert.deepEqual(PAE_POOLS.reports,['in1','in2']);
});

test('Calendario: dos grupos son siete experiencias con informes completos en 3 y 5',()=>{
  assert.deepEqual(PAE_LABS.map(e=>e.date), ['2026-12-23','2026-12-30','2027-01-04','2027-01-06','2027-01-11','2027-01-13','2027-01-18']);
  assert.deepEqual(PAE_LABS.map(e=>e.report),['is1','is2','in1','is3','in2','is4','is5']);
  assert.deepEqual(PAE_LABS.map(e=>e.control),['ce1','ce2','ce3','ce4','ce5','ce6','ce7']);
  assert.deepEqual([PAE_DATES.c1,PAE_DATES.c2,PAE_DATES.c3,PAE_DATES.g],['2026-12-30','2027-01-07','2027-01-18','2027-01-20']);
  assert.deepEqual([PAE_DATES.q1,PAE_DATES.q2,PAE_DATES.q3,PAE_DATES.q4],['2026-12-23','2026-12-29','2027-01-06','2027-01-13']);
  const html=paeCalendarHTML();assert.match(html,/Grupo 1 en KS109/);assert.match(html,/Grupo 2 en KS110/);
  assert.equal((html.match(/09:40/g)||[]).length,4);
});

test('Una sola nota, cero, dato inválido y máximo',()=>{
  const a=check({c1:60});assert.equal(a.knownCount,1);assert.equal(a.pointsKnown,12);assert.equal(a.weightKnown,0.2);
  eq(a.range.low,12);eq(a.range.high,92);eq(a.target.low,55);
  assert.equal(check({q1:0,q2:'',nl:'  '}).knownCount,1);
  for(const x of ['-1','100,001','abc','12/20'])assert.equal(check({c1:x}).status,'invalid');
  assert.equal(check({...base(),g:101}).exact,null);
  assert.equal(check(base(0,0,0)).status,'impossible');eq(check(base(0,0,0)).exact.final,0);
  eq(check(base(100,100,100)).exact.final,100);
});

test('Controles de cátedra: solo cuentan los tres mejores, se descarta un solo empate',()=>{
  const v={...base(60,60,60),q1:5,q2:20,q3:70,q4:90};
  const a=check(v);eq(a.exact.details.pco,60);eq(a.exact.semester,60);assert.deepEqual(a.dropped.controls,['q1']);
  assert.equal(a.exact.details.pta,undefined);assert.equal(check({...v,q1:20}).dropped.controls.length,1);
  assert.equal(check({q1:90,q2:90,q3:90}).weightKnown,0);
  assert.equal(check({q1:100,q2:100,q3:100}).weightKnown,.2);
});

test('Laboratorio PAE combina 12 notas de IS y CE, luego promedia con IN',()=>{
  const v={...base(60,60),...lab(80,20,60,80)};
  const a=check(v,detailed);eq(a.exact.details.simpleAndEntry,45);eq(a.exact.details.reports,70);
  eq(a.exact.details.nl,57.5);eq(a.exact.semester,59.5);eq(labProgress(a).final,57.5);
  assert.ok(Math.abs(a.pointsKnown-59.5)<1e-9);assert.ok(Math.abs(1-a.weightKnown)<1e-9);
  assert.equal(check({...v,nl:0},detailed).status,'approved');
  assert.equal(check({...v,nl:0},official).status,'impossible');
});

test('El avance y el mínimo del laboratorio conservan cada pendiente y las notas cero',()=>{
  const partial=lab(80,20,60,null),a=check(partial,detailed),l=labProgress(a);
  eq(l.low,37.5);eq(l.high,62.5);eq(l.target,70);assert.equal(l.pending[0].id,'in2');
  eq(labProgress(check({...partial,in2:70},detailed)).final,55);
  assert.equal(labProgress(check({...partial,in2:69.99},detailed)).secure,false);
  assert.equal(labProgress(check(lab(0,0,100,100),detailed)).impossible,true);
  const b=check({ce1:60,is1:60,in1:60},detailed);
  assert.ok(Math.abs(b.pointsKnown-4)<1e-12);assert.equal(b.knownCount,3);assert.equal(b.pending.length,18);
  eq(labProgress(check({},detailed)).target,55);
});

test('PAE aprueba directamente sin mínimo por certamen, a diferencia de Física regular',()=>{
  const v={...base(0,70,70),c1:20,c2:40,c3:90};
  const a=check(v);eq(a.exact.semester,58);assert.equal(a.status,'approved');assert.ok(a.exact.direct);
  assert.equal(a.recoveryTarget,null);assert.equal(a.exact.eligible,false);
  assert.ok(!a.exact.requirements.some(r=>r.label.includes('Cada certamen')));
  eq(check({...v,g:0}).exact.final,58);assert.equal(check({...v,g:0}).recoveryTarget,null);
  const regular=evaluate('physics',{...COURSES.physics.defaults,labMode:'official'},{...v,q5:70,t1:70,t2:70,t3:70,t4:70,t5:70});
  assert.equal(regular.reason,'global');assert.equal(regular.direct,false);
});

test('PAE: cortes exactos 49,5 y 54,5, sin redondear la pantalla',()=>{
  const v=base(),a=check(v);eq(a.exact.semester,49.5);eq(a.recoveryTarget.low,62);assert.equal(a.status,'recovery');
  const pass=check({...v,g:62});eq(pass.exact.final,54.5);assert.equal(pass.status,'approved');
  assert.equal(check({...v,g:61.99}).status,'impossible');eq(check({...v,g:61.99}).exact.final,49.5);
  assert.equal(check({...v,c1:'49.999999',g:100}).exact.reason,'presentation');
  const direct=base(50,67.5,55);eq(check(direct).exact.final,54.5);assert.equal(check(direct).recoveryTarget,null);
  const below=check({...direct,c1:'49.999999'});assert.equal(below.status,'recovery');eq(below.recoveryTarget.high,'54.51');
  assert.equal(check({...direct,g:0}).exact.direct,true);
});

test('Nota de laboratorio bajo 55 bloquea el Global. Al reprobar la nota se limita a 54',()=>{
  const a=check({...base(100,100,'54.999999'),g:100});assert.equal(a.exact.reason,'lab');eq(a.exact.final,54);
  assert.equal(a.recoveryTarget,null);assert.equal(a.status,'impossible');
  eq(check({...base(50,66.25,55),g:10}).exact.final,54);
  assert.equal(check({...base(),g:'49.999999'}).exact.reason,'global-failed');
});

test('PAE: asistencia separada y casos no resueltos condicionados',()=>{
  const auto={...official,alpha:'unknown'},v={...base(100,100,100),aClass:80,aHelp:80,aLab:100};
  assert.equal(check(v,auto).status,'approved');
  const mixed=check({...v,aHelp:79.99},auto);assert.equal(mixed.status,'conditional');assert.equal(mixed.exact,null);
  const half=check({...v,aClass:79,aHelp:79},auto);eq(half.exact.semester,50);eq(half.recoveryTarget.high,61.25);
  const unconfirmed=check({...v,aLab:'99.999999'},official);
  assert.equal(unconfirmed.status,'conditional');assert.ok(unconfirmed.attendanceBlocked);assert.equal(unconfirmed.recoveryTarget,null);
  assert.equal(unconfirmed.range,null);assert.equal(unconfirmed.guaranteed,false);
  assert.equal(check({...v,aLab:90,g:100},{...official,alpha:'0.5'}).exact,null);
  assert.equal(check({...v,aClass:77},official).status,'conditional');
  assert.equal(check(v,{...official,alpha:'0.5'}).status,'conditional');
  assert.equal(check({...v,aClass:77},{...official,alpha:'0.5'}).status,'recovery');
  assert.equal(check({...v,aHelp:101},auto).status,'invalid');
});

test('El Global justificado sustituye antes de evaluar el PS y puede bastar sin mezcla',()=>{
  const config={...official,justified:'c3'},v={...base(60,60,60),c3:100};
  const a=check(v,config);assert.equal(a.totalCount,7);assert.equal(a.status,'recovery');assert.equal(a.exact,null);eq(a.recoveryTarget.low,32.5);
  const b=check({...v,g:32.5},config);assert.equal(b.exact.replaced,'c3');eq(b.exact.final,54.5);assert.equal(b.exact.direct,true);
  assert.equal(check({...v,g:32.49},config).status,'impossible');
  const x={...v,c1:30,c2:30};eq(check(x,config).recoveryTarget.low,67.5);
  const e=check({...x,g:67.5},config).exact;eq(e.semester,49.5);eq(e.final,56.7);assert.equal(e.direct,false);
  assert.equal(check({...x,g:67.49},config).exact.eligible,false);
});

test('Certamen pendiente: dos metas distintas y tabla mixta, sin Global inventado',()=>{
  const v={...base(50,60,60),c1:40};delete v.c3;
  const a=check(v);eq(a.target.high,62.5);eq(a.presentationTarget,37.5);
  const s=stateFor(id,v,official),p=buildCases(id,s,false,{route:'recovery'});
  assert.equal(p.rows[0].possible,false);assert.match(p.rows[0].reason,/49,5/);
  eq(p.rows[1].required,61.25);eq(p.rows[2].required,55.25);
  assert.deepEqual(p.rows.slice(3).map(r=>r.noRecoveryNeeded),[true,true]);
  for(const row of p.rows.filter(r=>r.possible)){
    const change=applyCaseToCourse(s,row),after=analyze(id,change.course,true);
    assert.ok(after.exact.pass);eq(after.exact.final,row.final);assert.equal(after.hasG,!row.noRecoveryNeeded);
    assert.equal(change.course.grades.c3.real,'');
    const back=undoCaseForCourse(change.course,change.previous);
    assert.equal(back.scenario,false);assert.equal(back.grades.c3.sim,'');
  }
});

test('Si la aprobación directa es imposible, se puede calcular cuánto falta para llegar al Global',()=>{
  const a=check({c1:15,c2:30,q1:55,q2:55,q3:55,q4:55,nl:55});
  assert.equal(a.status,'recovery');assert.equal(a.target,null);eq(a.presentationTarget,92.5);
  assert.equal(check({c1:0,c2:0,q1:55,q2:55,q3:55,q4:55,nl:55}).status,'impossible');
});

test('La solicitud de Global por ausencia nunca ofrece omitirlo',()=>{
  const config={...official,justified:'c1'},v={...base(60,60,60)};delete v.q4;
  const p=buildCases(id,stateFor(id,v,config),false,{route:'direct'});
  assert.equal(p.route,'recovery');assert.ok(p.rows.every(r=>r.usesRecovery && r.replaced==='c1'));
  // At 80 or 100 the fourth control enters the best three. G can then be lower.
  assert.deepEqual(p.rows.map(r=>Number(r.required)),[32.5,32.5,32.5,25.84,19.17]);
});

test('Se mantienen los dos modos de laboratorio, asistencia e hipótesis al exportar y al migrar',()=>{
  const s=blankState();s.activeCourse=id;s.courses.physics.grades={c1:{real:'20',sim:'70'}};
  const pae=s.courses[id];pae.config.labMode='official';pae.scenario=true;pae.scenarioConfig={...detailed,justified:'c2'};
  pae.grades={ce7:{real:'0',sim:'10'},is5:{real:'59',sim:''},in2:{real:'',sim:'67'},nl:{real:'55',sim:''}};
  const next=validateState(JSON.parse(JSON.stringify(s)));assert.deepEqual(next,s);
  const old=structuredClone(s);old.ruleVersion='2026-2.4';delete old.courses[id];old.activeCourse='physics';
  const migrated=readState({getItem:()=>JSON.stringify(old)});
  assert.equal(migrated.state.activeCourse,'physics');assert.deepEqual(migrated.state.courses.physics,s.courses.physics);
  assert.deepEqual(migrated.state.courses[id].grades,{});assert.match(migrated.warning,/PAE/);
  for(const key of ['ce8','q5','t1','in3','is6'])assert.throws(()=>validateState({...s,courses:{[id]:{grades:{[key]:{real:90}}}}}),/evaluaciones desconocidas/);
});

test('PAE: comparación independiente con aritmética entera, incluidos descartes y ausencias',()=>{
  // PS in 1/3000 point units, with each input in hundredths. Derive as mean of
  // five contributions: three certámenes, top-three control mean, laboratory.
  let count=0;
  for(const c1 of [0,49,55,95]) for(const c2 of [30,50,80]) for(const c3 of [20,50,87])
  for(const nl of [54.99,55,70,100]) for(const last of [0,47.5,100]) for(const alpha of [1,0.5])
  for(const justified of ['none','c1','c2','c3']) for(const g of [null,0,32.5,49.99,50,62,100]){
    if(justified!=='none'&&g===null)continue;
    const cs={c1,c2,c3};if(justified!=='none')cs[justified]=g;
    const kept=[35,55,90,last].sort((a,b)=>a-b).slice(1).reduce((a,b)=>a+b,0);
    const ps=alpha*(6*(100*cs.c1+100*cs.c2+100*cs.c3+Math.round(100*nl))+2*Math.round(100*kept));
    const eligible=nl>=55 && ps>=148500 && ps<163500;
    const direct=nl>=55 && ps>=163500;
    const blend=3*ps+6000*Math.round((g??0)*100)/100;
    const pass=direct || (eligible && g!==null && g>=50 && blend>=817500);
    const nf=direct ? ps/3000 : eligible && g===null ? null : pass ? blend/15000 : Math.min(54,ps/3000);
    const e=evaluate(id,{...official,justified},{c1,c2,c3,nl,q1:35,q2:55,q3:90,q4:last},{alpha,recovery:g});
    assert.equal(e.pass,pass);assert.equal(e.direct,direct);assert.equal(e.eligible,eligible);
    assert.ok(Math.abs(Number(e.semester)*3000-ps)<1e-6);
    if(nf===null)assert.equal(e.final,null);else assert.ok(Math.abs(Number(e.final)-nf)<1e-8);
    count++;
  }
  assert.equal(count,21600);
});

test('La ficha reconoce la nota de laboratorio aun sin certámenes ni asistencia',()=>{
  const incomplete={...detailed,alpha:'unknown'};
  const requirement = grades => paeRequirements(labProgress(check(grades,incomplete)))[0];
  const passed=requirement(lab(80,20,60,80));
  assert.ok(passed.met);eq(passed.value,57.5);
  assert.equal(requirement(lab(80,20,60,69.99)).met,false);
  assert.equal(requirement(lab(80,20,60,null)).value,undefined);
  assert.equal(requirement(lab(80,20,60,'104')).met,undefined);
});

test('Cada nota pendiente en ambos modos conserva el resultado de la fila y la centésima mínima',()=>{
  let tables=0,rows=0,exempt=0,needed=0;
  for (const config of [detailed,official]) {
    const fields=modelFor(id,config).flatMap(group=>group.fields).filter(f=>f.kind==='grade');
    for (const first of fields) {
      const input=Object.fromEntries(fields.map(f=>[f.id,55]));
      delete input[first.id];
      const course=stateFor(id,input,config);
      const table=buildCases(id,course);
      assert.equal(table.route,'recovery');assert.equal(table.first.id,first.id);
      assert.equal(table.rows.length,5);tables++;
      for (const row of table.rows) {
        const values={...input,[first.id]:row.fixed};
        const before=check(values,config);
        assert.equal(row.possible,before.exact.direct||before.exact.eligible);
        if (!row.possible) continue;
        const change=applyCaseToCourse(course,row);
        const after=analyze(id,change.course,true);
        assert.equal(after.status,'approved');eq(after.exact.final,row.final);
        assert.equal(after.hasG,!before.exact.direct);
        if (before.exact.direct) {
          assert.ok(row.noRecoveryNeeded);assert.equal(row.hypotheses.g,undefined);exempt++;
        } else {
          const below=(Number(row.required)-0.01).toFixed(2);
          assert.equal(check({...values,g:below},config).exact.pass,false);
          eq(row.required,before.recoveryTarget.high);needed++;
        }
        rows++;
      }
    }
  }
  assert.equal(tables,29);assert.ok(rows>90&&exempt>0&&needed>0);
});

test('El PAE respeta un Global registrado con o sin justificación aunque quede una nota',()=>{
  const config={...official,justified:'c2'};
  const input={...base(60,60,60),g:32.5};delete input.q4;
  const s=stateFor(id,input,config), a=analyze(id,s);
  assert.ok(a.guaranteed);assert.equal(a.canSkipGlobal,false);
  const single=buildCases(id,s,false,{route:'recovery'});
  assert.match(single.reason,/Global ingresado/);
  delete input.c3;
  const multi=buildCases(id,stateFor(id,input,config),false,{route:'recovery'});
  for (const row of multi.rows.filter(r=>r.possible)) {
    assert.equal(row.hypotheses.g,undefined);
    assert.ok(check({...input,...row.hypotheses},config).exact.pass);
  }
  const normal={...base(60,60,60),g:0};delete normal.q4;
  assert.ok(check(normal).canSkipGlobal);
  // PS moves from 52 to 55. Crossing 54.5 switches from the blend to PS alone.
  const partial={...base(50,55,55),g:100};delete partial.q4;
  assert.equal(check(partial).canSkipGlobal,false);
  assert.ok(check(partial).guaranteed);
  assert.equal(check(partial).finalRange.low.eq(54.5),true);
});

test('El desarrollo explica el mínimo con notas, reemplazo y descartes del escenario activo',()=>{
  const render=(v,c=official)=>paeCalculationHTML(check(v,c),x=>Number(x).toFixed(2));
  const input={...base(50,60,60),c1:40};delete input.c3;
  const partial=render(input);
  assert.match(partial,/62.50 en certamen 3/);assert.match(partial,/≈ 54.50/);assert.match(partial,/Control 4 \(descartado\)/);
  assert.match(render({...input,c1:15,c2:30,nl:55,q1:55,q2:55,q3:55}),/alcanzas la presentación/);
  assert.match(render(base()),/G mínimo.*62.00/);
  assert.match(render(base(60,60,60),{...official,justified:'c3'}),/32.50 en el Global/);
  assert.match(render({...base(60,60,60),c1:30,c2:30},{...official,justified:'c3'}),/NF ≈.*56.70/);
  assert.doesNotMatch(render(input,{...official,alpha:'unknown'}),/cumples los requisitos/);
  assert.match(render({...base(),g:110}),/Corrige/);
});

test('Un supuesto inválido deja de afectar la comparación cuando ya no hay otras notas pendientes',()=>{
  const v={...base(50,60,60),c1:40};delete v.c3;
  const cases=buildCases(id,stateFor(id,v,official),false,{rest:'inválido'});
  assert.equal(cases.rows.length,5);
  delete v.q1;
  assert.equal(buildCases(id,stateFor(id,v,official),false,{route:'recovery',rest:'inválido'}).rows.length,0);
});
