const { calcularMora } = require('../practica-4/fiados');

function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  const abonosValidos = Array.isArray(abonos) &&
    abonos.every((a) => typeof a === 'number' && !Number.isNaN(a) && a >= 0);
  if (!abonosValidos) {
    throw new Error('Abonos invalidos');
  }

  const totalAbonado = abonos.reduce((suma, a) => suma + a, 0);
  if (totalAbonado > monto) {
    throw new Error('Los abonos superan el monto');
  }

  return calcularMora(monto - totalAbonado, diasVencidos);
}

module.exports = { calcularMoraConAbonos };