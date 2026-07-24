/**
 * ==================================================
 * MOTOR DE INTERFAZ
 * ==================================================
 */

function abrirFormulario(modulo){

  const plantilla = HtmlService.createTemplateFromFile("UIX");

plantilla.modulo = modulo;

const html = plantilla
  .evaluate()
  .setTitle(modulo);

  SpreadsheetApp.getUi()
    .showSidebar(html);

}

function menuNuevaRecepcion(){

  abrirFormulario("Recepción");

}

function obtenerFormulario(modulo){

  const hoja = getSheet("50_Interfaces");

  const datos = hoja.getDataRange().getValues();

  const campos=[];

  for(let i=1;i<datos.length;i++){

    if(datos[i][UI.MODULO] != modulo) continue;

    campos.push({

      Modulo: datos[i][UI.MODULO],

      Pantalla: datos[i][UI.PANTALLA],

      Campo: datos[i][UI.CAMPO],

      Tipo: datos[i][UI.TIPO_CONTROL],

      Origen: datos[i][UI.ORIGEN_DATOS],

      Visible: datos[i][UI.VISIBLE],

      Obligatorio: datos[i][UI.OBLIGATORIO],

      Editable: datos[i][UI.EDITABLE],

      Valor_Por_Defecto: datos[i][UI.VALOR_POR_DEFECTO],

      Calculado: datos[i][UI.CALCULADO_POR],

      Observaciones: datos[i][UI.OBSERVACIONES],

      Orden:Number(datos[i][UI.ORDEN]),

      Grupo:datos[i][UI.GRUPO]

    });

  }

  campos.sort((a,b)=>a.Orden-b.Orden);

  return campos;

}


/**
 * ==========================================================
 * OBTENER OPCIONES PARA LISTAS DESPLEGABLES
 * ==========================================================
 */

function obtenerOpciones(origen, tipoProveedor) {

  try {

    Logger.log("Origen recibido: " + origen);

    // Catálogos almacenados en 20_Catalogos
const catalogos = [
  "Unidad",
  "Motivo_Merma",
  "Familia",
  "Presentacion",
  "Estado",
  "Tipo_Producto",
  "Tipo_Cliente",
  "Tipo_Proveedor",
  "Metodo_Pago",
  "Estado_Factura",
  "Tipo_Gasto",
  "Tipo_Insumo",
  "Unidad_Compra",
  "Estado_Pago",
  "Tipo_Movimiento"
];

if (catalogos.includes(origen)) {

  const datosCatalogo = leerTabla("20_Catalogos");

  Logger.log("Total catálogo: " + datosCatalogo.length);
  Logger.log("Buscando tipo: " + origen);

  const resultado = datosCatalogo
    .filter(c =>
      String(c.Activo).trim() === "SI" &&
      String(c.Tipo).trim() === origen
    )
    .sort((a,b)=>Number(a.Orden_Visual)-Number(b.Orden_Visual))
    .map(c => ({
      id: c.Codigo,
      nombre: c.Valor
    }));

  Logger.log("Opciones encontradas: " + resultado.length);

  return resultado;

}

// Si no es un catálogo, leer la hoja normalmente
const datos = leerTabla(origen);


    Logger.log("Registros: " + datos.length);

    // PRODUCTORES
    if (origen === "04_Proveedores") {
      return datos
        .filter(f =>
          f.Activo === "SI" &&
          (!tipoProveedor || f.Tipo_Proveedor === tipoProveedor)
        )
        .map(f => ({
          id: f.ID_Proveedor,
          nombre: f.Nombre_Comercial
        }));
    }

    // PRODUCTOS
    if (origen === "01_Productos") {
      return datos
        .filter(f => f.Activo === "SI")
        .map(f => ({
          id: f.ID_Producto,
          nombre: f.Nombre_Producto
        }));
    }

    // RECETAS
if (origen === "03_Recetas") {

  return datos
    .filter(f => f.Activo === "SI")
    .map(f => ({
      id: f.ID_Receta,
      nombre: f.Nombre_Receta
    }));

}

    // INSUMOS
    if (origen === "02_Insumos") {
      return datos
        .filter(f => f.Activo === "SI")
        .map(f => ({
          id: f.ID_Insumo,
          nombre: f.Nombre_Insumo
        }));
    }

    // CLIENTES
    if (origen === "05_Clientes") {
      return datos
        .filter(f => f.Activo === "SI")
        .map(f => ({
          id: f.ID_Cliente,
          nombre: f.Nombre
        }));
    }

    // Valor por defecto para cualquier otra hoja
    return datos.map(f => ({
      id: f.ID || "",
      nombre: f.Nombre || ""
    }));

  } catch (e) {

    Logger.log("ERROR EN obtenerOpciones");
    Logger.log(e);

    throw e;

  }

}

    
/**
 * ==========================================================
 * OBTENER RECETAS POR PRODUCTO
 * ==========================================================
 */
function obtenerRecetasPorProducto(idProducto){

  const datos = leerTabla("03_Recetas");

  Logger.log("==================================");
  Logger.log("Producto recibido: [%s]", idProducto);

  datos.forEach(r => {
    Logger.log(
      "Receta=%s | Producto=[%s] | Activo=[%s]",
      r.ID_Receta,
      r.ID_Producto_Base,
      r.Activo
    );
  });

  const resultado = datos.filter(r =>
    String(r.Activo).trim() === "SI" &&
    String(r.ID_Producto_Base).trim() === String(idProducto).trim()
  );

  Logger.log("Coincidencias: %s", resultado.length);

  return resultado.map(r => ({
    id: r.ID_Receta,
    nombre: `${r.Nombre_Receta} v${r.Version}`
  }));
}