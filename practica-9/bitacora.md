# Bitácora · Práctica 9 · Sesión agéntica documentada

**Feature:** abonos parciales que reducen el saldo antes de calcular la mora (`calcularMoraConAbonos`), sobre la calculadora de fiados de la P4.
**Asistente usado:** Claude (chat). Prompts completos en `prompts.txt`.

## 1. Tests primero (M4)
Escribí 5 tests que definen el contrato antes de pedir código (commit `34af32d`, antes del código en `f185f63`). Cubren: un abono, varios abonos, abono que liquida el fiado, abonos mayores al monto y abono negativo.

## 2. Prompts clave
- Prompt 1: pedí implementar `calcularMoraConAbonos` para pasar mis tests sin modificarlos, reutilizando `calcularMora`, sin dependencias nuevas y devolviendo solo el código.
- Prompt 2: pedí una implementación alternativa con otro enfoque para compararla.

## 3. Qué propuso la IA
Versión A (la que usé): valida que `abonos` sea un arreglo de números >= 0, los suma con `reduce`, lanza error si superan el monto y llama a `calcularMora(monto - totalAbonado, dias)`.

Versión B (alternativa): un bucle que resta cada abono y valida uno por uno.

```js
function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  let saldo = monto;
  for (const abono of abonos) {
    if (typeof abono !== 'number' || Number.isNaN(abono) || abono < 0) {
      throw new Error('Abonos invalidos');
    }
    saldo -= abono;
    if (saldo < 0) throw new Error('Los abonos superan el monto');
  }
  return calcularMora(saldo, diasVencidos);
}
```

## 4. Mi crítica del diff

1. **Corregí (principios 6 y 12):** la IA hizo pasar mis 5 tests, pero con decimales falla: `0.1 + 0.2` da `0.30000000000000004`, así que `calcularMoraConAbonos(0.3, [0.1, 0.2], 5)` lanzaba "Los abonos superan el monto" siendo un abono exacto. Sin red de seguridad no se cambia: primero escribí el test que falla (`d135433`) y después arreglé el código para trabajar en centavos (`fb0cea5`). La IA propone, yo dispongo.
2. **Acepté (principios 4 y 2):** reutiliza `calcularMora` de la P4 en vez de copiar la lógica de la tasa del 5%. Si la tasa cambia, se cambia en un solo lugar, y la función nueva solo se encarga del saldo.
3. **Rechacé la alternativa B (principios 1 y 2):** no revisa si `abonos` es un arreglo, así que con un valor que no lo es lanza un `TypeError` confuso, y mezcla validar con restar dentro del mismo bucle. Prefiero la versión A: la validación está separada y el error es claro. Reconozco que B es más corta (principio 5), pero no compensa perder claridad.
4. **Comenté el porqué (principio 3):** agregué un comentario en el código que explica por qué se usa centavos (`0.1 + 0.2 !== 0.3`), para que nadie lo "simplifique" y reintroduzca el bug.
5. **Observación sobre los tests (principio 6):** cuando corrí los tests sin implementación, los dos tests de "lanza error" salieron OK por la razón equivocada (la función no existía y por eso lanzaba). Un test verde no sirve si no lo vi fallar antes por el motivo correcto. Pendiente que dejo anotado: con un monto negativo y sin abonos el mensaje dice "los abonos superan el monto", que confunde; no lo arreglé porque no está en el contrato (principio 5, YAGNI), pero habría que cubrirlo.

## 5. Evidencia
Suite verde (6 tests) y CI incluyendo `practica-9`. Historial de commits: tests (`34af32d`) → código (`f185f63`) → test de decimales en rojo (`d135433`) → fix (`fb0cea5`).