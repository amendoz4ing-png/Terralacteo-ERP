/**
 * ==========================================================
 * ERP TERRALÁCTEO
 * Funciones reutilizables
 * ==========================================================
 */

/**
 * Devuelve el Spreadsheet activo
 */
function getSS() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Devuelve una hoja por nombre
 */
function getSheet(nombreHoja) {

  const hoja = getSS().getSheetByName(nombreHoja);

  if (!hoja) {
    throw new Error("No existe la hoja: " + nombreHoja);
  }

  return hoja;

}

/**
 * Fecha y hora actual
 */
function ahora() {
  return new Date();
}

/**
 * Usuario actual
 */
function usuarioActual() {

  return Session.getActiveUser().getEmail();

}

/**
 * Última fila con datos
 */
function ultimaFila(nombreHoja) {

  return getSheet(nombreHoja).getLastRow();

}

/**
 * Última columna
 */
function ultimaColumna(nombreHoja){

  return getSheet(nombreHoja).getLastColumn();

}

function prueba() {
  return ["hola"];
}

function pruebaLeerTabla(){

  const datos = leerTabla("06_Recepcion_Leche");

  Logger.log("ANTES DE RETORNAR");
  Logger.log(datos);

  return JSON.parse(JSON.stringify(datos));

}

function pruebaHTML() {

  return [
    {id: 1, nombre: "Uno"},
    {id: 2, nombre: "Dos"}
  ];

}