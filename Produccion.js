/**
 * ==========================================================
 * CASO DE USO
 * REGISTRAR PRODUCCIÓN
 * ==========================================================
 */

function registrarProduccion(datos){

  validarProduccion(datos);

const receta = obtenerRecetaProducto(
    datos.idProducto
);

datos.idReceta = receta.ID_Receta;

const produccion = crearProduccion(datos);
Logger.log(
  JSON.stringify(produccion, null, 2)
);

guardarRegistro(

    ERP.SHEETS.PRODUCCION,

    produccion

);

// =======================================
// Consumir reproceso antes de la producción
// =======================================

if (produccion.Cantidad_Reproceso_Utilizado > 0) {

    consumirReproceso(
        produccion,
        produccion.Cantidad_Reproceso_Utilizado
    );

}

consumirLecheTanque(
    produccion
);

consumirInsumosProduccion(
    produccion
);


  crearProductoTerminado(
    produccion
);

registrarEntradaProductoTerminado(
    produccion
);

// Registrar movimientos adicionales
registrarReproceso(
    produccion
);

registrarMerma(
    produccion
);

cerrarProduccion(
    produccion.ID_Lote_Produccion
);

} // <-- ESTE CORCHETE FALTABA

/**
 * ==========================================================
 * CREAR PRODUCCIÓN
 * ==========================================================
 */

function crearProduccion(datos){

  return {

    ID_Lote_Produccion: generarID("LOT"),

    ID_Tanque: datos.idTanque,

    Fecha_Produccion: new Date(),

    ID_Producto: datos.idProducto,

    ID_Receta: datos.idReceta,

    Litros_Consumidos: datos.litrosConsumidos,

    Kilos_Producidos: datos.kilosProducidos,

    // ===== NUEVOS CAMPOS =====

// ===== REPROCESO UTILIZADO =====

Cantidad_Reproceso_Utilizado: Number(
    datos.reprocesoUtilizado || 0
),

Unidad_Reproceso_Utilizado:
    datos.unidadReprocesoUtilizado || "kg",

// ===== REPROCESO GENERADO =====

Cantidad_Reproceso: Number(
    datos.cantidadReproceso || 0
),

Unidad_Reproceso:
    datos.unidadReproceso || "kg",

// ===== MERMA =====

Merma_Real: Number(
    datos.mermaReal || 0
),

Unidad_Merma:
    datos.unidadMerma || "kg",

Motivo_Merma:
    datos.motivoMerma || "",

    // =========================

    Responsable: Session.getActiveUser().getEmail(),

    Fecha_Inicio: new Date(),

    Hora_Inicio: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    Estado_Produccion: "EN_PROCESO",

    Observaciones: datos.observaciones || ""

  };


}

/**
 * ==========================================================
 * CONSUMIR LECHE DEL TANQUE
 * ==========================================================
 */

function consumirLecheTanque(produccion){

  const movimiento = {

    ID_Movimiento: generarID("MOV"),

    Fecha: new Date(),

    Hora: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    Tipo_Movimiento: "SALIDA",

    Categoria_Movimiento: "CONSUMO_LECHE",

    ID_Referencia: produccion.ID_Lote_Produccion,

    ID_Producto: "",

    ID_Insumo: "LECHE",

    ID_Tanque: produccion.ID_Tanque,

    ID_Lote_Produccion: produccion.ID_Lote_Produccion,

    Cantidad: produccion.Litros_Consumidos,

    Unidad: "L",

    Costo_Unitario: obtenerCostoInsumo("INS0001"),

Costo_Total:
    produccion.Litros_Consumidos *
    obtenerCostoInsumo("INS0001"),

    Origen: produccion.ID_Tanque,

    Destino: "PRODUCCION",

    Responsable: Session.getActiveUser().getEmail(),

    Observaciones: "Consumo de leche para producción"

  };

  guardarRegistro(
    ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
    movimiento
  );

}


function consumirInsumosProduccion(produccion){

  const detalle = leerDetalleReceta(

      produccion.ID_Receta

  );

  const receta = buscarRegistro(
    ERP.SHEETS.RECETAS,
    "ID_Receta",
    produccion.ID_Receta
);



const factor =
    produccion.Litros_Consumidos /
    receta.Cantidad_Base;

  detalle.forEach(function(item){

      const consumo = {

      ID_Consumo: generarID("CON"),

      ID_Lote_Produccion: produccion.ID_Lote_Produccion,

      Item: item.Orden,

      Tipo_Origen: item.Tipo,

      ID_Origen: produccion.ID_Receta,

      ID_Insumo: item.ID_Insumo,

      Cantidad_Consumida: item.Cantidad * factor,

      Unidad_Consumo: item.Unidad,

      Costo_Unitario: obtenerCostoInsumo(item.ID_Insumo),

      Costo_Total:
          (item.Cantidad * factor) *
          obtenerCostoInsumo(item.ID_Insumo),

      Observaciones: item.Observaciones

    };

      guardarRegistro(

          ERP.SHEETS.PRODUCCION_CONSUMOS,

          consumo

      );

      const movimiento = {

        ID_Movimiento: generarID("MOV"),

        Fecha: new Date(),

        Hora: Utilities.formatDate(
            new Date(),
            Session.getScriptTimeZone(),
            "HH:mm:ss"
        ),

        Tipo_Movimiento: "SALIDA",

        Categoria_Movimiento: "CONSUMO_PRODUCCION",

        ID_Referencia: produccion.ID_Lote_Produccion,

        ID_Producto: "",

        ID_Insumo: item.ID_Insumo,

        ID_Lote_Produccion: produccion.ID_Lote_Produccion,

        Cantidad: item.Cantidad * factor,

        Unidad: item.Unidad,

        Costo_Unitario:
            obtenerCostoInsumo(item.ID_Insumo),

        Costo_Total:
            (item.Cantidad * factor) *
            obtenerCostoInsumo(item.ID_Insumo),

        Origen: "ALMACEN_INSUMOS",

        Destino: "PRODUCCION",

        Responsable: Session.getActiveUser().getEmail(),

        Observaciones: item.Observaciones

    };


      guardarRegistro(

          ERP.SHEETS.MOVIMIENTOS_INVENTARIO,

          movimiento

      );

  });

  actualizarInventarioInsumo("INS0001");

}

/**
 * ==========================================================
 * CALCULAR COSTO TOTAL DE UNA PRODUCCIÓN
 * ==========================================================
 */

function calcularCostoProduccion(idLoteProduccion){

  const movimientos = leerTabla(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO
  );

  let costoTotal = 0;

  movimientos.forEach(function(m){

      if(
          m.ID_Lote_Produccion === idLoteProduccion &&
          m.Tipo_Movimiento === "SALIDA"
      ){

          costoTotal += Number(m.Costo_Total || 0);

      }

  });

  return costoTotal;

}

function crearProductoTerminado(produccion){

  const costoTotal = calcularCostoProduccion(
      produccion.ID_Lote_Produccion
  );

  const inventarioPT = {

      ID_Inventario_PT:
          generarID("IPT"),

      ID_Producto:
          produccion.ID_Producto,

      ID_Lote_Produccion:
          produccion.ID_Lote_Produccion,

      Fecha_Ingreso:
          new Date(),

      Cantidad_Disponible:
          produccion.Kilos_Producidos,

      Costo_Total_Lote:
          costoTotal,

      Costo_Unitario:
          costoTotal / produccion.Kilos_Producidos,

      Unidad_Ubicacion:
          "ALMACEN_PT",

      Estado:
          "DISPONIBLE",

      Fecha_Vencimiento:
          "",

      Ultima_Actualizacion:
          new Date(),

      Observaciones:
          "Producción automática"

  };

  guardarRegistro(

      ERP.SHEETS.INVENTARIO_PT,

      inventarioPT

  );

}

/**
 * ==========================================================
 * REGISTRAR ENTRADA DE PRODUCTO TERMINADO
 * ==========================================================
 */

function registrarEntradaProductoTerminado(produccion){

  const costoTotal = calcularCostoProduccion(
      produccion.ID_Lote_Produccion
  );

  const movimiento = {

    ID_Movimiento: generarID("MOV"),

    Fecha: new Date(),

    Hora: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    Tipo_Movimiento: "ENTRADA",

    Categoria_Movimiento: "PRODUCCION_TERMINADA",

    ID_Referencia: produccion.ID_Lote_Produccion,

    ID_Producto: produccion.ID_Producto,

    ID_Insumo: "",

    ID_Lote_Produccion: produccion.ID_Lote_Produccion,

    Cantidad: produccion.Kilos_Producidos,

    Unidad: "kg",

    Costo_Unitario:
        costoTotal / produccion.Kilos_Producidos,

    Costo_Total: costoTotal,

    Origen: "PRODUCCION",

    Destino: "ALMACEN_PT",

    Responsable: Session.getActiveUser().getEmail(),

    Observaciones: "Ingreso automático de producción"

  };

  guardarRegistro(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
      movimiento
  );

}

/**
 * ==========================================================
 * REGISTRAR REPROCESO
 * ==========================================================
 */

function registrarReproceso(produccion){


  Logger.log("=== registrarReproceso ===");
  Logger.log(produccion.Cantidad_Reproceso);

  if(Number(produccion.Cantidad_Reproceso || 0) <= 0){
    Logger.log("No hay reproceso para registrar.");
    return;
  }


  const costoTotal = calcularCostoProduccion(
      produccion.ID_Lote_Produccion
  );

  const costoUnitario =
      costoTotal / produccion.Kilos_Producidos;

  const movimiento = {

    ID_Movimiento: generarID("MOV"),

    Fecha: new Date(),

    Hora: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    Tipo_Movimiento: "PRODUCCION",

    Categoria_Movimiento: "REP",

    ID_Referencia: produccion.ID_Lote_Produccion,

ID_Producto: produccion.ID_Producto,

ID_Insumo: "",

ID_Lote_Produccion: produccion.ID_Lote_Produccion,

ID_Lote_Origen: produccion.ID_Lote_Produccion,

Cantidad: produccion.Cantidad_Reproceso,

    Unidad: produccion.Unidad_Reproceso,

    Costo_Unitario: costoUnitario,

    Costo_Total:
      costoUnitario * produccion.Cantidad_Reproceso,

    Origen: "PRODUCCION",

    Destino: "REPROCESO",

    Responsable: Session.getActiveUser().getEmail(),

    Observaciones: "Reproceso generado automáticamente"

  };

  guardarRegistro(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
      movimiento
  );

}

/**
 * ==========================================================
 * REGISTRAR MERMA
 * ==========================================================
 */

function registrarMerma(produccion){

  Logger.log("=== registrarMerma ===");
  Logger.log(produccion.Merma_Real);

  if(Number(produccion.Merma_Real || 0) <= 0){
    Logger.log("No hay merma para registrar.");
    return;
  }
  const costoTotal = calcularCostoProduccion(
      produccion.ID_Lote_Produccion
  );

  const costoUnitario =
      costoTotal / produccion.Kilos_Producidos;

  const movimiento = {

    ID_Movimiento: generarID("MOV"),

    Fecha: new Date(),

    Hora: Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "HH:mm:ss"
    ),

    Tipo_Movimiento: "AJUSTE",

    Categoria_Movimiento: "MER",

    ID_Referencia: produccion.ID_Lote_Produccion,

    ID_Producto: produccion.ID_Producto,

    ID_Insumo: "",

    ID_Lote_Produccion: produccion.ID_Lote_Produccion,

    Cantidad: produccion.Merma_Real,

    Unidad: "kg",

    Costo_Unitario: costoUnitario,

    Costo_Total:
      costoUnitario * produccion.Merma_Real,

    Origen: "PRODUCCION",

    Destino: "DESECHO",

    Responsable: Session.getActiveUser().getEmail(),

    Observaciones: produccion.Motivo_Merma

  };

  guardarRegistro(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
      movimiento
  );

}



/**
 * ==========================================================
 * CERRAR PRODUCCIÓN
 * ==========================================================
 */

function cerrarProduccion(idLoteProduccion){

  const produccion = buscarRegistro(

      ERP.SHEETS.PRODUCCION,

      "ID_Lote_Produccion",

      idLoteProduccion

  );

  const receta = buscarRegistro(

      ERP.SHEETS.RECETAS,

      "ID_Receta",

      produccion.ID_Receta

  );

  actualizarCampo(

    ERP.SHEETS.PRODUCCION,

    "ID_Lote_Produccion",

    idLoteProduccion,

    {

        Estado_Produccion: "FINALIZADA",

        Fecha_Fin: new Date(),

        Hora_Fin: Utilities.formatDate(

            new Date(),

            Session.getScriptTimeZone(),

            "HH:mm:ss"

        ),

        Rendimiento_Real: produccion.Kilos_Producidos,

        Unidad_Rendimiento: "kg",

        Costo_Real:
    calcularCostoProduccion(
        idLoteProduccion
    )

    }

);

}

function probarProduccion(){

  registrarProduccion({
      idTanque: "TANQUE001",
      idProducto: "PT0001",
      litrosConsumidos: 500,
      reprocesoUtilizado: 5,
      unidadReprocesoUtilizado: "kg",
      kilosProducidos: 100,
      cantidadReproceso: 5,
      unidadReproceso: "kg",
      mermaReal: 2,
      unidadMerma: "kg",
      motivoMerma: "Contaminación",
      observaciones: "Prueba"
  });

}

/**
 * ==========================================================
 * LEER DETALLE DE UNA RECETA
 * ==========================================================
 */

function leerDetalleReceta(idReceta){

  const detalles = leerTabla(
      ERP.SHEETS.RECETAS_DETALLE
  );

  return detalles.filter(function(d){

      return d.ID_Receta === idReceta;

  });

}

function probarLeerReceta(){

  const receta = leerDetalleReceta(
      "RECETA001"
  );

  Logger.log(receta);

}

/**
 * ==========================================================
 * OBTENER RECETA ACTIVA DE UN PRODUCTO
 * ==========================================================
 */

function obtenerRecetaProducto(idProducto){

  const recetas = leerTabla(
      ERP.SHEETS.RECETAS
  );

  const receta = recetas.find(r =>

      r.ID_Producto_Base === idProducto &&
      r.Activo === "SI"

  );

  if(!receta){

      throw new Error(
          "El producto no tiene una receta activa."
      );

  }

  return receta;

}

function auditarEncabezadosProduccion() {

  const hoja = getSheet(ERP.SHEETS.PRODUCCION);

  const encabezados = hoja
    .getRange(1, 1, 1, hoja.getLastColumn())
    .getValues()[0];

  encabezados.forEach((h, i) => {
    Logger.log((i + 1) + " -> [" + h + "]");
  });

}

/**
 * ==========================================================
 * OBTENER REPROCESO DISPONIBLE
 * ==========================================================
 */

function obtenerReprocesoDisponible(idProducto){

  const movimientos = leerTabla(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO
  );

  let disponible = 0;

  movimientos.forEach(function(m){

    if(
      m.Categoria_Movimiento !== "REP" ||
      m.ID_Producto !== idProducto
    ){
      return;
    }

    const cantidad = Number(m.Cantidad || 0);

    if(m.Destino === "REPROCESO"){
      disponible += cantidad;
    }

    if(m.Origen === "REPROCESO"){
      disponible -= cantidad;
    }

  });

  return Math.max(0, disponible);

}

/**
 * ==========================================================
 * CONSUMIR REPROCESO
 * ==========================================================
 */

/**
 * ==========================================================
 * CONSUMIR REPROCESO (FIFO)
 * ==========================================================
 */

function consumirReproceso(produccion, kilosReproceso){

  kilosReproceso = Number(kilosReproceso || 0);

  if(kilosReproceso <= 0){
    return;
  }

  const lotes = obtenerLotesReproceso(
      produccion.ID_Producto
  );

  let restante = kilosReproceso;

  for(let i = 0; i < lotes.length && restante > 0; i++){

    const lote = lotes[i];

    const cantidadConsumir = Math.min(
        restante,
        lote.disponible
    );

    const movimiento = {

      ID_Movimiento: generarID("MOV"),

      Fecha: new Date(),

      Hora: Utilities.formatDate(
          new Date(),
          Session.getScriptTimeZone(),
          "HH:mm:ss"
      ),

      Tipo_Movimiento: "SALIDA",

      Categoria_Movimiento: "REP",

      ID_Referencia: produccion.ID_Lote_Produccion,

      ID_Producto: produccion.ID_Producto,

      ID_Insumo: "",

      ID_Lote_Produccion: produccion.ID_Lote_Produccion,
      

ID_Lote_Origen: lote.lote,

      Cantidad: cantidadConsumir,

      Unidad: "kg",

      Costo_Unitario: lote.costo,

      Costo_Total: cantidadConsumir * lote.costo,

      Origen: "REPROCESO",

      Destino: "PRODUCCION",

      Responsable: Session.getActiveUser().getEmail(),

      Observaciones:
          "Consumido en lote " +
          produccion.ID_Lote_Produccion

    };

    guardarRegistro(
        ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
        movimiento
    );

    restante -= cantidadConsumir;

  }

  if(restante > 0){

    throw new Error(
      "No existe suficiente reproceso disponible."
    );

  }

}

/**
 * ==========================================================
 * OBTENER LOTES DE REPROCESO DISPONIBLES (FIFO)
 * ==========================================================
 */

/**
 * ==========================================================
 * OBTENER LOTES DE REPROCESO DISPONIBLES (FIFO)
 * ==========================================================
 */

function obtenerLotesReproceso(idProducto){

  const movimientos = leerTabla(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO
  );

  const lotes = {};

  movimientos.forEach(function(m){

    if(
      m.Categoria_Movimiento !== "REP" ||
      m.ID_Producto !== idProducto
    ){
      return;
    }

    const lote = m.ID_Lote_Produccion;

    if(!lotes[lote]){

      lotes[lote] = {

        lote: lote,

        fecha: new Date(m.Fecha),

        costo: Number(m.Costo_Unitario),

        disponible: 0

      };

    }

    if(m.Destino === "REPROCESO"){

      lotes[lote].disponible += Number(m.Cantidad);

    }

    if(m.Origen === "REPROCESO"){

      lotes[lote].disponible -= Number(m.Cantidad);

    }

  });

  return Object.values(lotes)

      .filter(l => l.disponible > 0)

      .sort(function(a,b){

          return a.fecha - b.fecha;

      });

}

function probarLotesReproceso(){

  Logger.log(

      obtenerLotesReproceso("PT0001")

  );

}

