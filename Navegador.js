/**
 * ==========================================================
 * NAVEGACIÓN ERP
 * ==========================================================
 */

function abrirERP(){

  abrirModulo("Dashboard");

}

function abrirDashboard(){

  abrirModulo("Dashboard");

}

function abrirRecepcion(){

  abrirModulo("Recepción");

}

function abrirProduccion(){

  abrirModulo("Producción");

}

function abrirCompras(){

  abrirModulo("Compras");

}

function abrirInventario(){

  abrirModulo("Inventario");

}

function abrirDespachos(){

  abrirModulo("Despachos");

}

function abrirFacturacion(){

  abrirModulo("Facturación");

}

function abrirPagos(){

  abrirModulo("Pagos");

}

function abrirClientes(){

  abrirModulo("Clientes");

}

function abrirProveedores(){

  abrirModulo("Proveedores");

}

/**
 * ==========================================================
 * ABRIR CUALQUIER MÓDULO
 * ==========================================================
 */

function abrirModulo(modulo){

  const plantilla = HtmlService.createTemplateFromFile("index");

  plantilla.modulo = modulo;

  const html = plantilla
      .evaluate()
      .setTitle("ERP Terralácteo");

  SpreadsheetApp.getUi().showModelessDialog(
    html.setWidth(1400).setHeight(900),
    "ERP Terralácteo"
);

}