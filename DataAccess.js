/**
 * ==========================================================
 * DATA ACCESS LAYER (DAL)
 * ERP TERRALÁCTEO
 * ==========================================================
 */

/**
 * Devuelve los encabezados de una hoja.
 */






/**
 * Devuelve toda la tabla como objetos.
 */
/**
 * ==========================================================
 * DATA ACCESS LAYER (DAL)
 * ERP TERRALÁCTEO
 * ==========================================================
 */

/**
 * Devuelve los encabezados de una hoja.
 */
function obtenerEncabezados(nombreHoja){

  const hoja = getSheet(nombreHoja);

  return hoja.getRange(1,1,1,hoja.getLastColumn()).getValues()[0];

}


/**
 * Devuelve el índice de una columna según su encabezado.
 */
function obtenerIndiceColumna(nombreHoja,nombreColumna){

  const encabezados = obtenerEncabezados(nombreHoja);

  const indice = encabezados.indexOf(nombreColumna);

  if(indice==-1){

    throw new Error(
      "La columna '"+nombreColumna+
      "' no existe en '"+nombreHoja+"'"
    );

  }

  return indice;

}


/**
 * Devuelve toda la tabla como objetos.
 */
/**
 * ==========================================================
 * DATA ACCESS LAYER (DAL)
 * ERP TERRALÁCTEO
 * ==========================================================
 */





/**
 * Devuelve toda la tabla como objetos.
 */
function leerTabla(nombreHoja){

  Logger.log("==================================");
  Logger.log("ENTRÓ A leerTabla");
  Logger.log("Hoja: " + nombreHoja);

  try{

    const hoja = getSheet(nombreHoja);

    Logger.log("Hoja obtenida: " + hoja.getName());

    const datos = hoja.getDataRange().getValues();

    Logger.log("Filas: " + datos.length);

    if(datos.length < 2){
      Logger.log("No hay registros");
      return [];
    }

    const encabezados = datos[0];

    const resultado = [];

    for(let i = 1; i < datos.length; i++){

      const fila = {};

      encabezados.forEach(function(columna,index){

        let valor = datos[i][index];

        // Convertir fechas a texto
        if(valor instanceof Date){

          valor = Utilities.formatDate(
            valor,
            Session.getScriptTimeZone(),
            "yyyy-MM-dd HH:mm:ss"
          );

        }

        fila[columna] = valor;

      });

      resultado.push(fila);

    }

    Logger.log("Objetos creados: " + resultado.length);

    return JSON.parse(JSON.stringify(resultado));

  }catch(e){

    Logger.log("ERROR EN leerTabla");
    Logger.log(e);

    throw e;

  }

}
function obtenerCatalogos() {

    return {

        proveedores: leerTabla("04_Proveedores"),

        clientes: leerTabla("05_Clientes"),

        productos: leerTabla("01_Productos")

    };

}



function probarDAL(){

  const hoja = getSheet("01_Productos");

  Logger.log(hoja.getLastColumn());

}

