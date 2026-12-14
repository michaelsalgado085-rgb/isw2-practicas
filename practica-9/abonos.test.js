const { calcularMoraConAbonos } = require('./abonos');

let fallidos = 0;

function test(nombre, fn) {
  try {
    fn();
    console.log('OK     ' + nombre);
  } catch (e) {
    fallidos++;
    console.log('FALLA  ' + nombre + ' -> ' + e.message);
  }
}

function assertEqual(actual, esperado) {
  if (actual !== esperado) {
    throw new Error('esperaba ' + esperado + ' pero obtuvo ' + actual);
  }
}

function lanzaError(fn) {
  try { fn(); return false; } catch (e) { return true; }
}

test('un abono parcial reduce el saldo antes de calcular la mora', () => {
  const resultado = calcularMoraConAbonos(200, [100], 5);
  assertEqual(resultado, 5);
});

test('varios abonos se suman antes de calcular la mora', () => {
  const resultado = calcularMoraConAbonos(200, [50, 50], 5);
  assertEqual(resultado, 5);
});

test('si los abonos liquidan el fiado no hay mora', () => {
  const resultado = calcularMoraConAbonos(200, [200], 5);
  assertEqual(resultado, 0);
});

test('lanza error cuando los abonos superan el monto', () => {
  const lanzo = lanzaError(() => calcularMoraConAbonos(100, [150], 5));
  assertEqual(lanzo, true);
});

test('lanza error cuando un abono es negativo', () => {
  const lanzo = lanzaError(() => calcularMoraConAbonos(100, [-10], 5));
  assertEqual(lanzo, true);
});

test('abonos decimales que suman exacto el monto no fallan', () => {
  const resultado = calcularMoraConAbonos(0.3, [0.1, 0.2], 5);
  assertEqual(resultado, 0);
});
console.log(fallidos === 0 ? '\nTodo verde' : '\n' + fallidos + ' test(s) fallaron');
process.exitCode = fallidos === 0 ? 0 : 1;