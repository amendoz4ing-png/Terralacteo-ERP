/**
 * ==========================================================
 * REGISTRAR COMPRA
 * ==========================================================
 */

function registrarCompra(datos){

    validarCompra(datos);

    const compra = crearCompra(datos);

    guardarRegistro(

        ERP.SHEETS.COMPRAS,

        compra

    );

    procesarDetalleCompra(

        compra,

        datos

    );

    crearCuentaPagar(

        compra

    );

}

/**
 * ==========================================================
 * CREAR COMPRA
 * ==========================================================
 */

function crearCompra(datos){

    return{

        ID_Compra: generarID("COM"),

        Fecha_Compra: new Date(),

        ID_Proveedor: datos.idProveedor,

        Numero_Factura: datos.factura,

        Condicion_Pago: datos.condicion,

        Fecha_Vencimiento: datos.fechaVencimiento,

        Estado_Compra: "REGISTRADA",

        Subtotal: datos.total,

        Impuestos: 0,

        Descuentos: 0,

        Total: datos.total,

        Responsable:

            Session.getActiveUser().getEmail(),

        Observaciones: ""

    };

}

/**
 * ==========================================================
 * PROCESAR DETALLE COMPRA
 * ==========================================================
 */

function procesarDetalleCompra(compra,datos){

    let item = 1;

    datos.detalle.forEach(function(insumo){

        const detalle = {

            ID_Detalle_Compra: generarID("DCO"),

            ID_Compra: compra.ID_Compra,

            Item: item,

            ID_Insumo: insumo.idInsumo,

            Cantidad: insumo.cantidad,

            Unidad_Compra: insumo.unidad,

            Factor_Compra_a_Consumo: insumo.factor,

            Costo_Unitario: insumo.costo,

            Subtotal: insumo.cantidad * insumo.costo,

            Observaciones: insumo.observaciones

        };

        guardarRegistro(

            ERP.SHEETS.COMPRAS_DETALLE,

            detalle

        );

        registrarEntradaCompra(

            compra,

            insumo

        );

        item++;

    });

}

/**
 * ==========================================================
 * REGISTRAR ENTRADA A INVENTARIO
 * ==========================================================
 */

function registrarEntradaCompra(compra,insumo){

    const movimiento = {

        ID_Movimiento: generarID("MOV"),

        Fecha: new Date(),

        Hora: Utilities.formatDate(

            new Date(),

            Session.getScriptTimeZone(),

            "HH:mm:ss"

        ),

        Tipo_Movimiento: "ENTRADA",

        Categoria_Movimiento: "COMPRA",

        ID_Referencia: compra.ID_Compra,

        ID_Producto: "",

        ID_Insumo: insumo.idInsumo,

        ID_Lote_Produccion: "",

        Cantidad: insumo.cantidad * insumo.factor,

        Unidad: insumo.unidad,

        Costo_Unitario: insumo.costo,

        Costo_Total: insumo.cantidad * insumo.costo,

        Origen: "PROVEEDOR",

        Destino: "ALMACEN_INSUMOS",

        Responsable: Session.getActiveUser().getEmail(),

        Observaciones: insumo.observaciones

    };

    guardarRegistro(

        ERP.SHEETS.MOVIMIENTOS_INVENTARIO,

        movimiento

    );

    actualizarInventarioInsumo(

        insumo.idInsumo

    );

}



function probarCompra(){

    registrarCompra({

        idProveedor:"PRO0001",

        factura:"FAC-PROV-001",

        condicion:"CREDITO",

        fechaVencimiento:new Date(),

        total:100,

        detalle:[

            {

                idInsumo:"INS0002",

                cantidad:2,

                unidad:"L",

                factor:1000,

                costo:50,

                observaciones:"Cuajo"

            }

        ]

    });

}

/**
 * ==========================================================
 * CREAR CUENTA POR PAGAR
 * ==========================================================
 */

function crearCuentaPagar(compra){

    const diasCredito = 0;

    const cxp = {

        ID_CxP: generarID("CP"),

        ID_Compra: compra.ID_Compra,

        ID_Proveedor: compra.ID_Proveedor,

        Fecha_Registro: new Date(),

        Fecha_Vencimiento: compra.Fecha_Vencimiento,

        Valor_Inicial: compra.Total,

        Saldo_Pendiente: compra.Total,

        Estado: "PENDIENTE",

        Condicion_Pago: compra.Condicion_Pago,

        Dias_Credito: diasCredito,

        Ultimo_Pago: "",

        Observaciones: ""

    };

    guardarRegistro(

        ERP.SHEETS.CUENTAS_PAGAR,

        cxp

    );

}