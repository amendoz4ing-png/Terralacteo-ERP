/**
 * ==========================================================
 * MOTOR DE IDs
 * ERP TERRALÁCTEO
 * ==========================================================
 */

/**
 * Genera un nuevo ID
 * Ejemplo:
 * generarID("PT")
 * devuelve PT0013
 */
/**
 * Genera un nuevo ID y actualiza la secuencia
 */
function generarID(prefijo){

  const secuencia = buscarSecuencia(prefijo);

  const hoja = getSheet("47_Secuencias");

  const fila = secuencia.fila;

  const ultimoNumero = Number(secuencia.datos[2]);

  const longitud = Number(secuencia.datos[3]);

  const nuevoNumero = ultimoNumero + 1;

  hoja.getRange(fila,3).setValue(nuevoNumero);

  const consecutivo = String(nuevoNumero).padStart(longitud,"0");

  return prefijo + consecutivo;

}

/**
 * Busca la fila del prefijo
 */
function buscarSecuencia(prefijo){

  const hoja = getSheet("47_Secuencias");

  const datos = hoja.getDataRange().getValues();

  for(let i=1;i<datos.length;i++){

    if(datos[i][0]==prefijo){

      return {
        fila:i+1,
        datos:datos[i]
      };

    }

  }

  throw new Error("No existe el prefijo "+prefijo);

}

/**
 * ==========================================================
 * GENERAR LOTE
 * ==========================================================
 */

function generarLote(){

  const consecutivo = generarID("LOT");

  const fecha = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyyMMdd"
  );

  return fecha + "-" + consecutivo;

}
