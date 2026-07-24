/**
 * ==========================================================
 * CASO DE USO
 * REGISTRAR RECEPCIÓN
 * ==========================================================
 */

function registrarRecepcion(datos){

  validarRecepcion(datos);

  const recepcion = crearRecepcion(datos);

  guardarRegistro(
    ERP.SHEETS.RECEPCION_LECHE,
    recepcion
  );

  const movimiento = crearMovimientoRecepcion(recepcion);

  registrarMovimientoInventario(movimiento);

actualizarInventarioInsumo(
  movimiento.ID_Insumo
);

actualizarCostoInsumo(
  movimiento.ID_Insumo,
  movimiento.Costo_Unitario
);

registrarCuentaPorPagar(recepcion);

  Logger.log(recepcion);

  Logger.log(movimiento);

}

/**
 * ==========================================================
 * ACTUALIZAR RECEPCIÓN
 * ==========================================================
 */

function actualizarRecepcion(datos){

  validarRecepcion(datos);

  const litros = Number(datos.litros);

  const precio = Number(datos.precio);

  actualizarCampo(

    ERP.SHEETS.RECEPCION_LECHE,

    "ID_Recepcion",

    datos.idRecepcion,

    {

      ID_Proveedor: datos.productor,

      Numero_Lote_Proveedor: datos.numeroLote || "",

      Cantidad_Recibida: litros,

      Precio_Unitario: precio,

      Total_Compra: litros * precio,

      Observaciones: datos.observaciones || ""

    }

  );

}

/**
 * ==========================================================
 * ELIMINAR RECEPCIÓN
 * ==========================================================
 */

function eliminarRecepcion(idRecepcion){

  const recepciones = leerTabla(
    ERP.SHEETS.RECEPCION_LECHE
  );

  const recepcion = recepciones.find(r =>
    r.ID_Recepcion == idRecepcion
  );

  if(!recepcion){

    throw new Error(
      "No se encontró la recepción."
    );

  }

  if(recepcion.Estado_Recepcion !== "PENDIENTE"){

    throw new Error(
      "La recepción no puede eliminarse porque ya fue procesada."
    );

  }

  eliminarRegistros(
    ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
    "ID_Referencia",
    idRecepcion
);
  eliminarRegistro(

    ERP.SHEETS.CUENTAS_PAGAR,

    "ID_Recepcion",

    idRecepcion

  );

  eliminarRegistro(

    ERP.SHEETS.RECEPCION_LECHE,

    "ID_Recepcion",

    idRecepcion

  );

}

function crearRecepcion(datos){

  const idRecepcion = generarID("REC");

  const lote = generarLote();

  const litros = Number(datos.litros);

  const precio = Number(datos.precio);

  Logger.log(datos);
Logger.log("Litros: " + datos.litros);
Logger.log("Precio: " + datos.precio);
Logger.log("Total: " + (Number(datos.litros) * Number(datos.precio)));

  return {

    ID_Recepcion: idRecepcion,

    Numero_Lote_Interno: lote,

    Fecha: new Date(),

    Hora: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    ID_Proveedor: datos.productor,

    Numero_Lote_Proveedor: datos.numeroLote || "",

    Cantidad_Recibida: litros,

    Unidad: "L",

    Precio_Unitario: precio,

    Total_Compra: litros * precio,

    Estado_Recepcion: "PENDIENTE",

    Observaciones: datos.observaciones || ""

  };

}

/**
 * ==========================================================
 * CREAR MOVIMIENTO DE INVENTARIO
 * RECEPCIÓN DE LECHE
 * ==========================================================
 */

function crearMovimientoRecepcion(recepcion){

  const idMovimiento = generarID("MOV");

  return {

    ID_Movimiento: idMovimiento,

    Fecha: recepcion.Fecha,

    Hora: recepcion.Hora,

    Tipo_Movimiento: "ENTRADA",

    Categoria_Movimiento: "RECEPCION_LECHE",

    ID_Referencia: recepcion.ID_Recepcion,

    ID_Producto: "",

    ID_Insumo: ERP.INSUMOS.LECHE_CRUDA,

    ID_Lote_Produccion: recepcion.Numero_Lote_Interno,

    Cantidad: recepcion.Cantidad_Recibida,

    Unidad: recepcion.Unidad,

    Costo_Unitario: recepcion.Precio_Unitario,

    Costo_Total: recepcion.Total_Compra,

    Origen: "PRODUCTOR",

    Destino: "ALMACEN_LECHE",

    Responsable: Session.getActiveUser().getEmail(),

    Observaciones: recepcion.Observaciones

  };

}



function probarRegistroRecepcion(){

  registrarRecepcion({

    productor:"PROV-0005",

    litros:250,

    precio:0.58,

    numeroLote:"",

    observaciones:""

  });

}

/**
 * ==========================================================
 * REGISTRAR CUENTA POR PAGAR DE LA RECEPCIÓN
 * ==========================================================
 */

function registrarCuentaPorPagar(recepcion){

  guardarRegistro(

    ERP.SHEETS.CUENTAS_PAGAR,

    {

      ID_CxP: generarID("CP"),

      ID_Compra: recepcion.ID_Recepcion,

      ID_Proveedor: recepcion.ID_Proveedor,

      Fecha_Registro: recepcion.Fecha,

      Fecha_Vencimiento: obtenerFechaPagoSemanal(recepcion.Fecha),

      Valor_Inicial: recepcion.Total_Compra,

      Saldo_Pendiente: recepcion.Total_Compra,

      Estado: "PENDIENTE",

      Condicion_Pago: "SEMANAL",

      Dias_Credito: 7,

      Ultimo_Pago: "",

      Observaciones: "Recepción de leche",

      ID_Recepcion: recepcion.ID_Recepcion

    }

  );

}

/**
 * ==========================================================
 * CALCULAR FECHA DE PAGO SEMANAL
 * ==========================================================
 */

function obtenerFechaPagoSemanal(fecha){

  const vencimiento = new Date(fecha);

  const dia = vencimiento.getDay();

  // Domingo = 0
  // Lunes = 1
  // ...
  // Sábado = 6

  const diasHastaSabado = dia === 6 ? 0 : 6 - dia;

  vencimiento.setDate(
    vencimiento.getDate() + diasHastaSabado
  );

  return vencimiento;

}