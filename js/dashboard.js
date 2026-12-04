
/*
========================================================
DASHBOARD PLADECO OLMUÉ 2027–2031
Archivo: dashboard.js

Descripción:
Coordina la carga de estadísticas, indicadores,
gráficos y actualización de información en tiempo real.
========================================================
*/


// ======================================
// ESTADO DEL DASHBOARD
// ======================================

let estadisticasDashboard = null;

let filtrosDashboardActivos = {};

let canalRealtimeDashboard = null;

let temporizadorRealtimeDashboard = null;

let actualizandoRealtime = false;

let actualizacionRealtimePendiente = false;

// ======================================
// ANIMACIÓN INICIAL DE KPI
// ======================================

// Los KPI se animan solamente durante la primera carga.
let kpisInicializados = false;
let temporizadorGraficosIniciales = null;
// Permite cancelar una animación si llega una actualización
// mientras el contador todavía está avanzando.
const animacionesKPI = new WeakMap();

// Respetar la preferencia de accesibilidad del navegador.
const reducirMovimientoKPI =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;


// ======================================
// ANIMAR VALORES NUMÉRICOS
// ======================================

function actualizarValorKPI(elemento, valor, animar = false) {

    if (!elemento) return;

    // Cancelar una animación anterior del mismo elemento.
    const animacionAnterior = animacionesKPI.get(elemento);

    if (animacionAnterior) {
        cancelAnimationFrame(animacionAnterior);
        animacionesKPI.delete(elemento);
    }

    // Validar que exista un valor numérico.
    if (
        valor === null ||
        valor === undefined ||
        valor === "" ||
        !Number.isFinite(Number(valor))
    ) {
        elemento.textContent = "—";
        return;
    }

    const valorFinal = Number(valor);

    const formatoNumero = new Intl.NumberFormat("es-CL", {
        maximumFractionDigits: 2
    });

    // Si no corresponde animar, mostrar directamente el resultado.
    if (!animar || reducirMovimientoKPI) {

        elemento.textContent = formatoNumero.format(valorFinal);

        return;
    }

    const duracion = 1000;
    const inicio = performance.now();

    function avanzarContador(tiempoActual) {

        const progreso = Math.min(
            (tiempoActual - inicio) / duracion,
            1
        );

        // Curva de aceleración y desaceleración.
        const progresoSuavizado =
            1 - Math.pow(1 - progreso, 4);

        const valorActual =
            valorFinal * progresoSuavizado;

        elemento.textContent =
            formatoNumero.format(valorActual);

        if (progreso < 1) {

            const siguienteAnimacion =
                requestAnimationFrame(avanzarContador);

            animacionesKPI.set(
                elemento,
                siguienteAnimacion
            );

        } else {

            elemento.textContent =
                formatoNumero.format(valorFinal);

            animacionesKPI.delete(elemento);
        }
    }

    const primeraAnimacion =
        requestAnimationFrame(avanzarContador);

    animacionesKPI.set(elemento, primeraAnimacion);
}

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

function actualizarIndicadores(datos, animar = false) {

    const indicadores = datos.indicadores || {};

    const elementos = {
        totalRespuestas: document.getElementById("total-respuestas"),
        primeraRespuesta: document.getElementById("primera-respuesta"),
        ultimaRespuesta: document.getElementById("ultima-respuesta"),
        ultimaActualizacion: document.getElementById("ultima-actualizacion")
    };

    // KPI: total de respuestas.
    actualizarValorKPI(
        elementos.totalRespuestas,
        indicadores.totalRespuestas,
        animar
    );

    if (elementos.primeraRespuesta) {
        elementos.primeraRespuesta.textContent =
            formatearFecha(indicadores.primeraRespuesta);
    }

    if (elementos.ultimaRespuesta) {
        elementos.ultimaRespuesta.textContent =
            formatearFecha(indicadores.ultimaRespuesta);
    }

    if (elementos.ultimaActualizacion) {

        if (datos.actualizadoEn) {

            const fecha = new Date(datos.actualizadoEn);

            elementos.ultimaActualizacion.textContent =
                new Intl.DateTimeFormat("es-CL", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: false,
                    timeZone: "America/Santiago"
                }).format(fecha);

        } else {

            elementos.ultimaActualizacion.textContent = "—";

        }
    }
}


// ======================================
// ACTUALIZAR DIAGNÓSTICO COMUNAL
// ======================================

function actualizarDiagnostico(datos, animar = false) {

    const diagnostico = datos.diagnostico || {};

    const elementos = {
        fortalezas: document.getElementById("total-fortalezas"),
        desafios: document.getElementById("total-desafios"),
        vision: document.getElementById("total-vision")
    };

    // KPI: fortalezas.
    actualizarValorKPI(
        elementos.fortalezas,
        diagnostico.fortalezas,
        animar
    );

    // KPI: desafíos.
    actualizarValorKPI(
        elementos.desafios,
        diagnostico.desafios,
        animar
    );

    // KPI: visión futura.
    actualizarValorKPI(
        elementos.vision,
        diagnostico.visionFutura,
        animar
    );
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

    const animarKPIs = !kpisInicializados;

    // Actualizar KPI y diagnóstico inmediatamente.
    actualizarIndicadores(datos, animarKPIs);
    actualizarDiagnostico(datos, animarKPIs);

    kpisInicializados = true;

    // Actualizar iniciativas.
    actualizarIniciativasCondicionales(datos);

    // Cancelar una actualización gráfica pendiente.
    if (temporizadorGraficosIniciales !== null) {
        clearTimeout(temporizadorGraficosIniciales);
        temporizadorGraficosIniciales = null;
    }

    // Separar la animación inicial de la construcción de gráficos.
    if (typeof actualizarGraficosDashboard === "function") {

        if (animarKPIs) {

            temporizadorGraficosIniciales = setTimeout(() => {

                actualizarGraficosDashboard(datos);

                temporizadorGraficosIniciales = null;

            }, 1200);

        } else {

            actualizarGraficosDashboard(datos);

        }
    }

    console.log("Dashboard actualizado correctamente.");
}
// ======================================
// GESTIÓN CENTRALIZADA DE FILTROS
// ======================================

// Copiar filtros para evitar modificar accidentalmente
// el estado original, especialmente el array de organizaciones.

function copiarFiltrosDashboard(filtros = {}) {

    const copia = { ...filtros };

    if (Array.isArray(filtros.organizaciones)) {
        copia.organizaciones = [...filtros.organizaciones];
    }

    return copia;
}


// ======================================
// SINCRONIZAR CONTROLES HTML
// ======================================

function sincronizarControlesFiltrosDashboard(filtros = {}) {

    const controles = {
        fechaInicio: document.getElementById("filtro-fecha-inicio"),
        fechaFin: document.getElementById("filtro-fecha-fin"),
        edad: document.getElementById("filtro-edad"),
        genero: document.getElementById("filtro-genero"),
        sector: document.getElementById("filtro-sector"),
        puebloOriginario: document.getElementById(
            "filtro-pueblo-originario"
        ),
        organizaciones: document.getElementById(
            "filtro-organizaciones"
        )
    };

    // Sincronizar filtros de selección simple y fechas.
    Object.entries(controles).forEach(([dimension, control]) => {

        if (!control || dimension === "organizaciones") {
            return;
        }

        control.value = filtros[dimension] ?? "";

    });

    // Sincronizar selección múltiple de organizaciones.
    const selectorOrganizaciones = controles.organizaciones;

    if (selectorOrganizaciones) {

        const organizacionesSeleccionadas =
            Array.isArray(filtros.organizaciones)
                ? filtros.organizaciones
                : [];

        Array.from(selectorOrganizaciones.options).forEach(option => {

            option.selected =
                organizacionesSeleccionadas.includes(option.value);

        });

    }
}


// ======================================
// ACTUALIZAR FILTROS DESDE LOS GRÁFICOS
// ======================================

async function actualizarFiltroDesdeGrafico(dimension, valor) {

    const dimensionesPermitidas = [
        "edad",
        "genero",
        "sector",
        "organizaciones",
        "puebloOriginario"
    ];

    // Evitar modificaciones desde dimensiones no admitidas.
    if (!dimensionesPermitidas.includes(dimension)) {
        console.warn(
            `Dimensión de filtro no reconocida: ${dimension}`
        );
        return;
    }

    if (valor === null || valor === undefined || valor === "") {
        return;
    }

    // Trabajar sobre una copia de los filtros actuales.
    const nuevosFiltros = copiarFiltrosDashboard(
        filtrosDashboardActivos
    );

    const valorSeleccionado = String(valor);

    // ORGANIZACIONES: permite seleccionar varias categorías.
    if (dimension === "organizaciones") {

        const seleccionadas = Array.isArray(
            nuevosFiltros.organizaciones
        )
            ? [...nuevosFiltros.organizaciones]
            : [];

        const indice = seleccionadas.indexOf(valorSeleccionado);

        if (indice >= 0) {

            // Si ya estaba seleccionada, quitarla.
            seleccionadas.splice(indice, 1);

        } else {

            // Si no estaba seleccionada, agregarla.
            seleccionadas.push(valorSeleccionado);

        }

        if (seleccionadas.length > 0) {

            nuevosFiltros.organizaciones = seleccionadas;

        } else {

            delete nuevosFiltros.organizaciones;

        }

    } else {

        // RESTO DE DIMENSIONES: una categoría por dimensión.
        if (
            String(nuevosFiltros[dimension] ?? "") ===
            valorSeleccionado
        ) {

            // Segundo clic sobre la misma categoría: quitar filtro.
            delete nuevosFiltros[dimension];

        } else {

            // Seleccionar o reemplazar la categoría.
            nuevosFiltros[dimension] = valorSeleccionado;

        }

    }

    console.log(
        "Filtros actualizados desde gráfico:",
        nuevosFiltros
    );

    // Aplicar el conjunto completo de filtros.
    try {

        await cargarDashboard(nuevosFiltros);

    } catch (error) {

        console.error(
            "No fue posible aplicar el filtro del gráfico:",
            error
        );

    }
}
// ======================================
// CARGAR DASHBOARD
// ======================================

async function cargarDashboard(filtros = {}) {

    // Guardar los últimos filtros aplicados.
    filtrosDashboardActivos =
        copiarFiltrosDashboard(filtros);

    // Mantener sincronizados los controles HTML.
    sincronizarControlesFiltrosDashboard(
        filtrosDashboardActivos
    );

    try {

        const inicioConsulta = performance.now();

console.log("Consultando estadísticas de PLADECO...");

const datos = await obtenerEstadisticasDashboard(
    filtrosDashboardActivos
);

const finConsulta = performance.now();

console.log(
    `Tiempo de consulta: ${((finConsulta - inicioConsulta) / 1000).toFixed(2)} segundos`
);

const inicioActualizacion = performance.now();

actualizarDashboard(datos);

console.log(
    `Tiempo de actualización visual: ${((performance.now() - inicioActualizacion) / 1000).toFixed(2)} segundos`
);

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
// ESTADO DE CONEXIÓN REALTIME
// ======================================

function actualizarEstadoConexion(estado, mensaje) {

    const contenedor = document.getElementById(
        "estado-conexion"
    );

    const texto = document.getElementById(
        "texto-conexion"
    );

    if (!contenedor || !texto) return;

    contenedor.classList.remove(
        "conectado",
        "reconectando",
        "desconectado"
    );

    contenedor.classList.add(estado);

    texto.textContent = mensaje;
}


// ======================================
// PROGRAMAR ACTUALIZACIÓN AUTOMÁTICA
// ======================================

function programarActualizacionDashboard() {

    // Agrupar notificaciones consecutivas.
    clearTimeout(temporizadorRealtimeDashboard);

    temporizadorRealtimeDashboard = setTimeout(() => {

        ejecutarActualizacionRealtime();

    }, 700);
}


// ======================================
// EJECUTAR ACTUALIZACIÓN REALTIME
// ======================================

async function ejecutarActualizacionRealtime() {

    // Si ya existe una actualización en curso,
    // dejamos pendiente una nueva consulta.
    if (actualizandoRealtime) {

        actualizacionRealtimePendiente = true;

        return;
    }

    actualizandoRealtime = true;

    try {

        do {

            actualizacionRealtimePendiente = false;

            console.log(
                "Nueva respuesta detectada. Actualizando dashboard..."
            );

            await cargarDashboard(
                copiarFiltrosDashboard(filtrosDashboardActivos)
            );

        } while (actualizacionRealtimePendiente);

    } catch (error) {

        console.error(
            "Error al actualizar dashboard mediante Realtime:",
            error
        );

    } finally {

        actualizandoRealtime = false;
    }
}


// ======================================
// CONECTAR SUPABASE REALTIME
// ======================================

function conectarRealtimeDashboard() {

    if (canalRealtimeDashboard) {
        console.warn("Realtime ya está inicializado.");
        return;
    }

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {

        console.error(
            "No se encuentra el cliente de Supabase."
        );

        actualizarEstadoConexion(
            "desconectado",
            "Sin conexión"
        );

        return;
    }

    actualizarEstadoConexion(
        "reconectando",
        "Conectando..."
    );

    console.log("Conectando a Supabase Realtime...");

    canalRealtimeDashboard = supabaseClient
        .channel("dashboard-pladeco")

        .on(
            "broadcast",
            {
                event: "actualizacion"
            },
            (payload) => {

                console.log(
                    "Notificación recibida desde Supabase:",
                    payload
                );

                if (
                    payload?.payload?.tipo === "nueva_respuesta"
                ) {

                    programarActualizacionDashboard();

                }

            }
        )

        .subscribe((estado, error) => {

            console.log(
                "Estado Supabase Realtime:",
                estado
            );

            if (estado === "SUBSCRIBED") {

                actualizarEstadoConexion(
                    "conectado",
                    "En tiempo real"
                );

            } else if (
                estado === "CHANNEL_ERROR" ||
                estado === "TIMED_OUT" ||
                estado === "CLOSED"
            ) {

                actualizarEstadoConexion(
                    "desconectado",
                    "Sin conexión"
                );

                if (error) {
                    console.error(
                        "Error de conexión Realtime:",
                        error
                    );
                }

            } else {

                actualizarEstadoConexion(
                    "reconectando",
                    "Reconectando..."
                );

            }

        });
}


// ======================================
// DESCONECTAR SUPABASE REALTIME
// ======================================

async function desconectarRealtimeDashboard() {

    clearTimeout(temporizadorRealtimeDashboard);

    if (!canalRealtimeDashboard) return;

    const canal = canalRealtimeDashboard;

    canalRealtimeDashboard = null;

    try {

        await supabaseClient.removeChannel(canal);

        console.log(
            "Conexión Realtime cerrada."
        );

    } catch (error) {

        console.error(
            "Error al cerrar conexión Realtime:",
            error
        );

    }
}


// ======================================
// INICIALIZACIÓN
// ======================================

document.addEventListener("DOMContentLoaded", () => {

    // Establecer conexión en tiempo real.
    conectarRealtimeDashboard();

    // Cargar estadísticas iniciales.
    cargarDashboard().catch(() => {

        console.error(
            "Error en la carga inicial del dashboard."
        );

    });

});


// ======================================
// LIMPIEZA AL ABANDONAR LA PÁGINA
// ======================================

window.addEventListener("pagehide", () => {

    clearTimeout(temporizadorRealtimeDashboard);

    if (canalRealtimeDashboard) {

        const canal = canalRealtimeDashboard;

        canalRealtimeDashboard = null;

        supabaseClient.removeChannel(canal);

    }

});
