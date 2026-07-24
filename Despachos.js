/**
 * ==========================================================
 * REGISTRAR DESPACHO
 * ==========================================================
 */

function registrarDespacho(datos){

  validarDespacho(datos);

  const despacho = crearDespacho(datos);

  guardarRegistro(

      ERP.SHEETS.DESPACHOS,

      despacho

  );

  procesarDetalleDespacho(

      despacho,

      datos

  );

  registrarFactura({

    idDespacho: despacho.ID_Despacho,

    idCliente: despacho.ID_Cliente,

    total: despacho.Total_USD

});

}

/**
 * ==========================================================
 * CREAR ENCABEZADO DESPACHO
 * ==========================================================
 */

function crearDespacho(datos){

  return{

      ID_Despacho:

          generarID("DES"),

      Fecha:

          new Date(),

      ID_Cliente:

          datos.idCliente,

      Tipo_Venta:

          datos.tipoVenta,

      Producto:

          datos.idProducto,

      Kg:

          datos.kg,

      Precio_USD_kg:

          datos.precio,

      Total_USD:

          datos.kg*datos.precio,

      Tasa_Cambio:

          datos.tasa,

      Total_Bs:

          datos.kg*datos.precio*datos.tasa,

      Pagado_USD:0,

      Pagado_Bs:0,

      Deuda_USD:

          datos.kg*datos.precio,

      Deuda_Bs:

          datos.kg*datos.precio*datos.tasa,

      Estado:

          "PENDIENTE",

      Responsable:

          Session.getActiveUser().getEmail(),

      Observacion:

          ""

  };

}

/**
 * ==========================================================
 * PROCESAR DETALLE DEL DESPACHO
 * ==========================================================
 */

function procesarDetalleDespacho(
    despacho,
    datos
){

  const consumos = consumirProductoFIFO(

      datos.idProducto,

      datos.kg

  );

  let item = 1;

  consumos.forEach(function(c){

    aplicarConsumoFIFO(consumos);

      const detalle = {

          ID_Despacho:

              despacho.ID_Despacho,

          ID_Detalle_Despacho:

              generarID("DDD"),
              
          Item:

              item,

          ID_Producto:

              datos.idProducto,

          ID_Lote_Produccion:

              c.lote.ID_Lote_Produccion,

          Cantidad:

              c.cantidad,

          Unidad:

              "kg",

          Precio_Unitario:

              datos.precio,

          Subtotal:

              c.cantidad * datos.precio,

          Observaciones:

              ""

      };

      guardarRegistro(

          ERP.SHEETS.DETALLE_DESPACHO,

          detalle

      );

      item++;

  });

}



function probarDespacho(){

  registrarDespacho({

      idCliente:"CLI0001",

      tipoVenta:"CONTADO",

      idProducto:"PT0001",

      kg:30,

      precio:5.5,

      tasa:40

  });

}

function probarValidacionDespacho(){

  validarDespacho({

      idCliente:"CLI0001",

      idProducto:"PT0001",

      kg:30

  });

  Logger.log("VALIDACIÓN OK");

}

