/**
 * ==========================================================
 * MOTOR DE PERSISTENCIA
 * ERP TERRALÁCTEO
 * ==========================================================
 */

/**
 * Inserta un registro al final de una tabla
 */

function insertarRegistro(nombreHoja,fila){

  const hoja = getSheet(nombreHoja);

  hoja.appendRow(fila);

}

/**
 * Obtiene todos los registros de una hoja
 */

function obtenerRegistros(nombreHoja){

  return getSheet(nombreHoja)

      .getDataRange()

      .getValues();

}

/**
 * Busca un registro por ID
 */

function buscarPorID(nombreHoja,id){

  const datos = obtenerRegistros(nombreHoja);

  for(let i=1;i<datos.length;i++){

    if(datos[i][0]==id){

      return datos[i];

    }

  }

  return null;

}

/**
 * ==========================================================
 * GUARDAR REGISTRO
 * ==========================================================
 */

function guardarRegistro(nombreHoja,objeto){

  const hoja = getSheet(nombreHoja);

  const encabezados = obtenerEncabezados(nombreHoja);

  Logger.log(nombreHoja);
  Logger.log(encabezados);
  Logger.log(objeto);

  const fila=[];

  encabezados.forEach(function(columna){

      fila.push(objeto[columna] ?? "");

  });

  Logger.log(fila);

  hoja.appendRow(fila);

}

/**
 * ==========================================================
 * ACTUALIZAR UN REGISTRO
 * ==========================================================
 */

function actualizarCampo(nombreHoja, campoBusqueda, valorBusqueda, cambios){

  const hoja = SpreadsheetApp.getActiveSpreadsheet()
      .getSheetByName(nombreHoja);

  const datos = hoja.getDataRange().getValues();

  const encabezados = datos[0];

  for(let i = 1; i < datos.length; i++){

    const fila = datos[i];

    const registro = {};

    encabezados.forEach(function(c,j){

      registro[c] = fila[j];

    });

    if(registro[campoBusqueda] == valorBusqueda){

      Object.keys(cambios).forEach(function(campo){

        const indice = encabezados.indexOf(campo);

        if(indice >= 0){

          hoja.getRange(i+1, indice+1)

              .setValue(cambios[campo]);

        }

      });

      return;

    }

  }

  throw new Error(

    "No se encontró el registro " +

    valorBusqueda +

    " en " +

    nombreHoja

  );

}


/**
 * ==========================================================
 * ELIMINAR UN REGISTRO
 * ==========================================================
 */

function eliminarRegistro(nombreHoja, campoBusqueda, valorBusqueda){

  const hoja = getSheet(nombreHoja);

  const datos = hoja.getDataRange().getValues();

  const encabezados = datos[0];

  const indiceBusqueda = encabezados.indexOf(campoBusqueda);

  if(indiceBusqueda < 0){

    throw new Error(
      "La columna '" + campoBusqueda + "' no existe."
    );

  }

  for(let i = 1; i < datos.length; i++){

    if(datos[i][indiceBusqueda] == valorBusqueda){

      hoja.deleteRow(i + 1);

      return true;

    }

  }

  throw new Error(
    "No se encontró el registro " + valorBusqueda
  );

}

/**
 * ==========================================================
 * ELIMINAR VARIOS REGISTROS
 * ==========================================================
 */

function eliminarRegistros(nombreHoja, campoBusqueda, valorBusqueda){

  const hoja = getSheet(nombreHoja);

  const datos = hoja.getDataRange().getValues();

  const encabezados = datos[0];

  const indiceBusqueda = encabezados.indexOf(campoBusqueda);

  if(indiceBusqueda < 0){

    throw new Error(
      "La columna '" + campoBusqueda + "' no existe."
    );

  }

  let eliminados = 0;

  // recorrer desde abajo hacia arriba
  for(let i = datos.length - 1; i >= 1; i--){

    if(datos[i][indiceBusqueda] == valorBusqueda){

      hoja.deleteRow(i + 1);

      eliminados++;

    }

  }

  return eliminados;

}

