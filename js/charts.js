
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
// CONFIGURACIÓN DE NUBES DE CONCEPTOS
// ======================================

const GRUPOS_CONCEPTOS = [
    {
        titulo: "Diagnóstico comunal",
        descripcion: "Fortalezas, desafíos y visión futura de Olmué.",
        preguntas: [
            {
                id: "P08",
                titulo: "Fortalezas de Olmué"
            },
            {
                id: "P09",
                titulo: "Problemas y desafíos"
            },
            {
                id: "P10",
                titulo: "Visión futura al 2031"
            }
        ]
    },
    {
        titulo: "Propuestas temáticas",
        descripcion: "Conceptos presentes en las propuestas para cada área de desarrollo.",
        preguntas: [
            { id: "P11", titulo: "Participación" },
            { id: "P12", titulo: "Medio Ambiente" },
            { id: "P13", titulo: "Educación" },
            { id: "P14", titulo: "Cultura" },
            { id: "P15", titulo: "Salud" },
            { id: "P16", titulo: "Desarrollo Social" },
            { id: "P17", titulo: "Economía Local" },
            { id: "P18", titulo: "Gestión Municipal" },
            { id: "P19", titulo: "Infraestructura" },
            { id: "P20", titulo: "Vivienda" },
            { id: "P21", titulo: "Seguridad" }
        ]
    },
    {
        titulo: "Iniciativas condicionales",
        descripcion: "Conceptos presentes en las iniciativas de los grupos consultados.",
        preguntas: [
            { id: "C01", titulo: "Iniciativas de jóvenes de 17 años o menos" },
            { id: "C02", titulo: "Iniciativas de jóvenes de 18 a 29 años" },
            { id: "C03", titulo: "Iniciativas de personas mayores" },
            { id: "C04", titulo: "Iniciativas de mujeres" },
            { id: "C05", titulo: "Iniciativas de diversidades sexo-genéricas" },
            { id: "C07", titulo: "Iniciativas de pueblos originarios" }
        ]
    }
];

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
        delete instanciasGraficos[id];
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
// CREAR ESTRUCTURA HTML DE LAS NUBES
// ======================================

function crearEstructuraNubesConceptos() {

    const contenedor = document.getElementById("nubes-conceptos");

    if (!contenedor) {
        console.warn("No existe el contenedor de nubes de conceptos.");
        return;
    }

    contenedor.innerHTML = "";

    GRUPOS_CONCEPTOS.forEach(grupo => {

        const seccion = document.createElement("div");
        seccion.className = "wordcloud-group";

        const encabezado = document.createElement("div");
        encabezado.className = "wordcloud-group-heading";

        const titulo = document.createElement("h3");
        titulo.textContent = grupo.titulo;

        const descripcion = document.createElement("p");
        descripcion.className = "wordcloud-group-description";
        descripcion.textContent = grupo.descripcion;

        encabezado.appendChild(titulo);
        encabezado.appendChild(descripcion);

        const grilla = document.createElement("div");
        grilla.className = "wordcloud-grid";

        grupo.preguntas.forEach(pregunta => {

            const panel = document.createElement("article");
            panel.className = "wordcloud-panel";
            panel.id = `panel-nube-${pregunta.id}`;

            const tituloPanel = document.createElement("h4");
            tituloPanel.textContent = pregunta.titulo;

            const descripcionPanel = document.createElement("p");
            descripcionPanel.className = "wordcloud-description";
            descripcionPanel.textContent = pregunta.id;

            const contenedorGrafico = document.createElement("div");
            contenedorGrafico.className = "wordcloud-container";

            const canvas = document.createElement("canvas");
            canvas.id = `nube-${pregunta.id}`;
            canvas.setAttribute(
                "aria-label",
                `Nube de conceptos de ${pregunta.titulo}`
            );

            contenedorGrafico.appendChild(canvas);

            panel.appendChild(tituloPanel);
            panel.appendChild(descripcionPanel);
            panel.appendChild(contenedorGrafico);

            grilla.appendChild(panel);
        });

        seccion.appendChild(encabezado);
        seccion.appendChild(grilla);

        contenedor.appendChild(seccion);
    });
}

// ======================================
// MENSAJE PARA NUBES SIN DATOS
// ======================================

function mostrarMensajeNube(id, mensaje) {

    const panel = document.getElementById(`panel-nube-${id}`);

    if (!panel) return;

    const contenedor = panel.querySelector(".wordcloud-container");

    if (!contenedor) return;

    contenedor.innerHTML = "";

    const mensajeElemento = document.createElement("p");
    mensajeElemento.className = "wordcloud-empty";
    mensajeElemento.textContent = mensaje;

    contenedor.appendChild(mensajeElemento);
}

// ======================================
// CREAR NUBE DE PALABRAS
// ======================================


function actualizarNubeConceptos(id, conceptos) {

    const panel = document.getElementById(`panel-nube-${id}`);
    const contenedor = panel?.querySelector(".wordcloud-container");

    if (!contenedor) {
        console.warn(`No existe el contenedor de la nube ${id}.`);
        return;
    }

    const clave = `nube-${id}`;

    // Destruir instancia anterior.
    if (instanciasGraficos[clave]) {
        instanciasGraficos[clave].destroy();
        delete instanciasGraficos[clave];
    }

    // Limpiar el contenedor y preparar un canvas nuevo.
    contenedor.innerHTML = "";

    // Validar datos.
    const datosValidos = Array.isArray(conceptos)
        ? conceptos.filter(item =>
            item &&
            typeof item.palabra === "string" &&
            item.palabra.trim() !== "" &&
            Number.isFinite(Number(item.frecuencia)) &&
            Number(item.frecuencia) > 0
        )
        : [];

    if (datosValidos.length === 0) {
        mostrarMensajeNube(
            id,
            "Todavía no hay conceptos disponibles para esta pregunta."
        );
        return;
    }

    const etiquetas = datosValidos.map(item => item.palabra);
    const valoresFrecuencia = datosValidos.map(
    item => Number(item.frecuencia)
);

const frecuenciaMin = Math.min(...valoresFrecuencia);
const frecuenciaMax = Math.max(...valoresFrecuencia);

const frecuencias = valoresFrecuencia.map(frecuencia => {

    if (frecuenciaMax === frecuenciaMin) {
        return 45;
    }

    const proporcion =
        (frecuencia - frecuenciaMin) /
        (frecuenciaMax - frecuenciaMin);

    return 30 + Math.pow(proporcion, 0.75) * 30;
});

    const colores = datosValidos.map(
        (_, indice) => COLORES.paleta[indice % COLORES.paleta.length]
    );

    // Crear un canvas nuevo.
    const canvas = document.createElement("canvas");
    canvas.id = `nube-${id}`;
    canvas.setAttribute(
        "aria-label",
        `Nube de conceptos de ${id}`
    );

    contenedor.appendChild(canvas);

    try {

        instanciasGraficos[clave] = new Chart(canvas, {

            type: "wordCloud",

            data: {
                labels: etiquetas,

                datasets: [{
    label: "Frecuencia del concepto",
    data: frecuencias,

    color: context =>
        colores[context.dataIndex] || COLORES.morado,

    fontFamily: "Arial",
    fontWeight: "700",

    padding: 0,

    minRotation: 0,
    maxRotation: 0,
    rotationSteps: 1,

    autoGrow: {
        maxTries: 100,
        scalingFactor: 1.01
    },

    fit: true
}]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: context =>
                                `${context.label}: ${context.raw} respuestas`
                        }
                    }
                }
            }
        });

    } catch (error) {

        console.error(
            `Error creando nube de conceptos ${id}:`,
            error
        );

        mostrarMensajeNube(
            id,
            "No fue posible generar esta nube de conceptos."
        );
    }
}

// ======================================
// ACTUALIZAR TODAS LAS NUBES
// ======================================

function actualizarNubesConceptos(datos) {

    crearEstructuraNubesConceptos();

    if (!datos || !datos.conceptos) {

        console.warn("No se recibieron datos de conceptos.");

        GRUPOS_CONCEPTOS.forEach(grupo => {
            grupo.preguntas.forEach(pregunta => {
                mostrarMensajeNube(
                    pregunta.id,
                    "No hay datos disponibles."
                );
            });
        });

        return;
    }

    GRUPOS_CONCEPTOS.forEach(grupo => {

        grupo.preguntas.forEach(pregunta => {

            const conceptos = datos.conceptos[pregunta.id] || [];

            actualizarNubeConceptos(
                pregunta.id,
                conceptos
            );
        });
    });

    console.log("Nubes de conceptos actualizadas.");
}

// ======================================
// ACTUALIZAR TODOS LOS GRÁFICOS
// ======================================

function actualizarGraficosDashboard(datos) {

    if (typeof Chart === "undefined") {
        console.error("Chart.js no está cargado.");
        return;
    }

    if (
        !Chart.registry ||
        !Chart.registry.getController("wordCloud")
    ) {
        console.error(
            "El complemento chartjs-chart-wordcloud no está cargado."
        );
        return;
    }

    console.log("DATOS PARA GRÁFICOS:", {
        actividad: datos.actividadSemanal,
        caracterizacion: datos.caracterizacion,
        propuestas: datos.propuestas
    });

    actualizarGraficoActividad(
        datos.actividadSemanal || []
    );

    crearGraficoDistribucion(
        "grafico-edad",
        datos.caracterizacion?.rangoEtario || {}
    );

    crearGraficoDistribucion(
        "grafico-genero",
        datos.caracterizacion?.genero || {}
    );

    crearGraficoDistribucion(
        "grafico-sector",
        datos.caracterizacion?.sector || {}
    );

    crearGraficoDistribucion(
        "grafico-organizaciones",
        datos.caracterizacion?.organizaciones || {}
    );

    crearGraficoDistribucion(
        "grafico-pueblos",
        datos.caracterizacion?.pertenenciaPuebloOriginario || {}
    );

    actualizarGraficoPropuestas(
        datos.propuestas || []
    );

    actualizarNubesConceptos(datos);

    console.log("Gráficos del dashboard actualizados.");
}
