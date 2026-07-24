/**
 * ==========================================================
 * CASO DE USO
 * REGISTRAR FACTURA
 * ==========================================================
 */

function registrarFactura(datos){

  validarFactura(datos);

  const factura = crearFactura(datos);

  guardarRegistro(

      ERP.SHEETS.FACTURACION,

      factura

  );

  crearDetalleFactura(

      factura,

      datos

  );

  crearCuentaCobrar(

      factura

  );

}

/**
 * ==========================================================
 * CREAR FACTURA
 * ==========================================================
 */

function crearFactura(datos){

  const idFactura = generarID("FAC");

  return{

      ID_Factura: idFactura,

      Fecha: new Date(),

      Fecha_Vencimiento: new Date(),

      ID_Cliente: datos.idCliente,

      Numero_Factura: idFactura,

      Estado_Factura: "EMITIDA",

      Subtotal: datos.total,

      Impuestos: 0,

      Descuentos: 0,

      Total: datos.total,

      Metodo_Pago: "CREDITO",

      Condicion_Pago: "CREDITO",

      ID_Despacho: datos.idDespacho,

      Responsable: Session.getActiveUser().getEmail(),

      Observaciones: ""

  };

}



function probarFactura(){

  registrarFactura({

      idDespacho:"DES0005",

      idCliente:"CLI0001",

      total:165

  });

}

/**
 * ==========================================================
 * CREAR DETALLE FACTURA
 * ==========================================================
 */

function crearDetalleFactura(factura, datos){

  const despachoDetalle = leerTabla(

      ERP.SHEETS.DETALLE_DESPACHO

  ).filter(function(d){

      return d.ID_Despacho === datos.idDespacho;

  });

  despachoDetalle.forEach(function(item){

      const detalle = {

          ID_Detalle_Factura:

              generarID("FDT"),

          ID_Factura:

              factura.ID_Factura,

          Item:

              item.Item,

          ID_Producto:

              item.ID_Producto,

          ID_Lote_Produccion:

              item.ID_Lote_Produccion,

          Cantidad:

              item.Cantidad,

          Unidad:

              item.Unidad,

          Precio_Unitario:

              item.Precio_Unitario,

          Subtotal:

              item.Subtotal,

          Observaciones:

              item.Observaciones

      };

      guardarRegistro(

          ERP.SHEETS.FACTURAS_DETALLE,

          detalle

      );

  });

}

/**
 * ==========================================================
 * CREAR CUENTA POR COBRAR
 * ==========================================================
 */

function crearCuentaCobrar(factura){

  const cuenta = {

      ID_CxC: generarID("CC"),

      ID_Factura: factura.ID_Factura,

      ID_Cliente: factura.ID_Cliente,

      Fecha_Registro: factura.Fecha,

      Fecha_Vencimiento: factura.Fecha_Vencimiento,

      Valor_Inicial: factura.Total,

      Saldo_Pendiente: factura.Total,

      Estado: "PENDIENTE",

      Dias_Credito: 0,

      Ultimo_Pago: "",

      Observaciones: ""

  };

  guardarRegistro(

      ERP.SHEETS.CUENTAS_COBRAR,

      cuenta

  );

}

