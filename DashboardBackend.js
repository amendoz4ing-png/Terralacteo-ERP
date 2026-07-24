/**
 * ==========================================================
 * DASHBOARD
 * ==========================================================
 */

function actualizarDashboard(){

  actualizarKPIVentas();
  actualizarKPIProduccion();
  actualizarKPIInventario();
  actualizarKPICaja();

}

/**
 * ==========================================================
 * KPI VENTAS
 * ==========================================================
 */

function actualizarKPIVentas(){

  const hoja = getSheet(ERP.SHEETS.DASHBOARD);

  const despachos = leerTabla(ERP.SHEETS.DESPACHOS);

  let total = 0;

  despachos.forEach(function(d){

    total += Number(d.Total_USD || 0);

  });

  hoja.getRange("B2").setValue(total);

}

/**
 * ==========================================================
 * KPI PRODUCCIÓN
 * ==========================================================
 */

function actualizarKPIProduccion(){

  const hoja = getSheet(ERP.SHEETS.DASHBOARD);

  const produccion = leerTabla(ERP.SHEETS.PRODUCCION);

  let kg = 0;

  produccion.forEach(function(p){

    kg += Number(p.Rendimiento_Real || 0);

  });

  hoja.getRange("B3").setValue(kg);

}

/**
 * ==========================================================
 * KPI INVENTARIO PT
 * ==========================================================
 */

function actualizarKPIInventario(){

  const hoja = getSheet(ERP.SHEETS.DASHBOARD);

  const inventario = leerTabla(ERP.SHEETS.INVENTARIO_PT);

  let stock = 0;

  inventario.forEach(function(i){

    stock += Number(i.Cantidad_Disponible || 0);

  });

  hoja.getRange("B4").setValue(stock);

}

/**
 * ==========================================================
 * KPI CAJA
 * ==========================================================
 */

function actualizarKPICaja(){

  const hoja = getSheet(ERP.SHEETS.DASHBOARD);

  const movimientos = leerTabla(ERP.SHEETS.CAJA);

  let saldo = 0;

  movimientos.forEach(function(m){

    if(m.Tipo_Movimiento=="ENTRADA"){

      saldo += Number(m.Monto || 0);

    }

    if(m.Tipo_Movimiento=="SALIDA"){

      saldo -= Number(m.Monto || 0);

    }

  });

  hoja.getRange("B5").setValue(saldo);

}

function probarDashboard(){

  actualizarDashboard();

}