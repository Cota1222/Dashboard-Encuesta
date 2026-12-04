
/*
========================================================
DASHBOARD PLADECO OLMUÉ 2027–2031
Archivo: filters.js

Descripción:
Gestiona los filtros globales del dashboard y solicita
la actualización de las estadísticas.
========================================================
*/

// ======================================
// ELEMENTOS DEL PANEL
// ======================================

const elementosFiltros = {
    fechaInicio: document.getElementById("filtro-fecha-inicio"),
    fechaFin: document.getElementById("filtro-fecha-fin"),
    edad: document.getElementById("filtro-edad"),
    genero: document.getElementById("filtro-genero"),
    sector: document.getElementById("filtro-sector"),
    organizaciones: document.getElementById("filtro-organizaciones"),
    puebloOriginario: document.getElementById("filtro-pueblo-originario"),
    aplicar: document.getElementById("btn-aplicar-filtros"),
    limpiar: document.getElementById("btn-limpiar-filtros"),
    estado: document.getElementById("estado-filtros")
};

// ======================================
// OBTENER FILTROS SELECCIONADOS
// ======================================

function obtenerFiltrosSeleccionados() {

    const organizaciones = Array.from(
        elementosFiltros.organizaciones.selectedOptions
    ).map(opcion => opcion.value);

    return {
        fechaInicio: elementosFiltros.fechaInicio.value || null,
        fechaFin: elementosFiltros.fechaFin.value || null,
        edad: elementosFiltros.edad.value || null,
        genero: elementosFiltros.genero.value || null,
        sector: elementosFiltros.sector.value || null,
        organizaciones,
        puebloOriginario:
            elementosFiltros.puebloOriginario.value || null
    };
}

// ======================================
// VALIDAR FECHAS
// ======================================

function validarFiltros(filtros) {

    if (
        filtros.fechaInicio &&
        filtros.fechaFin &&
        filtros.fechaInicio > filtros.fechaFin
    ) {
        return "La fecha de inicio no puede ser posterior a la fecha de término.";
    }

    return null;
}

// ======================================
// ACTUALIZAR ESTADO VISUAL
// ======================================

function actualizarEstadoFiltros(mensaje, tipo = "normal") {

    if (!elementosFiltros.estado) return;

    elementosFiltros.estado.textContent = mensaje;
    elementosFiltros.estado.dataset.tipo = tipo;
}

// ======================================
// BLOQUEAR BOTONES DURANTE CONSULTA
// ======================================

function establecerEstadoCarga(cargando) {

    elementosFiltros.aplicar.disabled = cargando;
    elementosFiltros.limpiar.disabled = cargando;

    elementosFiltros.aplicar.textContent = cargando
        ? "Consultando..."
        : "Aplicar filtros";
}

// ======================================
// APLICAR FILTROS
// ======================================

async function aplicarFiltrosDashboard() {

    const filtros = obtenerFiltrosSeleccionados();

    const errorValidacion = validarFiltros(filtros);

    if (errorValidacion) {
        actualizarEstadoFiltros(errorValidacion, "error");
        return;
    }

    try {

        establecerEstadoCarga(true);

        actualizarEstadoFiltros(
            "Actualizando resultados...",
            "cargando"
        );

        const datos = await cargarDashboard(filtros);

        if (datos.privacidad?.estadisticasSuprimidas) {

            actualizarEstadoFiltros(
                datos.privacidad.mensaje ||
                "No hay suficientes respuestas para mostrar estadísticas con esta selección.",
                "advertencia"
            );

        } else {

            actualizarEstadoFiltros(
                "Resultados actualizados correctamente.",
                "exito"
            );

        }

    } catch (error) {

        actualizarEstadoFiltros(
            "No fue posible actualizar los resultados. Intenta nuevamente.",
            "error"
        );

    } finally {

        establecerEstadoCarga(false);

    }
}

// ======================================
// LIMPIAR FILTROS
// ======================================

async function limpiarFiltrosDashboard() {

    elementosFiltros.fechaInicio.value = "";
    elementosFiltros.fechaFin.value = "";
    elementosFiltros.edad.value = "";
    elementosFiltros.genero.value = "";
    elementosFiltros.sector.value = "";
    elementosFiltros.puebloOriginario.value = "";

    Array.from(elementosFiltros.organizaciones.options)
        .forEach(opcion => {
            opcion.selected = false;
        });

    try {

        establecerEstadoCarga(true);

        actualizarEstadoFiltros(
            "Restableciendo resultados generales...",
            "cargando"
        );

        const datos = await cargarDashboard({});

        if (datos.privacidad?.estadisticasSuprimidas) {

            actualizarEstadoFiltros(
                datos.privacidad.mensaje ||
                "No hay suficientes respuestas para mostrar estadísticas.",
                "advertencia"
            );

        } else {

            actualizarEstadoFiltros(
                "Se muestran nuevamente todos los resultados.",
                "exito"
            );

        }

    } catch (error) {

        actualizarEstadoFiltros(
            "No fue posible restablecer los resultados.",
            "error"
        );

    } finally {

        establecerEstadoCarga(false);

    }
}

// ======================================
// INICIALIZACIÓN
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    // Verificar que los controles existan.
    const controlesDisponibles = Object.values(elementosFiltros)
        .every(elemento => elemento !== null);

    if (!controlesDisponibles) {

        console.error(
            "No se encontraron todos los controles del panel de filtros."
        );

        return;
    }

    // Botón aplicar.
    elementosFiltros.aplicar.addEventListener(
        "click",
        aplicarFiltrosDashboard
    );

    // Botón limpiar.
    elementosFiltros.limpiar.addEventListener(
        "click",
        limpiarFiltrosDashboard
    );

    console.log("Filtros del dashboard inicializados.");

});
