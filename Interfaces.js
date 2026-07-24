/**
 * ==========================================================
 * OBTENER FORMULARIO DINÁMICO
 * ==========================================================
 */

function obtenerFormulario(modulo){

  const datos = leerTabla(ERP.SHEETS.INTERFACES);

  Logger.log(datos);

  const resultado = datos.filter(function(f){
    return f.Modulo == modulo;
  });

  Logger.log(resultado);

  return resultado;

}