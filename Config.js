/**
 * ==========================================================
 * ERP TERRALÁCTEO
 * Configuración Global
 * ==========================================================
 */

const ERP = {

  SHEETS: { 

    DASHBOARD: "00_Dashboard",

    PRODUCTOS: "01_Productos",
    INSUMOS: "02_Insumos",
    RECETAS: "03_Recetas",
    PROVEEDORES: "04_Proveedores",
    CLIENTES: "05_Clientes",

    RECEPCION_LECHE: "06_Recepcion_Leche",
    PRODUCCION: "07_Produccion",
    CAVA: "08_Cava",
    DESPACHOS: "09_Despachos",

    COMPRAS: "10_Compras",
    GASTOS: "11_Gastos",
    NOMINA: "12_Nomina",

    INVENTARIO_INSUMOS: "13_Inventario_Insumos",
    INVENTARIO_PT: "14_Inventario_PT",

    CUENTAS_COBRAR: "15_Cuentas_Por_Cobrar",
    PLAN_COMPRA: "16_Plan_Compra",
    CAJA: "17_Caja",

    LOG: "18_Log",
    PARAMETROS: "19_Parametros",
    CATALOGOS: "20_Catalogos",

    AJUSTES: "21_Ajustes_Inventario",
    FACTURACION: "22_Facturacion",
    LISTAS: "23_Listas",

    COSTEO: "24_Costeo_Produccion",
    RECETAS_DETALLE: "25_Recetas_Detalle",
    CALIDAD: "26_Control_Calidad",
    PRODUCCION_CONSUMOS:"27_Produccion_Consumos",

    MOVIMIENTOS_INVENTARIO:"28_Movimientos_Inventario",

    DETALLE_DESPACHO:"29_Despachos_Detalle",
    COMPRAS_DETALLE: "30_Compras_Detalle",
    FACTURAS_DETALLE: "31_Facturas_Detalle",

    CUENTAS_PAGAR: "32_Cuentas_Por_Pagar",
    PAGOS: "33_Pagos",

    DEVOLUCIONES: "34_Devoluciones",
    MANTENIMIENTO: "35_Mantenimiento",
    ACTIVOS: "36_Activos_Fijos",

    PRODUCCION_PROGRAMADA: "37_Produccion_Programada",

    USUARIOS: "38_Usuarios",
    PERMISOS: "39_Permisos",
    AUDITORIA: "40_Auditoria",

    DICCIONARIO: "41_Diccionario_ERP",
    MAPA_OPERATIVO: "43_Mapa_Operativo_ERP",
    REGLAS: "44_Reglas_Negocio",
    EVENTOS: "45_Eventos_ERP",
    CASOS_USO: "46_Casos_Uso",
    INTERFACES:"50_Interfaces",

  },

  INSUMOS:{
    LECHE_CRUDA:"INS0001"
  }

};

/**
 * ==========================================================
 * COLUMNAS 50_INTERFACES
 * ==========================================================
 */

const UI = {

  MODULO:0,

  PANTALLA:1,

  CAMPO:2,

  TIPO_CONTROL:3,

  ORIGEN_DATOS:4,

  VISIBLE:5,

  OBLIGATORIO:6,

  EDITABLE:7,

  VALOR_POR_DEFECTO:8,

  CALCULADO_POR:9,

  OBSERVACIONES:10,

  ORDEN:11,

  GRUPO:12

};