/**
 * ==========================================================
 * MOVIMIENTOS DE INVENTARIO
 * ==========================================================
 */

function registrarMovimientoInventario(datos){

  guardarRegistro(
    ERP.SHEETS.MOVIMIENTOS_INVENTARIO,
    datos
  );

}

/**
 * ==========================================================
 * RECALCULAR INVENTARIO DE UN INSUMO
 * ==========================================================
 */

/**
 * ==========================================================
 * RECALCULAR INVENTARIO DE UN INSUMO
 * ==========================================================
 */

function actualizarInventarioInsumo(idInsumo){

  const inventario = calcularInventarioInsumo(idInsumo);
  const costoPromedio = calcularCostoPromedioInsumo(idInsumo);

  const hoja = getSheet(
      ERP.SHEETS.INVENTARIO_INSUMOS
  );

  let fila = buscarFilaInventarioInsumo(idInsumo);

  // Si el insumo no existe, crear la fila automáticamente
  if(fila == null){

      const insumo = buscarRegistro(
          ERP.SHEETS.INSUMOS,
          "ID_Insumo",
          idInsumo
      );

      hoja.appendRow([
          idInsumo,
          insumo.Nombre,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          "OK",
          0
      ]);

      fila = hoja.getLastRow();

  }

  hoja.getRange(fila,4).setValue(inventario.compras);
  hoja.getRange(fila,5).setValue(inventario.consumo);
  hoja.getRange(fila,6).setValue(inventario.ajustes);
  hoja.getRange(fila,7).setValue(inventario.stockActual);

  const stockMinimo =
      Number(hoja.getRange(fila,8).getValue()) || 0;

  const stockObjetivo =
      Number(hoja.getRange(fila,9).getValue()) || 0;

  const estado =
      inventario.stockActual <= stockMinimo
      ? "REABASTECER"
      : "OK";

  const cantidadComprar =
      Math.max(
          0,
          stockObjetivo - inventario.stockActual
      );

  hoja.getRange(fila,10).setValue(estado);
  hoja.getRange(fila,11).setValue(cantidadComprar);
  hoja.getRange(fila,13).setValue(costoPromedio);

}

/**
 * ==========================================================
 * CALCULAR INVENTARIO DEL INSUMO
 * ==========================================================
 */

function calcularInventarioInsumo(idInsumo){

  const movimientos = leerTabla(
      ERP.SHEETS.MOVIMIENTOS_INVENTARIO
  );

  Logger.log("Total movimientos: " + movimientos.length);

  const movimientosInsumo = movimientos.filter(function(m){
      return m.ID_Insumo === idInsumo;
  });

  Logger.log("Movimientos INS0001: " + movimientosInsumo.length);

  let compras = 0;
  let consumo = 0;
  let ajustes = 0;

  movimientosInsumo.forEach(function(m){

      Logger.log(
        m.Categoria_Movimiento + " | " +
        m.Cantidad
      );

      switch(m.Categoria_Movimiento){

        case "RECEPCION_LECHE":
        case "COMPRA":
          compras += Number(m.Cantidad);
          break;

        case "CONSUMO_PRODUCCION":
          consumo += Number(m.Cantidad);
          break;

        case "AJUSTE":
          ajustes += Number(m.Cantidad);
          break;
      }
  });

  Logger.log("Compras: " + compras);
  Logger.log("Consumo: " + consumo);
  Logger.log("Stock: " + (compras - consumo + ajustes));

  return {
      compras,
      consumo,
      ajustes,
      stockActual: compras - consumo + ajustes
  };
}

/**
 * ==========================================================
 * BUSCAR FILA DEL INSUMO
 * ==========================================================
 */

function buscarFilaInventarioInsumo(idInsumo){

  const hoja = getSheet(
      ERP.SHEETS.INVENTARIO_INSUMOS
  );

  const datos = hoja.getDataRange().getValues();

  for(let i=1;i<datos.length;i++){

      if(datos[i][0]==idInsumo){

          return i+1;

      }

  }

  return null;

}

function probarInventario(){

  actualizarInventarioInsumo("INS0001");

}

function probarBuscarFila(){

  Logger.log(

      buscarFilaInventarioInsumo("INS0001")

  );

}

/**
 * ==========================================================
 * OBTENER STOCK DE INSUMO
 * ==========================================================
 */

function obtenerStockInsumo(idInsumo){

  const inventario = buscarRegistro(

      ERP.SHEETS.INVENTARIO_INSUMOS,

      "ID_Insumo",

      idInsumo

  );

  return Number(

      inventario.Stock_Actual

  );

}

/**
 * ==========================================================
 * OBTENER STOCK PT
 * ==========================================================
 */

function obtenerStockProducto(idProducto){

  const inventario = leerTabla(

      ERP.SHEETS.INVENTARIO_PT

  );

  const disponible = inventario.filter(function(p){

      return p.ID_Producto===idProducto

      &&

      p.Estado==="DISPONIBLE";

  });

  let total=0;

  disponible.forEach(function(p){

      total += Number(

          p.Cantidad_Disponible

      );

  });

  return total;

}

function probarStock(){

  Logger.log(

      obtenerStockInsumo(

          "INS0001"

      )

  );

  Logger.log(

      obtenerStockProducto(

          "PT0001"

      )

  );

}

/**
 * ==========================================================
 * OBTENER LOTES DISPONIBLES (FIFO)
 * ==========================================================
 */

function obtenerLotesDisponibles(idProducto){

  const inventario = leerTabla(

      ERP.SHEETS.INVENTARIO_PT

  );

  const lotes = inventario.filter(function(l){

      return l.ID_Producto===idProducto

      &&

      l.Estado==="DISPONIBLE"

      &&

      Number(l.Cantidad_Disponible)>0;

  });

  lotes.sort(function(a,b){

      return new Date(a.Fecha_Ingreso)

      -

      new Date(b.Fecha_Ingreso);

  });

  return lotes;

}

/**
 * ==========================================================
 * DESCONTAR INVENTARIO PT (FIFO)
 * ==========================================================
 */

function consumirProductoFIFO(idProducto,cantidad){

  const lotes = obtenerLotesDisponibles(idProducto);

  let pendiente = Number(cantidad);

  const consumos = [];

  lotes.forEach(function(lote){

    if(pendiente<=0) return;

    const disponible = Number(lote.Cantidad_Disponible);

    const consumir = Math.min(

        disponible,

        pendiente

    );

    consumos.push({

        lote:lote,

        cantidad:consumir

    });

    pendiente -= consumir;

  });

  if(pendiente>0){

    throw new Error(

      "No existe suficiente inventario para "

      + idProducto

    );

  }

  return consumos;

}

/**
 * ==========================================================
 * APLICAR CONSUMO FIFO
 * ==========================================================
 */

function aplicarConsumoFIFO(consumos){

  consumos.forEach(function(c){

    const nuevoStock =

        Number(c.lote.Cantidad_Disponible)

        -

        Number(c.cantidad);

    const estado =

        nuevoStock<=0

        ? "AGOTADO"

        : "DISPONIBLE";

    actualizarCampo(

        ERP.SHEETS.INVENTARIO_PT,

        "ID_Inventario_PT",

        c.lote.ID_Inventario_PT,

        {

            Cantidad_Disponible:nuevoStock,

            Estado:estado,

            Ultima_Actualizacion:new Date()

        }

    );

  });

}

function probarAplicarFIFO(){

  const consumos = consumirProductoFIFO(

      "PT0001",

      70

  );

  aplicarConsumoFIFO(

      consumos

  );

}

/**
 * ==========================================================
 * OBTENER COSTO DE UN INSUMO
 * ==========================================================
 */

function obtenerCostoInsumo(idInsumo){

    const insumo = buscarRegistro(
        ERP.SHEETS.INVENTARIO_INSUMOS,
        "ID_Insumo",
        idInsumo
    );

    return Number(insumo.Costo_Promedio || 0);

}




function probarConsumoFIFO(){

  Logger.log(

      consumirProductoFIFO(

          "PT0001",

          70

      )

  );

}

/**
 * ==========================================================
 * ACTUALIZAR COSTO DEL INSUMO
 * ==========================================================
 */

function actualizarCostoInsumo(idInsumo, costoUnitario){

  actualizarCampo(

    ERP.SHEETS.INVENTARIO_INSUMOS,

    "ID_Insumo",

    idInsumo,

    {

      Costo_Unitario: Number(costoUnitario)

    }

  );

}

/**
 * ==========================================================
 * CALCULAR COSTO PROMEDIO DEL INSUMO
 * ==========================================================
 */

function calcularCostoPromedioInsumo(idInsumo){

  const movimientos = leerTabla(
    ERP.SHEETS.MOVIMIENTOS_INVENTARIO
  );

  let cantidad = 0;
  let valor = 0;

  movimientos.forEach(function(m){

    if(
      m.ID_Insumo !== idInsumo
    ) return;

    if(
      m.Categoria_Movimiento === "RECEPCION_LECHE" ||
      m.Categoria_Movimiento === "COMPRA"
    ){

      Logger.log(
  m.Categoria_Movimiento +
  " | Cantidad: " + m.Cantidad +
  " | Costo Unitario: " + m.Costo_Unitario +
  " | Costo Total: " + m.Costo_Total
);

      cantidad += Number(m.Cantidad);

      valor += Number(m.Costo_Total);

    }

  });

  if(cantidad === 0){

    return 0;

  }

  Logger.log("Cantidad Total: " + cantidad);
Logger.log("Valor Total: " + valor);
Logger.log("Costo Promedio: " + (valor / cantidad));

  return valor / cantidad;

}


function probarFIFO(){

  Logger.log(

      obtenerLotesDisponibles(

          "PT0001"

      )

  );

}
