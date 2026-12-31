# FIS11125-PAE · Física General Mecánica 2026–2027

La calculadora `fis11125-pae` mantiene sus propias notas, simulaciones, asistencia y calendario. No migra datos desde Física regular. Fuentes leídas el 30 de diciembre de 2026.

| Documento | Información utilizada |
| --- | --- |
| Reglas FIS111 PAE26-27 VF.pdf, pp. 1–2, IV–VI | Evaluaciones, fechas, asistencia, promedio semestral, Global y sustitución justificada |
| Reglas_FIS111L_PAE.pdf, pp. 1–2 | Asistencia, notas de laboratorio, descuentos, plazos y ausencia de recuperativo |
| Programación_FIS11125_PAE_VF.pdf, p. 1 | Calendario de cátedra y fecha de notas en SIGA |
| Tabla de laboratorio recibida con los PDF, image(5).png | Siete experiencias, tipo de informe, grupos, módulos y salas |

**Cortes confirmados por el responsable del proyecto el 30/12/2026 para el PAE.** El PDF dice 55 y 50. Se usan 54,5 para el PS de aprobación directa y la nota final de la vía Global, y 49,5 para presentación. Se conservan literalmente NL ≥ 55 y CeG ≥ 50 en la combinación. No se redondean notas intermedias.

## Fórmulas y orden de evaluación

- PCe es el promedio simple de los tres certámenes. Cada uno aporta 20 % antes de aplicar α. No se exige una nota mínima por certamen.
- PCo es el promedio de los tres mejores de cuatro controles. Aporta 20 %. No hay tareas.
- NL = (promedio conjunto de 5 IS y 7 CE + promedio de 2 IN) / 2. Cada IS o CE pesa 1/24 de NL y cada IN pesa 1/4. La planilla de un IN es un requisito de entrega, sin nota adicional identificada en la tabla. Como alternativa se puede ingresar NL final oficial.
- PS = α × [0,8 × (0,75 × PCe + 0,25 × PCo) + 0,2 × NL] = α × (0,6 × PCe + 0,2 × PCo + 0,2 × NL).
- Con NL ≥ 55 y PS ≥ 54,5, NF = PS. No hay Global voluntario. Un Global ingresado que no corresponde no entra en la nota.
- NL < 55 o PS < 49,5 bloquean el Global ordinario. Se reprueba con NF = mín(PS, 54).
- Con NL ≥ 55 y 49,5 ≤ PS < 54,5 corresponde Global. Se exige G ≥ 50 y 0,60 × PS + 0,40 × G ≥ 54,5. Si aprueba, NF es esa combinación. Si falla, NF = mín(PS, 54). Para PS fijo, el mínimo suficiente es máx(50, (54,5 − 0,6 × PS) / 0,4), elevado a centésimas.
- Con una ausencia justificada, G sustituye primero al certamen ausente. Se recalcula PS y se aplican las reglas anteriores en orden, usando el mismo G si toca combinar. Si la sustitución basta para aprobar, no se exige G ≥ 50 adicional. En esta rama PS varía con G y no sirve la fórmula de PS fijo. La condición de aprobación es monótona, aun cuando el valor de NF pueda cambiar de rama. Las ausencias múltiples requieren resolución docente.
- La asistencia se evalúa por separado para clases (80 %), ayudantías (80 %) y laboratorio (100 %). Ambos textos llaman α a sus factores y no explican cómo combinarlos, ni resuelven el caso mixto de cátedra. No se multiplican factores. Se puede declarar cumplimiento de las tres exigencias o ingresar un factor efectivo confirmado con el laboratorio habilitado. Con porcentajes suficientes se infiere α = 1. Con ambos porcentajes de cátedra bajo 80 y laboratorio completo se infiere α = 0,5. Si falta confirmar, las proyecciones son condicionales. Con laboratorio bajo 100 % se requiere resolución docente antes de certificar aprobación, incluso si las notas alcanzan. El documento de laboratorio indica α = 0,5 para esa inasistencia y exige asistencia total. No hay laboratorio recuperativo.
- Una ausencia de laboratorio se justifica en SIGA y AULA dentro de cinco días hábiles. Se revisa una nota dentro de los dos días posteriores a su publicación. Un atraso al CE, no integrarse al grupo o entregar fuera de plazo tiene las consecuencias indicadas en el reglamento. Un IN sin la planilla requerida descuenta 40 puntos. Se ingresan las notas oficiales con sanciones ya aplicadas. No se convierte un vacío en cero.

La programación general marca además espacios de laboratorio el 21 y el 28 de diciembre y el 19 de enero, y no marca el 18 de enero como laboratorio. Para las **experiencias evaluadas** se sigue la tabla específica, que identifica la última el 18 de enero. Las dos filas por experiencia corresponden a grupos distintos, sin duplicar notas. AULA comunica los cambios.

## Comprobaciones manuales

| Datos | Resultado derivado |
| --- | --- |
| C = 20, 40, 90, PCo = NL = 70, α = 1 | PS = 58, aprueba directamente pese a dos certámenes bajos |
| C = 50, 50, 50, PCo = 42,5, NL = 55, α = 1 | PS = 49,5 y G = 62 da NF = 54,5. Con 61,99 falla |
| C = 50, 50, 50, PCo = 67,5, NL = 55, α = 1 | PS = 54,5, no necesita Global |
| C1 = 40, C2 = 50, PCo = NL = 60, α = 1 | C3 = 20 no habilita Global, 40 exige 61,25, 60 exige 55,25, 80 y 100 aprueban directamente |
| 5 IS de 80, 7 CE de 20, IN de 60 y 80 | Promedio conjunto = 45, promedio IN = 70 y NL = 57,5. Si falta el segundo IN, se necesita 70 para NL = 55 |
| C1 = C2 = 60, C3 justificado, PCo = NL = 60, α = 1 | PS = 48 + 0,2G. Con G = 32,5 llega a 54,5 mediante sustitución |
| C1 = C2 = 30, C3 justificado, PCo = NL = 60, α = 1 | PS = 36 + 0,2G. Se requiere G ≥ 67,5 para habilitar la combinación y con ese valor NF = 56,7 |
| Todas las notas 100, α = 0,5 y asistencia de laboratorio completa | PS = 50. Se necesita G = 61,25. La asistencia de laboratorio no se penaliza dos veces |

## Identificación de los insumos

Huellas SHA-256 en el orden de la tabla de fuentes, sin publicar los originales.

- `07e17416db72634643c176683b62be6d272327d908c05e50e3ded046d76d07c7`
- `c96b9dc3f9efc228dab57579478ab998c9ee37ecf9e9cd26c133b4edada206b6`
- `401ec6392331480ad32f1da47bff07d50bdf6f86a871b1ebee713a76b37cbce8`
- `6c65afa34faf730efc750d6f93f23beb2d0fa9333dfef6b006777c266e9164e9`
