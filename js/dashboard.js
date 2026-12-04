
/*
========================================================
DASHBOARD PLADECO OLMUÉ 2027–2031
Archivo: dashboard.js

Descripción:
Coordina la carga de estadísticas, indicadores,
gráficos y actualización de información.
========================================================
*/

// ======================================
// ESTADO DEL DASHBOARD
// ======================================

let estadisticasDashboard = null;

// ======================================
// FORMATO DE FECHAS
// ======================================

function formatearFecha(fecha) {

    if (!fecha) return "—";

    const valor = new Date(fecha);

    if (Number.isNaN(valor.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("es-CL", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(valor);
}

// ======================================
// ACTUALIZAR INDICADORES PRINCIPALES
// ======================================

function actualizarIndicadores(datos) {

    const indicadores = datos.indicadores || {};

    const elementos = {
        totalRespuestas: document.getElementById("total-respuestas"),
        primeraRespuesta: document.getElementById("primera-respuesta"),
        ultimaRespuesta: document.getElementById("ultima-respuesta"),
        ultimaActualizacion: document.getElementById("ultima-actualizacion")
    };

    if (elementos.totalRespuestas) {
        elementos.totalRespuestas.textContent =
            indicadores.totalRespuestas ?? "—";
    }

    if (elementos.primeraRespuesta) {
        elementos.primeraRespuesta.textContent =
            formatearFecha(indicadores.primeraRespuesta);
    }

    if (elementos.ultimaRespuesta) {
        elementos.ultimaRespuesta.textContent =
            formatearFecha(indicadores.ultimaRespuesta);
    }

    if (elementos.ultimaActualizacion) {
        elementos.ultimaActualizacion.textContent =
            formatearFecha(datos.actualizadoEn);
    }
}

// ======================================
// ACTUALIZAR DIAGNÓSTICO COMUNAL
// ======================================

function actualizarDiagnostico(datos) {

    const diagnostico = datos.diagnostico || {};

    const elementos = {
        fortalezas: document.getElementById("total-fortalezas"),
        desafios: document.getElementById("total-desafios"),
        vision: document.getElementById("total-vision")
    };

    if (elementos.fortalezas) {
        elementos.fortalezas.textContent =
            diagnostico.fortalezas ?? "—";
    }

    if (elementos.desafios) {
        elementos.desafios.textContent =
            diagnostico.desafios ?? "—";
    }

    if (elementos.vision) {
        elementos.vision.textContent =
            diagnostico.visionFutura ?? "—";
    }
}

// ======================================
// ACTUALIZAR INICIATIVAS CONDICIONALES
// ======================================

function actualizarIniciativasCondicionales(datos) {

    const contenedor = document.getElementById(
        "iniciativas-condicionales"
    );

    if (!contenedor) return;

    const iniciativas = datos.iniciativasCondicionales || {};

    const nombres = {
        C01: "Personas de 17 años o menos",
        C02: "Personas de 18 a 29 años",
        C03: "Personas de 60 años o más",
        C04: "Mujeres de la comuna",
        C05: "Diversidades sexo genéricas",
        C07: "Pueblos originarios"
    };

    contenedor.replaceChildren();

    Object.entries(nombres).forEach(([id, nombre]) => {

        const fila = document.createElement("div");
        fila.className = "conditional-row";

        const etiqueta = document.createElement("span");
        etiqueta.textContent = nombre;

        const valor = document.createElement("strong");
        valor.textContent = iniciativas[id] ?? "—";

        fila.append(etiqueta, valor);
        contenedor.appendChild(fila);
    });
}

// ======================================
// ACTUALIZAR TODOS LOS COMPONENTES
// ======================================

function actualizarDashboard(datos) {

    estadisticasDashboard = datos;

    actualizarIndicadores(datos);
    actualizarDiagnostico(datos);
    actualizarIniciativasCondicionales(datos);

    if (typeof actualizarGraficosDashboard === "function") {
        actualizarGraficosDashboard(datos);
    }

    console.log("Dashboard actualizado correctamente.");
}

// ======================================
// CARGAR DASHBOARD
// ======================================

async function cargarDashboard(filtros = {}) {

    try {

        console.log("Consultando estadísticas de PLADECO...");

        const datos = await obtenerEstadisticasDashboard(filtros);

        actualizarDashboard(datos);

        return datos;

    } catch (error) {

        console.error(
            "No fue posible cargar el dashboard:",
            error
        );

        throw error;
    }
}

// ======================================
// INICIALIZACIÓN
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    cargarDashboard().catch(() => {
        console.error("Error en la carga inicial del dashboard.");
    });

});
