/**
 * ==========================================================
 * ERP TERRALÁCTEO
 * LANZADOR
 * ==========================================================
 */

function onOpenOld(){

  SpreadsheetApp
  .getUi()
  .createMenu("ERP Terralácteo")

  .addItem(
      "Abrir ERP",
      "abrirERP"
  )

  .addSeparator()

  .addItem(
      "Dashboard",
      "abrirDashboard"
  )

  .addItem(
      "Recepción",
      "abrirRecepcion"
  )

  .addItem(
      "Producción",
      "abrirProduccion"
  )

  .addItem(
      "Compras",
      "abrirCompras"
  )

  .addItem(
      "Inventario",
      "abrirInventario"
  )

  .addItem(
      "Despachos",
      "abrirDespachos"
  )

  .addItem(
      "Facturación",
      "abrirFacturacion"
  )

  .addItem(
      "Pagos",
      "abrirPagos"
  )

  .addItem(
      "Clientes",
      "abrirClientes"
  )

  .addItem(
      "Proveedores",
      "abrirProveedores"
  )

  .addToUi();

}