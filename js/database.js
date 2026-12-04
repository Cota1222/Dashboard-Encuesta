
/*
========================================================
DASHBOARD PLADECO OLMUÉ 2027–2031
Archivo: database.js

Descripción:
Consulta las estadísticas agregadas de la Edge Function
dashboard-pladeco y envía los filtros seleccionados.
========================================================
*/

// ======================================
// ENDPOINT
// ======================================

const DASHBOARD_ENDPOINT =
    `${SUPABASE_URL}/functions/v1/dashboard-pladeco`;


// ======================================
// CONSULTAR ESTADÍSTICAS
// ======================================

async function obtenerEstadisticasDashboard(filtros = {}) {

    try {

        // Construir parámetros de consulta.
        const parametros = new URLSearchParams();

        // Fechas.
        if (filtros.fechaInicio) {
            parametros.set("fechaInicio", filtros.fechaInicio);
        }

        if (filtros.fechaFin) {
            parametros.set("fechaFin", filtros.fechaFin);
        }

        // Rango etario.
        if (filtros.edad) {
            parametros.set("edad", filtros.edad);
        }

        // Género.
        if (filtros.genero) {
            parametros.set("genero", filtros.genero);
        }

        // Sector.
        if (filtros.sector) {
            parametros.set("sector", filtros.sector);
        }

        // Organizaciones: permite múltiples valores.
        if (Array.isArray(filtros.organizaciones)) {

            filtros.organizaciones.forEach(organizacion => {

                if (organizacion) {
                    parametros.append("organizacion", organizacion);
                }

            });

        }

        // Pertenencia a pueblo originario.
        if (filtros.puebloOriginario) {
            parametros.set(
                "puebloOriginario",
                filtros.puebloOriginario
            );
        }

        // Construir URL final.
        const query = parametros.toString();

        const url = query
            ? `${DASHBOARD_ENDPOINT}?${query}`
            : DASHBOARD_ENDPOINT;

        console.log("Consultando dashboard con filtros:", filtros);

        // Consultar Edge Function.
        const respuesta = await fetch(url, {

            method: "GET",

            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Content-Type": "application/json"
            }

        });

        // Comprobar respuesta.
        if (!respuesta.ok) {

            const error = await respuesta.json().catch(() => ({}));

            throw new Error(
                error.error || `Error HTTP ${respuesta.status}`
            );

        }

        const datos = await respuesta.json();

        console.log("Estadísticas del dashboard:", datos);

        return datos;

    } catch (error) {

        console.error(
            "Error obteniendo estadísticas del dashboard:",
            error
        );

        throw error;

    }

}
