/**
 * ==========================================================
 * REGISTRAR PAGO
 * ==========================================================
 */

function registrarPago(datos){

    validarPago(datos);

    const pago = crearPago(datos);

    guardarRegistro(

        ERP.SHEETS.PAGOS,

        pago

    );

    actualizarCuentaCobrar(

        pago

    );

    registrarMovimientoCaja(

        pago

    );

}

/**
 * ==========================================================
 * CREAR PAGO
 * ==========================================================
 */

function crearPago(datos){

    return{

        ID_Pago: generarID("PAG"),

        Fecha_Pago: new Date(),

        Tipo_Pago: "CLIENTE",

        ID_CxP: "",

        ID_CxC: datos.idCxC,

        ID_Compra: "",

        ID_Cliente: datos.idCliente,

        ID_Despacho: datos.idDespacho,

        ID_Proveedor: "",

        Monto: datos.monto,

        Metodo_Pago: datos.metodo,

        Banco: datos.banco,

        Referencia: datos.referencia,

        Observaciones: "",

        Registrado_Por:

            Session.getActiveUser().getEmail()

    };

}

/**
 * ==========================================================
 * ACTUALIZAR CUENTA POR COBRAR
 * ==========================================================
 */

function actualizarCuentaCobrar(pago){

    const cuentas = leerTabla(
        ERP.SHEETS.CUENTAS_COBRAR
    );

    const cuenta = cuentas.find(function(c){

        return c.ID_CxC === pago.ID_CxC;

    });

    if(!cuenta){

        throw new Error("Cuenta por cobrar no encontrada.");

        

    }

    if(Number(cuenta.Saldo_Pendiente) <= 0){

    throw new Error("La cuenta ya está pagada.");

}

    const saldoAnterior = Number(cuenta.Saldo_Pendiente);

    const nuevoSaldo = saldoAnterior - Number(pago.Monto);

    let estado = "PENDIENTE";

    if(nuevoSaldo <= 0){

        estado = "PAGADA";

    }else if(nuevoSaldo < Number(cuenta.Valor_Inicial)){

        estado = "PARCIAL";

    }

    actualizarCampo(

        ERP.SHEETS.CUENTAS_COBRAR,

        "ID_CxC",

        pago.ID_CxC,

        {

            Saldo_Pendiente: Math.max(0,nuevoSaldo),

            Estado: estado,

            Ultimo_Pago: pago.Fecha_Pago

        }

    );

}

/**
 * ==========================================================
 * REGISTRAR MOVIMIENTO EN CAJA
 * ==========================================================
 */

function registrarMovimientoCaja(pago){

    const movimiento = {

        ID_Movimiento_Caja: generarID("CAJ"),

        Fecha: new Date(),

        Hora: Utilities.formatDate(

            new Date(),

            Session.getScriptTimeZone(),

            "HH:mm:ss"

        ),

        Tipo_Movimiento: "ENTRADA",

        Categoria: "COBRO_CLIENTE",

        Referencia: pago.ID_Pago,

        Monto: pago.Monto,

        Metodo_Pago: pago.Metodo_Pago,

        Banco: pago.Banco,

        Origen: "CLIENTE",

        Destino: "CAJA",

        Saldo_Antes: 0,

        Saldo_Despues: 0,

        Responsable: Session.getActiveUser().getEmail(),

        Origen_Documento: pago.ID_CxC,

        Observaciones: pago.Observaciones

    };

    guardarRegistro(

        ERP.SHEETS.CAJA,

        movimiento

    );

}

/**
 * ==========================================================
 * REGISTRAR PAGO PROVEEDOR
 * ==========================================================
 */

function registrarPagoProveedor(datos){

    validarPagoProveedor(datos);

    const pago = crearPagoProveedor(datos);

    guardarRegistro(

        ERP.SHEETS.PAGOS,

        pago

    );

    actualizarCuentaPagar(

        pago

    );

    registrarSalidaCaja(

        pago

    );

}

/**
 * ==========================================================
 * CREAR PAGO PROVEEDOR
 * ==========================================================
 */

function crearPagoProveedor(datos){

    return{

        ID_Pago: generarID("PAG"),

        Fecha_Pago:new Date(),

        Tipo_Pago:"PROVEEDOR",

        ID_CxP:datos.idCxP,

        ID_CxC:"",

        ID_Compra:datos.idCompra,

        ID_Cliente:"",

        ID_Despacho:"",

        ID_Proveedor:datos.idProveedor,

        Monto:datos.monto,

        Metodo_Pago:datos.metodo,

        Banco:datos.banco,

        Referencia:datos.referencia,

        Observaciones:"",

        Registrado_Por:

            Session.getActiveUser().getEmail()

    };

}

/**
 * ==========================================================
 * ACTUALIZAR CUENTA POR PAGAR
 * ==========================================================
 */

function actualizarCuentaPagar(pago){

    const cuentas = leerTabla(
        ERP.SHEETS.CUENTAS_PAGAR
    );

    const cuenta = cuentas.find(function(c){

        return c.ID_CxP === pago.ID_CxP;

    });

    if(!cuenta){

        throw new Error(
            "Cuenta por pagar no encontrada."
        );

    }

    if(Number(cuenta.Saldo_Pendiente) <= 0){

        throw new Error(
            "La cuenta ya está pagada."
        );

    }

    const saldoAnterior = Number(
        cuenta.Saldo_Pendiente
    );

    const nuevoSaldo =
        saldoAnterior - Number(pago.Monto);

    let estado = "PENDIENTE";

    if(nuevoSaldo <= 0){

        estado = "PAGADA";

    }else if(
        nuevoSaldo < Number(cuenta.Valor_Inicial)
    ){

        estado = "PARCIAL";

    }

    actualizarCampo(

        ERP.SHEETS.CUENTAS_PAGAR,

        "ID_CxP",

        pago.ID_CxP,

        {

            Saldo_Pendiente:
                Math.max(0,nuevoSaldo),

            Estado:estado,

            Ultimo_Pago:
                pago.Fecha_Pago

        }

    );

}

/**
 * ==========================================================
 * REGISTRAR SALIDA DE CAJA
 * ==========================================================
 */

function registrarSalidaCaja(pago){

    const movimiento = {

        ID_Movimiento_Caja:

            generarID("CAJ"),

        Fecha:new Date(),

        Hora:Utilities.formatDate(

            new Date(),

            Session.getScriptTimeZone(),

            "HH:mm:ss"

        ),

        Tipo_Movimiento:"SALIDA",

        Categoria:"PAGO_PROVEEDOR",

        Referencia:pago.ID_Pago,

        Monto:pago.Monto,

        Metodo_Pago:pago.Metodo_Pago,

        Banco:pago.Banco,

        Origen:"CAJA",

        Destino:"PROVEEDOR",

        Saldo_Antes:0,

        Saldo_Despues:0,

        Responsable:

            Session.getActiveUser().getEmail(),

        Origen_Documento:

            pago.ID_CxP,

        Observaciones:

            pago.Observaciones

    };

    guardarRegistro(

        ERP.SHEETS.CAJA,

        movimiento

    );

}



function probarPagoProveedor(){

    registrarPagoProveedor({

        idCxP:"CP0001",

        idCompra:"COM0001",

        idProveedor:"PRO0001",

        monto:100,

        metodo:"TRANSFERENCIA",

        banco:"Banesco",

        referencia:"998877"

    });

}



function probarPago(){

    registrarPago({

        idCxC:"CC0003",

        idCliente:"CLI0001",

        idDespacho:"DES0009",

        monto:165,

        metodo:"TRANSFERENCIA",

        banco:"Banesco",

        referencia:"123456"

    });

}

