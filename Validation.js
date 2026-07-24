/**
 * ==========================================================
 * MOTOR DE VALIDACIONES
 * ERP TERRALÁCTEO
 * ==========================================================
 */

/**
 * Obtiene la configuración de un módulo
 */

function obtenerConfiguracionModulo(modulo){

  const hoja = getSheet("50_Interfaces");

  const datos = hoja.getDataRange().getValues();

  const resultado = [];

  for(let i=1;i<datos.length;i++){

    if(datos[i][0]==modulo){

      resultado.push(datos[i]);

    }

  }

  return resultado;

}


/**
 * Devuelve únicamente los campos obligatorios
 */

function obtenerCamposObligatorios(modulo){

  const configuracion = obtenerConfiguracionModulo(modulo);

  const obligatorios = [];

  configuracion.forEach(campo=>{

    if(campo[5]=="SI"){

      obligatorios.push(campo[2]);

    }

  });

  return obligatorios;

}


/**
 * Valida un objeto contra la configuración del módulo
 */

function validarRegistro(modulo,datos){

  const obligatorios = obtenerCamposObligatorios(modulo);

  const errores = [];

  obligatorios.forEach(campo=>{

    if(datos[campo]===undefined ||
       datos[campo]==="" ||
       datos[campo]===null){

      errores.push(campo);

    }

  });

  return{

    valido: errores.length==0,

    errores: errores

  };

}

/**
 * ==========================================================
 * VALIDACIONES RECEPCIÓN
 * ==========================================================
 */

function validarRecepcion(datos){

  Logger.log(datos);

  if(!datos.productor){

    throw new Error("Debe seleccionar un productor.");

  }

  if(!datos.litros){

    throw new Error("Debe ingresar los litros.");

  }

  if(Number(datos.litros)<=0){

    throw new Error("Los litros deben ser mayores que cero.");

  }

}

/**
 * ==========================================================
 * VALIDACIONES PRODUCCIÓN
 * ==========================================================
 */

function validarProduccion(datos){

  if(!datos.idProducto){

    throw new Error("Debe seleccionar un producto.");

  }

  if(Number(datos.litrosConsumidos) <= 0){

    throw new Error("Debe ingresar los litros consumidos.");

  }

  if(Number(datos.kilosProducidos) <= 0){

    throw new Error("Debe ingresar los kilos producidos.");

  }

}

/**
 * ==========================================================
 * VALIDAR DESPACHO
 * ==========================================================
 */

function validarDespacho(datos){

  if(!datos.idCliente){

    throw new Error("Debe seleccionar un cliente.");

  }

  if(!datos.idProducto){

    throw new Error("Debe seleccionar un producto.");

  }

  if(!datos.kg){

    throw new Error("Debe ingresar la cantidad.");

  }

  if(Number(datos.kg)<=0){

    throw new Error("La cantidad debe ser mayor que cero.");

  }

  const stock = obtenerStockProducto(

      datos.idProducto

  );

  if(stock < Number(datos.kg)){

    throw new Error(

      "Inventario insuficiente. Disponible: "

      + stock +

      " kg"

    );

  }

}

/**
 * ==========================================================
 * VALIDAR FACTURA
 * ==========================================================
 */

function validarFactura(datos){

  if(!datos.idDespacho){

      throw new Error("Debe indicar el despacho.");

  }

  if(!datos.idCliente){

      throw new Error("Debe indicar el cliente.");

  }

  if(Number(datos.total)<=0){

      throw new Error("Total inválido.");

  }

}

/**
 * ==========================================================
 * VALIDAR PAGO
 * ==========================================================
 */

function validarPago(datos){

    if(!datos.idCxC){

        throw new Error("Cuenta por cobrar requerida.");

    }

    if(Number(datos.monto)<=0){

        throw new Error("Monto inválido.");

    }

}

/**
 * ==========================================================
 * VALIDAR COMPRA
 * ==========================================================
 */

function validarCompra(datos){

    if(!datos.idProveedor){

        throw new Error("Proveedor requerido.");

    }

    if(!datos.detalle || datos.detalle.length===0){

        throw new Error("Debe existir al menos un insumo.");

    }

}

/**
 * ==========================================================
 * VALIDAR PAGO PROVEEDOR
 * ==========================================================
 */

function validarPagoProveedor(datos){

    if(!datos.idCxP){

        throw new Error(

            "Cuenta por pagar requerida."

        );

    }

    if(Number(datos.monto)<=0){

        throw new Error(

            "Monto inválido."

        );

    }

}

function probarLeerTabla() {

  const datos = leerTabla("06_Recepcion_Leche");

  Logger.log(datos);

}

