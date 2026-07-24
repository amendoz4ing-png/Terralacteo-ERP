/**
 * ==========================================================
 * CALCULAR COSTO DE PRODUCCIÓN
 * ==========================================================
 */

function calcularCostoProduccion(idLoteProduccion){

    const produccion = buscarRegistro(
        ERP.SHEETS.PRODUCCION,
        "ID_Lote_Produccion",
        idLoteProduccion
    );

    const consumos = leerTabla(
        ERP.SHEETS.PRODUCCION_CONSUMOS
    ).filter(function(c){

        return c.ID_Lote_Produccion === idLoteProduccion;

    });

    let costoMateriaPrima = 0;

    consumos.forEach(function(c){

        costoMateriaPrima += Number(c.Costo_Total);

    });

    const costoEmpaques = 0;
    const costoManoObra = 0;
    const costoIndirecto = 0;

    const costoTotal =
        costoMateriaPrima +
        costoEmpaques +
        costoManoObra +
        costoIndirecto;

    const kg = Number(produccion.Rendimiento_Real);

    const costoKg = kg > 0 ? costoTotal / kg : 0;

    guardarRegistro(

        ERP.SHEETS.COSTEO,

        crearRegistroCosteo(

            produccion,
            costoMateriaPrima,
            costoEmpaques,
            costoManoObra,
            costoIndirecto,
            costoTotal,
            costoKg

        )

    );

    actualizarCampo(

        ERP.SHEETS.PRODUCCION,

        "ID_Lote_Produccion",

        idLoteProduccion,

        {

            Costo_Real: costoTotal

        }

    );

}

/**
 * ==========================================================
 * CREAR REGISTRO COSTEO
 * ==========================================================
 */

function crearRegistroCosteo(

    produccion,

    materiaPrima,

    empaques,

    manoObra,

    indirectos,

    total,

    costoKg

){

    return{

        ID_Costeo:

            generarID("COS"),

        Fecha_Inicio:

            produccion.Fecha_Inicio,

        Fecha_Fin:

            produccion.Fecha_Fin,

        Producto:

            produccion.ID_Receta,

        Lote:

            produccion.ID_Lote_Produccion,

        Kg_Producidos:

            produccion.Rendimiento_Real,

        Costo_Materia_Prima:

            materiaPrima,

        Costo_Empaques:

            empaques,

        Costo_Mano_Obra:

            manoObra,

        Costo_Gastos_Indirectos:

            indirectos,

        Costo_Total:

            total,

        Costo_por_kg:

            costoKg,

        Costo_por_Unidad:

            0,

        Margen:

            0,

        Observaciones:""

    };

}

function probarCosteo(){

    Logger.log("Lote enviado: LOT00016");

    calcularCostoProduccion("LOT00016");

}

