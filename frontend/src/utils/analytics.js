/**
 * ============================================================================
 * MÓDULO ALGORÍTMICO Y ESTADÍSTICO DE MERCADO (Integración Académica Semestral)
 * Adaptación directa en JavaScript ES6+ de los algoritmos desarrollados en
 * Python durante el semestre (`progra1/vectores.py`):
 *  - ordenacionSeleccion(lista)
 *  - promedio(lista)
 *  - mediana(lista)
 *  - desviacion(lista)
 * ============================================================================
 */

export function ordenacionSeleccion(lista) {
  const resultado = [...lista];
  for (let i = 0; i < resultado.length - 1; i++) {
    let indiceMenor = i;
    for (let j = i + 1; j < resultado.length; j++) {
      if (resultado[j] < resultado[indiceMenor]) {
        indiceMenor = j;
      }
    }
    const temp = resultado[i];
    resultado[i] = resultado[indiceMenor];
    resultado[indiceMenor] = temp;
  }
  return resultado;
}

export function promedio(lista) {
  if (!Array.isArray(lista) || lista.length === 0) return 0;
  const suma = lista.reduce((acc, val) => acc + Number(val || 0), 0);
  return suma / lista.length;
}

export function mediana(lista) {
  if (!Array.isArray(lista) || lista.length === 0) return 0;
  const ordenada = ordenacionSeleccion(lista.map((x) => Number(x || 0)));
  const medio = Math.floor(ordenada.length / 2);
  if (ordenada.length % 2 === 1) {
    return ordenada[medio];
  }
  return (ordenada[medio - 1] + ordenada[medio]) / 2;
}

export function desviacionEstandarMuestral(lista) {
  if (!Array.isArray(lista) || lista.length < 2) return 0;
  const media = promedio(lista);
  const sumaCuadrados = lista.reduce((acc, val) => acc + (Number(val) - media) ** 2, 0);
  return Math.sqrt(sumaCuadrados / (lista.length - 1));
}

export function calcularEstadisticasMercado(venues = []) {
  const precios = venues.map((v) => Number(v.basePriceBs || 0)).filter((p) => p > 0);
  const capacidades = venues.map((v) => Number(v.maxCapacity || 0)).filter((c) => c > 0);

  return {
    totalSalones: venues.length,
    precioPromedioBs: Math.round(promedio(precios)),
    precioMedianaBs: Math.round(mediana(precios)),
    precioDesviacionBs: Math.round(desviacionEstandarMuestral(precios)),
    precioMinimoBs: precios.length ? ordenacionSeleccion(precios)[0] : 0,
    precioMaximoBs: precios.length ? ordenacionSeleccion(precios)[precios.length - 1] : 0,
    capacidadPromedio: Math.round(promedio(capacidades)),
    capacidadMediana: Math.round(mediana(capacidades))
  };
}
