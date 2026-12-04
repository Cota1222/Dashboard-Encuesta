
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
// CONTROL DE CARGA PROGRESIVA DE NUBES
// ======================================

let temporizadorNubesConceptos = null;
let procesoNubesConceptos = 0;
// Almacena la última versión procesada de cada nube.
const firmasNubesProcesadas = {};
// Control de animaciones: solo en la carga inicial.
let animarGraficosDashboard = true;

const reducirMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;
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

    const duracionAnimacion =
        animarGraficosDashboard && !reducirMovimiento
            ? 1500
            : 0;

    return {
        responsive: true,
        maintainAspectRatio: false,

        animation: {
            duration: duracionAnimacion,
            easing: "easeOutQuart"
        },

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

    const esCircular = ["doughnut", "pie"].includes(tipo);
    const esBarra = tipo === "bar";
    const esLinea = tipo === "line";

    const configuracionBase = opcionesBase();
    const esHorizontal = opciones.indexAxis === "y";

    // Animaciones específicas por tipo de gráfico.
    let animaciones = {};

    if (esBarra) {

        animaciones = esHorizontal
            ? { x: { from: 0 } }
            : { y: { from: 0 } };

    } else if (esLinea) {

        animaciones = {
            y: { from: 0 }
        };
    }

    // Preparar configuración del gráfico.
    const configuracion = {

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
                borderRadius: esBarra ? 5 : 0,
                maxBarThickness: 45
            }]
        },

        options: {

            ...configuracionBase,
            ...opciones,

            animation: {
                ...configuracionBase.animation,
                ...opciones.animation,

                animateRotate: esCircular,
                animateScale: esCircular
            },

            animations: {
                ...animaciones,
                ...opciones.animations
            },

            plugins: {
                ...configuracionBase.plugins,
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
                },

                ...opciones.scales
            }
        }
    };

    // ======================================
    // ACTUALIZAR INSTANCIA EXISTENTE
    // ======================================

    const graficoExistente = instanciasGraficos[id];

    if (
        graficoExistente &&
        graficoExistente.config.type === tipo
    ) {

        // Actualizar datos y configuración.
        graficoExistente.data = configuracion.data;
        graficoExistente.options = configuracion.options;

        // Actualizar el gráfico sin reconstruirlo.
        graficoExistente.update();

        return;
    }

    // ======================================
    // CREAR INSTANCIA NUEVA
    // ======================================

    if (graficoExistente) {
        graficoExistente.destroy();
        delete instanciasGraficos[id];
    }

    instanciasGraficos[id] = new Chart(
        canvas,
        configuracion
    );
}



// ======================================
// IDENTIFICAR DIMENSIÓN DE CADA GRÁFICO
// ======================================

function obtenerDimensionFiltroGrafico(id) {

    const dimensiones = {
        "grafico-edad": "edad",
        "grafico-genero": "genero",
        "grafico-sector": "sector",
        "grafico-organizaciones": "organizaciones",
        "grafico-pueblos": "puebloOriginario"
    };

    return dimensiones[id] || null;
}


// ======================================
// COMPROBAR CATEGORÍA SELECCIONADA
// ======================================

function categoriaSeleccionadaEnGrafico(dimension, categoria) {

    const filtros = filtrosDashboardActivos || {};

    if (dimension === "organizaciones") {

        return Array.isArray(filtros.organizaciones) &&
            filtros.organizaciones.includes(categoria);

    }

    return String(filtros[dimension] ?? "") === categoria;
}

// ======================================
// PALETAS ESTABLES POR GRÁFICO
// ======================================

const PALETAS_GRAFICOS = {

    "grafico-genero": {
        "Femenino": "#2E7D32",
        "Masculino": "#7B2CBF"
    },

    "grafico-edad": {
        "17 años o menos": "#7B2CBF",
        "18 a 29 años": "#2E7D32",
        "30 a 59 años": "#2196D2",
        "60 años o más": "#F4A261"
    },

    "grafico-sector": {
        "Lo Narváez": "#7B2CBF",
        "Olmué centro": "#2E7D32",
        "Granizo": "#2196D2",
        "Lo Salas": "#F4A261",
        "Otro sector": "#D95D5D"
    },

    "grafico-organizaciones": {
        "No participo en organizaciones": "#9CA3AF",
        "Junta de vecinos": "#7B2CBF",
        "Comité de vivienda": "#2E7D32",
        "Otro": "#F4A261",
        "Club Deportivo": "#2196D2",
        "Organización cultural": "#D95D5D"
    },

    "grafico-pueblos": {
        "Sí": "#2E7D32",
        "No": "#7B2CBF"
    }

};

// ======================================
// COLOR ESTABLE POR CATEGORÍA
// ======================================

function obtenerColorCategoria(id, categoria) {

    const paleta = PALETAS_GRAFICOS[id] || {};

    if (paleta[categoria]) {
        return paleta[categoria];
    }

    // Color alternativo estable según el nombre de la categoría
    const coloresAlternativos = COLORES.paleta;

    let hash = 0;

    for (let i = 0; i < categoria.length; i++) {
        hash = (hash * 31 + categoria.charCodeAt(i)) | 0;
    }

    const indice = Math.abs(hash) % coloresAlternativos.length;

    return coloresAlternativos[indice];
}
// ======================================
// GRÁFICO DE DISTRIBUCIONES
// CON FILTROS CRUZADOS
// ======================================

function crearGraficoDistribucion(id, distribucion) {

    const etiquetas = Object.keys(distribucion || {});
    console.log(`[CATEGORÍAS ${id}]`, etiquetas);
    const valores = Object.values(distribucion || {});

    const dimension = obtenerDimensionFiltroGrafico(id);

    // Colores originales de cada categoría.
    const colores = etiquetas.map(etiqueta =>
    obtenerColorCategoria(id, etiqueta)
);

    // Configurar interacción mediante clic.
    const opciones = {

        cutout: "62%",

        plugins: {

            legend: {
                position: "bottom"
            },

            tooltip: {
                callbacks: {
                    label: context =>
                        `${context.label}: ${context.raw} respuestas`
                }
            }

        },

        onClick: (evento, elementos, grafico) => {

            if (!dimension || !elementos.length) {
                return;
            }

            const indice = elementos[0].index;
            const categoria = grafico.data.labels[indice];

            if (categoria === undefined) return;

            actualizarFiltroDesdeGrafico(
                dimension,
                categoria
            );

        }

    };

    // Crear o actualizar utilizando la firma original.
    crearGrafico(
        id,
        "doughnut",
        etiquetas,
        valores,
        opciones
    );

    // ======================================
    // ACTUALIZAR COLORES DE SELECCIÓN
    // ======================================

    const grafico = instanciasGraficos[id];

    if (!grafico) return;

    const existeFiltroActivo =
        dimension === "organizaciones"
            ? Array.isArray(filtrosDashboardActivos?.organizaciones) &&
              filtrosDashboardActivos.organizaciones.length > 0
            : Boolean(filtrosDashboardActivos?.[dimension]);

    if (existeFiltroActivo) {

        grafico.data.datasets[0].backgroundColor =
            etiquetas.map((etiqueta, indice) => {

                const seleccionada =
                    categoriaSeleccionadaEnGrafico(
                        dimension,
                        etiqueta
                    );

                return seleccionada
                    ? colores[indice]
                    : "#D9D9D9";

            });

    } else {

        // Restaurar los colores originales si no hay filtro.
        grafico.data.datasets[0].backgroundColor = colores;

    }

    // Actualizar colores sin volver a ejecutar animaciones.
    grafico.update("none");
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
// COMPROBAR ESTRUCTURA DE LAS NUBES
// ======================================

function asegurarEstructuraNubesConceptos() {

    const contenedor = document.getElementById("nubes-conceptos");

    if (!contenedor) {
        console.warn("No existe el contenedor de nubes de conceptos.");
        return false;
    }

    // Comprobar que todos los paneles estén disponibles.
    const estructuraCompleta = GRUPOS_CONCEPTOS.every(grupo =>
        grupo.preguntas.every(pregunta => {

            const panel = document.getElementById(
                `panel-nube-${pregunta.id}`
            );

            return panel &&
                panel.querySelector(".wordcloud-container");

        })
    );

    // Si la estructura ya existe, no reconstruirla.
    if (estructuraCompleta) {
        return true;
    }

    console.warn(
        "Estructura de nubes incompleta. Reconstruyendo..."
    );

    // Destruir las instancias anteriores de WordCloud.
    GRUPOS_CONCEPTOS.forEach(grupo => {

        grupo.preguntas.forEach(pregunta => {

            const clave = `nube-${pregunta.id}`;

            if (instanciasGraficos[clave]) {
                instanciasGraficos[clave].destroy();
                delete instanciasGraficos[clave];
            }

            delete firmasNubesProcesadas[pregunta.id];

        });

    });

    crearEstructuraNubesConceptos();

    return GRUPOS_CONCEPTOS.every(grupo =>
        grupo.preguntas.every(pregunta =>
            document.getElementById(`panel-nube-${pregunta.id}`)
        )
    );
}


// ======================================
// GENERAR FIRMA DE UNA NUBE
// ======================================

function obtenerFirmaNube(conceptos) {

    const datosValidos = Array.isArray(conceptos)
        ? conceptos.filter(item =>
            item &&
            typeof item.palabra === "string" &&
            item.palabra.trim() !== "" &&
            Number.isFinite(Number(item.frecuencia)) &&
            Number(item.frecuencia) > 0
        )
        : [];

    return JSON.stringify(
        datosValidos.map(item => [
            item.palabra,
            Number(item.frecuencia)
        ])
    );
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
    return false;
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
    return false;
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
    maxTries: 3,
    scalingFactor: 1.2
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
return true;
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

    const inicioTotal = performance.now();

    // Medir creación de estructura.
    let inicio = performance.now();

    crearEstructuraNubesConceptos();

    console.log(
        "[RENDIMIENTO] Estructura de nubes:",
        (performance.now() - inicio).toFixed(2),
        "ms"
    );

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

    // Medir individualmente cada nube.
    GRUPOS_CONCEPTOS.forEach(grupo => {

        grupo.preguntas.forEach(pregunta => {

            const conceptos = datos.conceptos[pregunta.id] || [];

            inicio = performance.now();

            actualizarNubeConceptos(
                pregunta.id,
                conceptos
            );

            console.log(
                `[RENDIMIENTO] Nube ${pregunta.id}:`,
                (performance.now() - inicio).toFixed(2),
                "ms | Conceptos:",
                conceptos.length
            );
        });
    });

    console.log(
        "[RENDIMIENTO] TOTAL NUBES:",
        (performance.now() - inicioTotal).toFixed(2),
        "ms"
    );

    console.log("Nubes de conceptos actualizadas.");
}

// ======================================
// ACTUALIZAR NUBES SELECTIVAMENTE
// ======================================

function actualizarNubesConceptosProgresivo(datos) {

    // Cancelar cualquier proceso anterior.
    if (temporizadorNubesConceptos !== null) {
        clearTimeout(temporizadorNubesConceptos);
        temporizadorNubesConceptos = null;
    }

    // Identificar el proceso actual.
    const procesoActual = ++procesoNubesConceptos;

    const inicioTotal = performance.now();

    // Comprobar que la estructura HTML exista.
    if (!asegurarEstructuraNubesConceptos()) {
        return;
    }

    // ======================================
    // VALIDAR DATOS
    // ======================================

    if (!datos || !datos.conceptos) {

        console.warn("No se recibieron datos de conceptos.");

        GRUPOS_CONCEPTOS.forEach(grupo => {

            grupo.preguntas.forEach(pregunta => {

                if (
                    firmasNubesProcesadas[pregunta.id] !==
                    "__SIN_DATOS__"
                ) {

                    mostrarMensajeNube(
                        pregunta.id,
                        "No hay datos disponibles."
                    );

                    firmasNubesProcesadas[pregunta.id] =
                        "__SIN_DATOS__";

                }

            });

        });

        return;
    }

    // ======================================
    // IDENTIFICAR NUBES MODIFICADAS
    // ======================================

    const colaNubes = [];

    GRUPOS_CONCEPTOS.forEach(grupo => {

        grupo.preguntas.forEach(pregunta => {

            const conceptos =
                datos.conceptos[pregunta.id] || [];

            const firmaNueva = obtenerFirmaNube(conceptos);

            const firmaAnterior =
                firmasNubesProcesadas[pregunta.id];

            // Incluir solamente las nubes modificadas.
            if (firmaNueva !== firmaAnterior) {

                colaNubes.push({
                    id: pregunta.id,
                    conceptos: conceptos,
                    firma: firmaNueva
                });

            }

        });

    });

    // ======================================
    // NO HAY CAMBIOS
    // ======================================

    if (colaNubes.length === 0) {

        console.log(
            "[RENDIMIENTO] No hay nubes que necesiten actualización."
        );

        console.log(
            "[RENDIMIENTO] Se conservaron las 20 nubes existentes."
        );

        return;
    }

    console.log(
        `[RENDIMIENTO] Nubes modificadas: ${colaNubes.length} de 20.`
    );

    let indiceActual = 0;

    // ======================================
    // PROCESAR COLA DE ACTUALIZACIONES
    // ======================================

    function procesarSiguienteNube() {

        // Comprobar que el proceso siga vigente.
        if (procesoActual !== procesoNubesConceptos) {
            return;
        }

        // Comprobar si terminamos.
        if (indiceActual >= colaNubes.length) {

            temporizadorNubesConceptos = null;

            console.log(
                "[RENDIMIENTO] Actualización selectiva:",
                ((performance.now() - inicioTotal) / 1000).toFixed(2),
                "segundos"
            );

            console.log(
                "Nubes de conceptos actualizadas correctamente."
            );

            return;
        }

        const nube = colaNubes[indiceActual];

        const inicio = performance.now();

        // Actualizar solamente esta nube.
        const actualizacionCorrecta =
            actualizarNubeConceptos(
                nube.id,
                nube.conceptos
            );

        // Guardar la firma solamente si se actualizó correctamente.
        if (actualizacionCorrecta) {

            firmasNubesProcesadas[nube.id] =
                nube.firma;

        }

        console.log(
            `[RENDIMIENTO] Nube ${nube.id}:`,
            (performance.now() - inicio).toFixed(2),
            "ms | Conceptos:",
            nube.conceptos.length,
            actualizacionCorrecta
                ? "| Actualizada"
                : "| Error"
        );

        indiceActual++;

        // Dar tiempo al navegador antes de procesar la siguiente.
        temporizadorNubesConceptos = setTimeout(
            procesarSiguienteNube,
            80
        );
    }

    // ======================================
    // INICIAR PROCESAMIENTO
    // ======================================

    console.log(
        "[RENDIMIENTO] Iniciando procesamiento selectivo."
    );

    // Esperar las animaciones solamente en la carga inicial.
    const retrasoInicial =
        animarGraficosDashboard && !reducirMovimiento
            ? 1800
            : 0;

    temporizadorNubesConceptos = setTimeout(
        procesarSiguienteNube,
        retrasoInicial
    );
}

// ======================================
// ACTUALIZAR TODOS LOS GRÁFICOS
// ======================================

function actualizarGraficosDashboard(datos) {

    const inicioTotal = performance.now();

    function medirTiempo(nombre, funcion) {

        const inicio = performance.now();

        funcion();

        console.log(
            `[RENDIMIENTO] ${nombre}:`,
            (performance.now() - inicio).toFixed(2),
            "ms"
        );
    }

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

    // ACTIVIDAD
    medirTiempo("Gráfico actividad", () => {

        actualizarGraficoActividad(
            datos.actividadSemanal || []
        );

    });

    // CARACTERIZACIÓN
    medirTiempo("Gráfico edad", () => {

        crearGraficoDistribucion(
            "grafico-edad",
            datos.caracterizacion?.rangoEtario || {}
        );

    });

    medirTiempo("Gráfico género", () => {

        crearGraficoDistribucion(
            "grafico-genero",
            datos.caracterizacion?.genero || {}
        );

    });

    medirTiempo("Gráfico sector", () => {

        crearGraficoDistribucion(
            "grafico-sector",
            datos.caracterizacion?.sector || {}
        );

    });

    medirTiempo("Gráfico organizaciones", () => {

        crearGraficoDistribucion(
            "grafico-organizaciones",
            datos.caracterizacion?.organizaciones || {}
        );

    });

    medirTiempo("Gráfico pueblos", () => {

        crearGraficoDistribucion(
            "grafico-pueblos",
            datos.caracterizacion?.pertenenciaPuebloOriginario || {}
        );

    });

    // PROPUESTAS
    medirTiempo("Gráfico propuestas", () => {

        actualizarGraficoPropuestas(
            datos.propuestas || []
        );

    });

    // NUBES DE CONCEPTOS
console.log(
    "[RENDIMIENTO] Iniciando carga progresiva de nubes."
);

actualizarNubesConceptosProgresivo(datos);

    animarGraficosDashboard = false;

    console.log(
        "[RENDIMIENTO] TOTAL GRÁFICOS:",
        (performance.now() - inicioTotal).toFixed(2),
        "ms"
    );

    console.log("Gráficos del dashboard actualizados.");
}