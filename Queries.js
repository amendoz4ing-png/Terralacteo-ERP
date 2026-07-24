/**
 * ==========================================================
 * BUSCAR UN REGISTRO POR UN CAMPO
 * ==========================================================
 */

function buscarRegistro(nombreHoja, campo, valor){

  const datos = leerTabla(nombreHoja);

  const registro = datos.find(function(fila){

    return fila[campo] == valor;

  });

  if(!registro){

    throw new Error(

      "No se encontró el registro: " +

      valor +

      " en " +

      nombreHoja

    );

  }

  return registro;

}