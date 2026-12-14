const { calcularMora } = require('../practica-4/fiados');

// Se trabaja en centavos: con decimales 0.1 + 0.2 !== 0.3
const aCentavos = (valor) => Math.round(valor * 100);

function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  const abonosValidos = Array.isArray(abonos) &&
    abonos.every((a) => typeof a === 'number' && !Number.isNaN(a) && a >= 0);
  if (!abonosValidos) {
    throw new Error('Abonos invalidos');
  }

  const totalAbonado = abonos.reduce((suma, a) => suma + aCentavos(a), 0);
  const saldo = aCentavos(monto) - totalAbonado;
  if (saldo < 0) {
    throw new Error('Los abonos superan el monto');
  }

  return calcularMora(saldo / 100, diasVencidos);
}

module.exports = { calcularMoraConAbonos };