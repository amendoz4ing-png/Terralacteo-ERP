/**
 * ==========================================================
 * LEER TODOS LOS CONTROLES DEL HTML
 * ==========================================================
 */

function guardarFormulario(datos){

  switch(datos.modulo){

    case "Recepción":

  if (datos["ID Recepción"]) {

    actualizarRecepcion({
      idRecepcion: datos["ID Recepción"],
      productor: datos.Productor,
      litros: Number(datos.Litros),
      precio: Number(datos.Precio),
      numeroLote: datos.Lote || "",
      observaciones: datos.Observaciones || ""
    });

  } else {

    registrarRecepcion({
      productor: datos.Productor,
      litros: Number(datos.Litros),
      precio: Number(datos.Precio),
      numeroLote: datos.Lote || "",
      observaciones: datos.Observaciones || ""
    });

  }

  break;

    case "Compras":

      registrarCompra(datos);

      break;

    case "Producción":

  registrarProduccion({

  idTanque: datos["ID Tanque"],

  idProducto: datos["ID Producto"],

  litrosConsumidos: Number(datos["Litros Consumidos"]),

  kilosProducidos: Number(datos["Kilos Producidos"]),

  reprocesoUtilizado: Number(datos["Reproceso Utilizado"] || 0),

  unidadReprocesoUtilizado: datos["Unidad Reproceso Utilizado"] || "",

  cantidadReproceso: Number(datos["Cantidad Reproceso"] || 0),

  unidadReproceso: datos["Unidad Reproceso"] || "",

  mermaReal: Number(datos["Merma Real"] || 0),

  unidadMerma: datos["Unidad Merma"] || "",

  motivoMerma: datos["Motivo Merma"] || "",

  observaciones: datos["Observaciones"] || ""

});

  
    break;

    case "Despachos":

      registrarDespacho(datos);

      break;

    case "Pagos":

      registrarPago(datos);

      break;

    default:

      throw new Error("Módulo no implementado.");

  }

  return "OK";

}

/**
 * ==========================================================
 * ELIMINAR REGISTRO
 * ==========================================================
 */

function eliminarFormulario(modulo, id){

  switch(modulo){

    case "recepcion":

  eliminarRecepcion(id);

  break;

    default:

      throw new Error(
        "El módulo '" + modulo + "' aún no soporta eliminación."
      );

  }

  return "OK";

}