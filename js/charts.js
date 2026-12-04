
/*
========================================================
DASHBOARD PLADECO OLMUÉ 2027–2031
Archivo: charts.js

Descripción:
Genera y actualiza los gráficos estadísticos
a partir de los datos agregados de Supabase.
========================================================
*/

// ======================================
// CONFIGURACIÓN VISUAL
// ======================================

const COLORES = {
    morado: "#7B2CBF",
    verde: "#2E7D32",
    azul: "#2196D2",
    naranjo: "#F4A261",
    rojo: "#D95D5D",
    gris: "#9CA3AF",
    paleta: [
        "#7B2CBF",
        "#2E7D32",
        "#2196D2",
        "#F4A261",
        "#D95D5D",
        "#6C8EAD",
        "#A78BFA",
        "#4D908E",
        "#E9C46A",
        "#8D99AE",
        "#BC6C25",
        "#577590"
    ]
};

const instanciasGraficos = {};

// ======================================
// OPCIONES GENERALES
// ======================================

function opcionesBase() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 18,
                    font: {
                        family: "Arial",
                        size: 11
                    }
                }
            }
        }
    };
}

// ======================================
// CREAR O ACTUALIZAR GRÁFICO
// ======================================

function crearGrafico(id, tipo, etiquetas, valores, opciones = {}) {

    const canvas = document.getElementById(id);

    if (!canvas || typeof Chart === "undefined") {
        console.warn(`No se pudo crear el gráfico: ${id}`);
        return;
    }

    if (instanciasGraficos[id]) {
        instanciasGraficos[id].destroy();
    }

    const esCircular = ["doughnut", "pie"].includes(tipo);

    instanciasGraficos[id] = new Chart(canvas, {
        type: tipo,

        data: {
            labels: etiquetas,
            datasets: [{
                data: valores,
                backgroundColor: esCircular
                    ? COLORES.paleta
                    : COLORES.morado,
                borderColor: esCircular
                    ? "#FFFFFF"
                    : COLORES.morado,
                borderWidth: esCircular ? 2 : 0,
                borderRadius: tipo === "bar" ? 5 : 0,
                maxBarThickness: 45
            }]
        },

        options: {
            ...opcionesBase(),

            ...opciones,

            plugins: {
                ...opcionesBase().plugins,
                ...opciones.plugins
            },

            scales: esCircular ? {} : {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 10
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    grid: {
                        color: "#EAECEF"
                    }
                }
            }
        }
    });
}

// ======================================
// GRÁFICO DE DISTRIBUCIONES
// ======================================

function crearGraficoDistribucion(id, distribucion) {

    const etiquetas = Object.keys(distribucion || {});
    const valores = Object.values(distribucion || {});

    crearGrafico(
        id,
        "doughnut",
        etiquetas,
        valores,
        {
            cutout: "62%"
        }
    );
}

// ======================================
// GRÁFICO DE ACTIVIDAD SEMANAL
// ======================================

function actualizarGraficoActividad(datos) {

    const etiquetas = datos.map(item => item.semana);
    const valores = datos.map(item => item.respuestas);

    crearGrafico(
        "grafico-actividad",
        "line",
        etiquetas,
        valores,
        {
            plugins: {
                legend: {
                    display: false
                }
            },
            elements: {
                line: {
                    tension: 0.3,
                    borderWidth: 3
                },
                point: {
                    radius: 4
                }
            }
        }
    );
}

// ======================================
// GRÁFICO DE PROPUESTAS
// ======================================

function actualizarGraficoPropuestas(datos) {

    const etiquetas = datos.map(item => item.tema);
    const valores = datos.map(item => item.respuestas);

    crearGrafico(
        "grafico-propuestas",
        "bar",
        etiquetas,
        valores,
        {
            indexAxis: "y",
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                },
                y: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    );
}

// ======================================
// ACTUALIZAR TODOS LOS GRÁFICOS
// ======================================

function actualizarGraficosDashboard(datos) {

    if (typeof Chart === "undefined") {
        console.error("Chart.js no está cargado.");
        return;
    }
console.log("DATOS PARA GRÁFICOS:", {
    actividad: datos.actividadSemanal,
    caracterizacion: datos.caracterizacion,
    propuestas: datos.propuestas
});
    actualizarGraficoActividad(datos.actividadSemanal || []);

    crearGraficoDistribucion(
        "grafico-edad",
        datos.caracterizacion.rangoEtario
    );

    crearGraficoDistribucion(
        "grafico-genero",
        datos.caracterizacion.genero
    );

    crearGraficoDistribucion(
        "grafico-sector",
        datos.caracterizacion.sector
    );

    crearGraficoDistribucion(
        "grafico-organizaciones",
        datos.caracterizacion.organizaciones
    );

    crearGraficoDistribucion(
    "grafico-pueblos",
    datos.caracterizacion.pertenenciaPuebloOriginario
);
console.log("DETALLE PROPUESTAS:", datos.propuestas);
console.table(datos.propuestas);
    actualizarGraficoPropuestas(datos.propuestas || []);

    console.log("Gráficos del dashboard actualizados.");
}
