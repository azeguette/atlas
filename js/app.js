let vueloEditando = null;

const portadaLibro = "assets/portada.png";
const pantallaInicio = document.getElementById("pantallaInicio");
const pantallaNuevoVuelo = document.getElementById("pantallaNuevoVuelo");
const pantallaEditarVuelos = document.getElementById("pantallaEditarVuelos");

const btnNuevoVuelo = document.getElementById("btnNuevoVuelo");
const btnVolver = document.getElementById("btnVolver");

const btnEditarVuelos = document.getElementById("btnEditarVuelos");
const btnVolverEditar = document.getElementById("btnVolverEditar");

const btnGuardarVuelo = document.getElementById("btnGuardarVuelo");

const btnGenerarLibro = document.getElementById("btnGenerarLibro");

const btnExportarDatos = document.getElementById("btnExportarDatos");
const btnImportarDatos = document.getElementById("btnImportarDatos");
const inputImportarDatos = document.getElementById("inputImportarDatos");

const listaVuelos = document.getElementById("listaVuelos");

const origen = document.getElementById("origen");
const destino = document.getElementById("destino");

const pantallaDetalleVuelo =
    document.getElementById("pantallaDetalleVuelo");

const btnVolverDetalle =
    document.getElementById("btnVolverDetalle");

const contenidoDetalleVuelo =
    document.getElementById("contenidoDetalleVuelo");

const infoOrigen =
document.getElementById("infoOrigen");

const infoDestino =
document.getElementById("infoDestino");

// ==========================================
// PANTALLA DE CARGA PARA PDF
// ==========================================

function obtenerPantallaCargaPDF() {

    return document.getElementById(
        "pantallaCargaPDF"
    );

}

function mostrarPantallaCargaPDF() {

    const pantallaCargaPDF =
        obtenerPantallaCargaPDF();

    if (
        pantallaCargaPDF
    ) {

        pantallaCargaPDF.classList.remove(
            "oculto"
        );

    }

}

function ocultarPantallaCargaPDF() {

    const pantallaCargaPDF =
        obtenerPantallaCargaPDF();

    if (
        pantallaCargaPDF
    ) {

        pantallaCargaPDF.classList.add(
            "oculto"
        );

    }

}

function esperarRenderizado() {

    return new Promise(resolve => {

        setTimeout(
            resolve,
            300
        );

    });

}

// =========================
// LIBRO
// =========================

const TITULO_CAPITULO_CERO =
    "Antes del despegue";

const TEXTO_CAPITULO_CERO = `
Cada capítulo de este libro representa un vuelo, pero también una etapa de tu vida, un destino y un momento que merecía ser conservado. Más allá de las ciudades visitadas, de las horas en el aire o de los kilómetros recorridos, estas páginas guardan historias, personas y pequeños instantes que hicieron que cada viaje fuera único.

Ojalá que, con el paso del tiempo, puedas volver a este libro siempre que quieras recordar cómo comenzó una aventura, qué sentiste al mirar por la ventana, qué lugares descubriste y cómo cada vuelo te fue llevando un poco más lejos de donde estabas y un poco más cerca de la persona en la que te convertirías.

Pero, sobre todo, espero que este libro te recuerde algo que nunca quiero que olvides.
No importa cuál sea el destino que elijas, cuántos vuelos acumules, cuántos países visites o qué tan lejos te lleve el mundo, siempre estaré yo ahí para verte volver, porque tú eres mi casita.

Que este sea solo el comienzo de muchos capítulos más.
`;
// =========================


let indiceEditando = null;

let fotoActual = "";

// ==========================================
// COMPRIMIR FOTO ANTES DE GUARDAR
// ==========================================

function comprimirFoto(
    archivo,
    maxDimension = 1600,
    calidad = 0.82
) {

    return new Promise((resolve, reject) => {

        const lector = new FileReader();

        lector.onload = evento => {

            const imagen = new Image();

            imagen.onload = () => {

                let ancho = imagen.width;
                let alto = imagen.height;

                // Reducir solo si la imagen es demasiado grande
                if (
                    ancho > maxDimension ||
                    alto > maxDimension
                ) {

                    const escala = Math.min(
                        maxDimension / ancho,
                        maxDimension / alto
                    );

                    ancho = Math.round(
                        ancho * escala
                    );

                    alto = Math.round(
                        alto * escala
                    );

                }

                const canvas =
                    document.createElement("canvas");

                canvas.width = ancho;
                canvas.height = alto;

                const contexto =
                    canvas.getContext("2d");

                contexto.drawImage(
                    imagen,
                    0,
                    0,
                    ancho,
                    alto
                );

                const fotoComprimida =
                    canvas.toDataURL(
                        "image/jpeg",
                        calidad
                    );

                resolve(fotoComprimida);

            };

            imagen.onerror = () => {

                reject(
                    new Error(
                        "No se pudo procesar la imagen"
                    )
                );

            };

            imagen.src = evento.target.result;

        };

        lector.onerror = () => {

            reject(
                new Error(
                    "No se pudo leer la imagen"
                )
            );

        };

        lector.readAsDataURL(archivo);

    });

}

// =========================
// NUMERO PAGINA
// =========================
function escribirNumeroPagina(pdf, numero) {

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    pdf.setFont("times", "normal");
    pdf.setFontSize(16);

    pdf.text(
        `— ${numero} —`,
        pageWidth / 2,
        pageHeight - 40,
        {
            align: "center"
        }
    );

}

// =========================
// FORMATEAR FECHA
// =========================
function formatearFecha(fecha) {

    if (!fecha) {
        return "—";
    }

    const [anio, mes, dia] =
        fecha.split("-").map(Number);

    const fechaLocal =
        new Date(
            anio,
            mes - 1,
            dia
        );

    return fechaLocal.toLocaleDateString(
        "es-MX",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

// =========================
// Estadisticas
// =========================
    function dibujarEstadistica(
        pdf,
        valor,
        titulo,
        x,
        y
    ){

        pdf.setFont("times","bold");
        pdf.setFontSize(50);

        pdf.text(
            valor.toString(),
            x,
            y,
            {
                align:"center"
            }
        );

        pdf.setFont("times","normal");
        pdf.setFontSize(30);

        pdf.text(
            titulo.toString(),
            x,
            y + 32,
            {
                align:"center"
            }
        );

    }

    // =========================
    // DIBUJAR FOTO DE CAPÍTULO
    // =========================

    function dibujarFotoCapitulo(
        pdf,
        imagen,
        x,
        y,
        anchoMaximo,
        altoMaximo
    ) {

        const propiedades =
            pdf.getImageProperties(imagen);

        const proporcion =
            Math.min(
                anchoMaximo / propiedades.width,
                altoMaximo / propiedades.height
            );

        const anchoFinal =
            propiedades.width * proporcion;

        const altoFinal =
            propiedades.height * proporcion;

        const xFinal =
            x +
            (anchoMaximo - anchoFinal) / 2;

        const yFinal =
            y +
            (altoMaximo - altoFinal) / 2;

        pdf.addImage(
            imagen,
            propiedades.fileType,
            xFinal,
            yFinal,
            anchoFinal,
            altoFinal
        );
    }

    // ==========================================
    // SEPARADOR SUPERIOR EDITORIAL
    // ==========================================

    function dibujarSeparadorSuperior(
        pdf,
        centerX,
        y
    ) {

        const inicioIzquierda = 105;
        const finIzquierda = centerX - 55;

        const inicioDerecha = centerX + 55;
        const finDerecha = 967;

        // Líneas laterales
        pdf.setDrawColor(0);
        pdf.setLineWidth(1.2);

        pdf.line(
            inicioIzquierda,
            y,
            finIzquierda,
            y
        );

        pdf.line(
            inicioDerecha,
            y,
            finDerecha,
            y
        );

        // Rombos centrales
        pdf.setFillColor(0);

        // Rombo izquierdo pequeño
        pdf.triangle(
            centerX - 28, y,
            centerX - 20, y - 8,
            centerX - 12, y,
            "F"
        );

        pdf.triangle(
            centerX - 28, y,
            centerX - 20, y + 8,
            centerX - 12, y,
            "F"
        );

        // Rombo central
        pdf.triangle(
            centerX - 12, y,
            centerX, y - 12,
            centerX + 12, y,
            "F"
        );

        pdf.triangle(
            centerX - 12, y,
            centerX, y + 12,
            centerX + 12, y,
            "F"
        );

        // Rombo derecho pequeño
        pdf.triangle(
            centerX + 12, y,
            centerX + 20, y - 8,
            centerX + 28, y,
            "F"
        );

        pdf.triangle(
            centerX + 12, y,
            centerX + 20, y + 8,
            centerX + 28, y,
            "F"
        );
    }


    // =====================================================
    // EXPORTAR BIBLIOTECA DE ATLAS
    // =====================================================

    function exportarBibliotecaAtlas() {

        const vuelos =
            JSON.parse(
                localStorage.getItem("vuelos")
            ) || [];

        const respaldo = {

            app: "Atlas",

            version: 1,

            fechaExportacion:
                new Date().toISOString(),

            totalVuelos:
                vuelos.length,

            vuelos:
                vuelos
        };

        const contenidoJSON =
            JSON.stringify(
                respaldo,
                null,
                2
            );

        const blob =
            new Blob(
                [contenidoJSON],
                {
                    type: "application/json"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const enlace =
            document.createElement("a");

        enlace.href = url;

        enlace.download =
            `atlas-backup-${new Date()
                .toISOString()
                .slice(0, 10)}.json`;

        document.body.appendChild(enlace);

        enlace.click();

        document.body.removeChild(enlace);

        URL.revokeObjectURL(url);

        alert(
            `Biblioteca exportada correctamente.\n\n` +
            `${vuelos.length} vuelos incluidos.`
        );
    }

    btnExportarDatos.addEventListener(
        "click",
        () => {

            exportarBibliotecaAtlas();

        }
    );

    //Importar datos ==================================
    btnImportarDatos.addEventListener(
        "click",
        () => {

            inputImportarDatos.click();

                }
            );

            inputImportarDatos.addEventListener(
            "change",
            async (event) => {

                const archivo =
                    event.target.files[0];

                if (!archivo) {
                    return;
                }

                try {

                    const contenido =
                        await archivo.text();

                    const respaldo =
                        JSON.parse(contenido);

                    // ==========================
                    // VALIDACIONES
                    // ==========================

                    if (
                        !respaldo ||
                        respaldo.app !== "Atlas"
                    ) {

                        throw new Error(
                            "El archivo no es un respaldo válido de Atlas."
                        );
                    }

                    if (
                        !Array.isArray(respaldo.vuelos)
                    ) {

                        throw new Error(
                            "El respaldo no contiene una biblioteca válida."
                        );
                    }

                    // ==========================
                    // CONFIRMACIÓN
                    // ==========================

                    const confirmar =
                        confirm(
                            `Este respaldo contiene ` +
                            `${respaldo.vuelos.length} vuelos.\n\n` +
                            `La biblioteca actual será reemplazada.\n\n` +
                            `¿Deseas continuar?`
                        );

                    if (!confirmar) {

                        inputImportarDatos.value = "";

                        return;
                    }

                    // ==========================
                    // RESTAURAR
                    // ==========================

                    localStorage.setItem(
                        "vuelos",
                        JSON.stringify(
                            respaldo.vuelos
                        )
                    );

                    alert(
                        `Biblioteca restaurada correctamente.\n\n` +
                        `${respaldo.vuelos.length} vuelos recuperados.`
                    );

                    // Limpiar input
                    inputImportarDatos.value = "";

                    // Recargar para reflejar cambios
                    window.location.reload();

                } catch (error) {

                    console.error(
                        "Error importando Atlas:",
                        error
                    );

                    alert(
                        "No se pudo importar el respaldo.\n\n" +
                        error.message
                    );

                    inputImportarDatos.value = "";
                }
            }
        );
    
// =============================================================================================================================
// GENERAR LIBRO
// =============================================================================================================================
btnGenerarLibro.addEventListener("click", async () => {
     mostrarPantallaCargaPDF();
     await esperarRenderizado();

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
    orientation: "portrait",
    unit: "px",
    format: [1072, 1448],
    compress: true
    });

    const pageWidth =
    pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    const centerX =
        pageWidth / 2;

    const margenIzquierdo = 130;
    const margenDerecho = 130;

    const anchoTexto =
        pageWidth -
        margenIzquierdo -
        margenDerecho;

    const imagenPortada = new Image();

    const imagenIndice = new Image();
    imagenIndice.src = "assets/fondos/indice.png";

    const imagenEstadisticas = new Image();
    imagenEstadisticas.src = "assets/fondos/estadisticas.png";

    const imagenCapitulo0 = new Image();
    imagenCapitulo0.src = "assets/fondos/capitulo0.png";

    const imagenCapitulo = new Image();
    imagenCapitulo.src = "assets/fondos/imagenCapitulo.png";

    const imagenFotoDefault = new Image();
    imagenFotoDefault.src = "assets/fondos/foto-default.jpg";
    
    const imagenpostit = new Image();
    imagenpostit.src = "assets/fondos/postit.png";

    imagenPortada.onload = () => {

        // ==============================================================================================================================
        // PORTADA
        // ==============================================================================================================================

        pdf.addImage(
            imagenPortada,
            "PNG",
            0,
            0,
            1072,
            1448
        );

        // ===========================================================================================================================
        // ÍNDICE
        // ===========================================================================================================================

        pdf.addPage();

        pdf.addImage(
            imagenIndice,
            "PNG",
            0,
            0,
            1072,
            1448
        );

        dibujarSeparadorSuperior(
            pdf,
            centerX,
            80
        );

        pdf.setFont("times", "bold");
        pdf.setFontSize(50);

        pdf.text(
            "ÍNDICE",
            centerX,
            150,
            {
                align: "center"
            }
        );


        // ==========================
        // Vuelos
        // ==========================

        const vuelos =
            JSON.parse(localStorage.getItem("vuelos")) || [];

        vuelos.sort(
            (a, b) =>
                new Date(a.fecha) -
                new Date(b.fecha)
        );


        // ==========================
        // ENTRADAS DEL ÍNDICE

        const lineasPorPagina = 19;

        const entradasIndice = [];

       
        // ¿CUÁNTAS PÁGINAS OCUPA EL ÍNDICE?
        // ==========================

        const paginasIndice =
            Math.ceil(
                (vuelos.length + 2) /
                lineasPorPagina
            );

       
        // PÁGINAS REALES DEL LIBRO
        // ==========================

        const paginaEstadisticas =
            2 + paginasIndice;

        const paginaCapitulo0 =
            paginaEstadisticas + 1;

        const paginaPrimerCapitulo =
            paginaCapitulo0 + 1;

        // El libro empieza en la portada (1)
        // La siguiente página visible será la 2

        let paginaLibro = 2;

        
        // LLENAR EL ÍNDICE
        // ==========================

        entradasIndice.push({

            titulo: "ESTADÍSTICAS",

            pagina: paginaEstadisticas

        });

        entradasIndice.push({

            titulo: "CAPÍTULO 0",

            pagina: paginaCapitulo0

        });

        vuelos.forEach((vuelo, index) => {

            entradasIndice.push({

                titulo:
                    `CAPÍTULO ${numeroRomano(index + 1)}`,

                pagina:
                    paginaPrimerCapitulo + index

            });

        });
        // ==========================
        // Posición inicial
        // ==========================

        

        let y = 250;

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);
        
        let inicioLinea = y -30;
        entradasIndice.forEach((entrada, index) => {

            // ¿Ya no cabe otra línea?

            if (
                index > 0 &&
                index % lineasPorPagina === 0
            ) {
                pdf.setDrawColor(130);

                pdf.setLineWidth(.5);

                pdf.line(
                    centerX,
                    inicioLinea,
                    centerX,
                    y - 25
                );

                escribirNumeroPagina(
                    pdf,
                    paginaLibro
                );

                paginaLibro++;

                pdf.addPage();

                pdf.addImage(
                    imagenIndice,
                    "PNG",
                    0,
                    0,
                    1072,
                    1448
                );
                y = 250;
                inicioLinea = y-30;

            }


            pdf.setFont("times", "normal");

            pdf.setFontSize(30);

            pdf.text(

                entrada.titulo,

                centerX - 40,

                y,

                {
                    align: "right"
                }

            );

            pdf.text(

                entrada.pagina.toString(),

                centerX + 40,

                y

            );

            y += 55;

        });
        pdf.setDrawColor(130);

        pdf.setLineWidth(.5);

        pdf.line(
            centerX,
            inicioLinea,
            centerX,
            y - 25
        );

        escribirNumeroPagina(
            pdf,
            paginaLibro
        );

        paginaLibro++;

        // ==============================================================================================================================
        // ESTADISTICAS
        // ==============================================================================================================================
        const totalVuelos = vuelos.length;

        const aerolineasUnicas =
            new Set(vuelos.map(v => v.aerolinea));

        const totalAerolineas =
            aerolineasUnicas.size;

        const primerVuelo =
            vuelos[0];

        const ultimoVuelo =
            vuelos[vuelos.length - 1];

        const conteoAeronaves = {};

        vuelos.forEach(vuelo => {

        const aeronave = vuelo.aeronave;


        conteoAeronaves[aeronave] =
            (conteoAeronaves[aeronave] || 0) + 1;
        });

        //Aeronave mas usada
        let aeronaveMasUsada = "—";
        let maxAeronaves = 0;

        for (const aeronave in conteoAeronaves) {

            if (conteoAeronaves[aeronave] > maxAeronaves) {

                maxAeronaves = conteoAeronaves[aeronave];
                aeronaveMasUsada = aeronave;

            }

        }

        //Acompañante mas frecuente
        const conteoAcompanantes = {};
        vuelos.forEach(vuelo => {

            if (!vuelo.acompanantes) return;

            const lista =
                vuelo.acompanantes.split(",");

            lista.forEach(nombre => {

                nombre = nombre.trim();

                if (!nombre) return;

                conteoAcompanantes[nombre] =
                    (conteoAcompanantes[nombre] || 0) + 1;

            });

        });

        let acompananteFrecuente = "—";
        let maxAcompanantes = 0;

        for (const nombre in conteoAcompanantes) {

            if (conteoAcompanantes[nombre] > maxAcompanantes) {

                maxAcompanantes =
                    conteoAcompanantes[nombre];

                acompananteFrecuente =
                    nombre;

            }

        }
        //Tiempo total volado (calculo)
        let minutosTotales = 0;
        vuelos.forEach(vuelo => {

            minutosTotales +=
                Number(vuelo.horas) * 60 +
                Number(vuelo.minutos);

        });

        const horasTotales =
            Math.floor(minutosTotales / 60);

        const minutosRestantes =
            minutosTotales % 60;

        //fechas
        const fechaPrimerVuelo =
            primerVuelo.fecha.split("-");

        const fechaUltimoVuelo =
            ultimoVuelo.fecha.split("-");

        // ==========================
        // CIUDADES VISITADAS
        // ==========================

        const ciudades = new Set();

        vuelos.forEach(vuelo => {

            const origen = AEROPUERTOS[vuelo.origen];
            const destino = AEROPUERTOS[vuelo.destino];

            if (origen) ciudades.add(origen.ciudad);
            if (destino) ciudades.add(destino.ciudad);

        });

        const totalCiudades = ciudades.size;


        // ==========================
        // PAISES VISITADOS
        // ==========================

        const paises = new Set();

        vuelos.forEach(vuelo => {

            const origen = AEROPUERTOS[vuelo.origen];
            const destino = AEROPUERTOS[vuelo.destino];

            if (origen) paises.add(origen.pais);
            if (destino) paises.add(destino.pais);

        });

        const totalPaises = paises.size;


        // ==========================
        // CONTINENTES VISITADOS
        // ==========================

        const continentes = new Set();

        vuelos.forEach(vuelo => {

            const origen = AEROPUERTOS[vuelo.origen];
            const destino = AEROPUERTOS[vuelo.destino];

            if (origen) continentes.add(origen.continente);
            if (destino) continentes.add(destino.continente);

        });

        const totalContinentes = continentes.size;

        // ==========================
        // CIUDAD MÁS VISITADA
        // ==========================

        const conteoCiudades = {};

        vuelos.forEach(vuelo => {

            const origen = AEROPUERTOS[vuelo.origen];
            const destino = AEROPUERTOS[vuelo.destino];

            if (origen && origen.ciudad !== "Mexico City") {

                conteoCiudades[origen.ciudad] =
                    (conteoCiudades[origen.ciudad] || 0) + 1;

            }

            if (destino && destino.ciudad !== "Mexico City") {

                conteoCiudades[destino.ciudad] =
                    (conteoCiudades[destino.ciudad] || 0) + 1;

            }

        });

        let ciudadMasVisitada = "—";
        let visitasCiudad = 0;

        for (const ciudad in conteoCiudades) {

            if (conteoCiudades[ciudad] > visitasCiudad) {

                visitasCiudad = conteoCiudades[ciudad];
                ciudadMasVisitada = ciudad;

            }

        }

        // ==========================
        // PAÍS MÁS VISITADO
        // ==========================

        const conteoPaises = {};

        vuelos.forEach(vuelo => {

            const origen = AEROPUERTOS[vuelo.origen];
            const destino = AEROPUERTOS[vuelo.destino];

            if (origen && origen.pais !== "Mexico") {

                conteoPaises[origen.pais] =
                    (conteoPaises[origen.pais] || 0) + 1;

            }

            if (destino && destino.pais !== "Mexico") {

                conteoPaises[destino.pais] =
                    (conteoPaises[destino.pais] || 0) + 1;

            }

        });

        let paisMasVisitado = "—";
        let visitasPais = 0;

        for (const pais in conteoPaises) {

            if (conteoPaises[pais] > visitasPais) {

                visitasPais = conteoPaises[pais];
                paisMasVisitado = pais;

            }

        }



        // ==========================
        // PÁGINA DE ESTADÍSTICAS (diseño)
        // ==========================

        pdf.addPage();
        const imagenEstadisticas = new Image();

        imagenEstadisticas.src =
            "assets/fondos/estadisticas.png";

        pdf.addImage(
            imagenEstadisticas,
            "PNG",
            0,
            0,
            1072,
            1448
        );
        dibujarSeparadorSuperior(
            pdf,
            centerX,
            80
        );

        pdf.setFont("times", "bold");
        pdf.setFontSize(45);

        pdf.text(
            "Estadísticas",
            centerX,
            150,
            {
                align: "center"
            }
        );

        // Separador
        // ==========================

        pdf.setLineWidth(.8);

        pdf.line(
            centerX - 90,
            190,
            centerX - 15,
            190
        );

        pdf.line(
            centerX + 15,
            190,
            centerX + 90,
            190
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);

        pdf.text(
            "•",
            centerX,
            190,
            {
                align: "center"
            }
        );

        //Vuelos registrados
        dibujarEstadistica(

            pdf,

            totalVuelos,

            "Vuelos registrados",

            centerX,

            280

        );

        //Fila 1
        dibujarEstadistica(

            pdf,

            totalPaises,

            "Países visitados",

            290,

            420

        );

        dibujarEstadistica(

            pdf,

            totalCiudades,

            "Ciudades visitadas",

            780,

            420

        );
 
        //Fila 2
        dibujarEstadistica(

            pdf,

            totalAerolineas,

            "Aerolíneas",

            290,

            610

        );

        dibujarEstadistica(

            pdf,

            aeronaveMasUsada,

            "Aeronave más usada",

            780,

            610

        );

        //Fila 3
        dibujarEstadistica(

            pdf,

            acompananteFrecuente,

            "Acompañante frecuente",

            290,

            800

        );

        dibujarEstadistica(

            pdf,

            `${horasTotales} h ${minutosRestantes} m`,

            "Tiempo volado",

            780,

            800

        );

        //Fila 4
        dibujarEstadistica(

            pdf,

            paisMasVisitado,

            "País más visitado",

            290,

            990

        );

        dibujarEstadistica(

            pdf,

            ciudadMasVisitada,

            "Ciudad más visitada",

            780,

            990

        );

        //Fila 5
        dibujarEstadistica(

            pdf,

            `${fechaPrimerVuelo[2]}/${fechaPrimerVuelo[1]}/${fechaPrimerVuelo[0]}`,

            "Primer vuelo",

            290,

            1210

        );

        dibujarEstadistica(

            pdf,

            `${fechaUltimoVuelo[2]}/${fechaUltimoVuelo[1]}/${fechaUltimoVuelo[0]}`,

            "Último vuelo",

            780,

            1210

        );

        
        //Numero de pagina
        escribirNumeroPagina(
            pdf,
            paginaLibro
        );

        paginaLibro++;

        // ==============================================================================================================================
        // CAPÍTULO 0
        // ==============================================================================================================================

        pdf.addPage();

        const anchoTexto =
            pageWidth -
            margenIzquierdo -
            margenDerecho;


        // Encabezado
        // ==========================

        pdf.setDrawColor(0);
        pdf.setLineWidth(1);

        pdf.line(
            margenIzquierdo,
            80,
            centerX - 60,
            80
        );

        pdf.line(
            centerX + 60,
            80,
            pageWidth - margenDerecho,
            80
        );

        // Fondo
        pdf.addImage(
            imagenCapitulo0,
            "PNG",
            0,
            0,
            1072,
            1448
        );

        dibujarSeparadorSuperior(
            pdf,
            centerX,
            80
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(24);

        pdf.text(
            "✈",
            centerX,
            88,
            {
                align: "center"
            }
        );

        // Capítulo
        // ==========================

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        pdf.text(
            "CAPÍTULO 0",
            centerX,
            160,
            {
                align: "center"
            }
        );

        // Título
        // ==========================

        pdf.setFont("times", "italic");
        pdf.setFontSize(46);

        pdf.text(
            TITULO_CAPITULO_CERO,
            centerX,
            230,
            {
                align: "center"
            }
        );

        // Separador
        // ==========================

        pdf.setLineWidth(.8);

        pdf.line(
            centerX - 90,
            280,
            centerX - 15,
            280
        );

        pdf.line(
            centerX + 15,
            280,
            centerX + 90,
            280
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);

        pdf.text(
            "•",
            centerX,
            284,
            {
                align: "center"
            }
        );

        // Texto
        // ==========================

        pdf.setFont("times", "normal");
        pdf.setFontSize(25);

        const lineasCapituloCero =
            pdf.splitTextToSize(
                TEXTO_CAPITULO_CERO,
                anchoTexto
            );

        pdf.text(
            lineasCapituloCero,
            margenIzquierdo,
            390,
            {
                lineHeightFactor: 1.8
            }
        );

        // Firma
        // ==========================

        const alturaTexto =
            lineasCapituloCero.length * 32;

        const yFirma =
            390 + alturaTexto + 90;

        pdf.setFont("times", "italic");
        pdf.setFontSize(30);

        pdf.text(
            "De la humana que más te ama",
            pageWidth - margenDerecho,
            yFirma,
            {
                align: "right"
            }
        );

        pdf.setFont("times", "bold");
        pdf.setFontSize(32);

        pdf.text(
            "Azereth",
            pageWidth - margenDerecho,
            yFirma + 42,
            {
                align: "right"
            }
        );

        escribirNumeroPagina(
            pdf,
            paginaLibro
        );

        paginaLibro++;

        // ============================================================================================================
        // CAPÍTULOS
        // ============================================================================================================
        vuelos.forEach((vuelo, index) => {

        pdf.addPage();
        const origenInfo =
            AEROPUERTOS[vuelo.origen];

        const destinoInfo =
            AEROPUERTOS[vuelo.destino];

        // Fondo
        pdf.addImage(
            imagenCapitulo,
            "PNG",
            0,
            0,
            1072,
            1448
        );

        dibujarSeparadorSuperior(
            pdf,
            centerX,
            80
        );

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        pdf.text(
            `CAPÍTULO ${numeroRomano(index + 1)}`,
            centerX,
            160,
            {
                align: "center"
            }
        );


        // =====================================================
        // TÍTULO DEL CAPÍTULO
        // =====================================================

        const tieneTitulo =
            vuelo.titulo &&
            vuelo.titulo.trim() !== "";

        pdf.setFont("times", "italic");
        pdf.setFontSize(50);

        if (tieneTitulo) {

            // Si el usuario escribió título:
            // mostrarlo centrado normalmente

            pdf.text(
                vuelo.titulo.trim(),
                centerX,
                220,
                {
                    align: "center"
                }
            );

        } else {

            // Si NO escribió título:
            // mostrar la ruta con una flecha dibujada

            const yTituloRuta = 220;
            const yFlecha = 207;

            // Código de origen
            pdf.text(
                vuelo.origen,
                centerX - 120,
                yTituloRuta,
                {
                    align: "center"
                }
            );

            // Código de destino
            pdf.text(
                vuelo.destino,
                centerX + 120,
                yTituloRuta,
                {
                    align: "center"
                }
            );

            // Flecha central
            pdf.setDrawColor(0);
            pdf.setLineWidth(1.2);

            // Línea principal
            pdf.line(
                centerX - 42,
                yFlecha,
                centerX + 42,
                yFlecha
            );

            // Punta superior
            pdf.line(
                centerX + 42,
                yFlecha,
                centerX + 28,
                yFlecha - 9
            );

            // Punta inferior
            pdf.line(
                centerX + 42,
                yFlecha,
                centerX + 28,
                yFlecha + 9
            );
        }

        // =====================================================
        // FOTO DEL CAPÍTULO
        // =====================================================

        const fotoCapitulo =
            vuelo.foto
                ? vuelo.foto
                : imagenFotoDefault;

        dibujarFotoCapitulo(
            pdf,
            fotoCapitulo,

            85,     // X
            270,    // Y

            902,    // ancho máximo
            450     // alto máximo
        );

        // =====================================================
        // FECHA / DURACIÓN / ACOMPAÑANTES
        // =====================================================

        pdf.setFont("times", "bold");
        pdf.setFontSize(35);

        // Centro de la página
        const centroInfoVuelo = centerX;

        // Separación simétrica desde el centro
        const separacionInfoVuelo = 350;

        // Posiciones finales
        const xFecha =
            centroInfoVuelo - separacionInfoVuelo;

        const xDuracion =
            centroInfoVuelo;

        const xAcompanantes =
            centroInfoVuelo + separacionInfoVuelo;

        // Fecha
        pdf.text(
            formatearFecha(vuelo.fecha),
            xFecha,
            800,
            {
                align: "center"
            }
        );

        // Duración
        pdf.text(
            `${vuelo.horas || 0} h ${vuelo.minutos || 0} min`,
            xDuracion,
            800,
            {
                align: "center"
            }
        );

        // Acompañantes
        pdf.text(
            vuelo.acompanantes
                ? vuelo.acompanantes.toString()
                : "—",
            xAcompanantes,
            800,
            {
                align: "center"
            }
        );

        // =====================================================
        // ORIGEN
        // =====================================================

        pdf.setFont("times", "bold");
        pdf.setFontSize(40);

        pdf.text(
            vuelo.origen
                ? vuelo.origen.toString()
                : "—",
            85,
            900
        );

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        // Nombre aeropuerto origen
        pdf.text(
            origenInfo?.nombre
                ? origenInfo.nombre.toString()
                : "—",
            85,
            945,
            {
                maxWidth: 360
            }
        );

        // Ciudad origen
        pdf.text(
            origenInfo?.ciudad
                ? origenInfo.ciudad.toString()
                : "—",
            85,
            980
        );

        // País origen
        pdf.text(
            origenInfo?.pais
                ? origenInfo.pais.toString()
                : "—",
            85,
            1010
        );

        // Continente origen
        pdf.text(
            origenInfo?.continente
                ? origenInfo.continente.toString()
                : "—",
            85,
            1040
        );


        // =====================================================
        // DESTINO
        // =====================================================

        pdf.setFont("times", "bold");
        pdf.setFontSize(40);

        pdf.text(
            vuelo.destino
                ? vuelo.destino.toString()
                : "—",
            987,
            900,
            {
                align: "right"
            }
        );

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        // Nombre aeropuerto destino
        pdf.text(
            destinoInfo?.nombre
                ? destinoInfo.nombre.toString()
                : "—",
            987,
            945,
            {
                align: "right",
                maxWidth: 360
            }
        );

        // Ciudad destino
        pdf.text(
            destinoInfo?.ciudad
                ? destinoInfo.ciudad.toString()
                : "—",
            987,
            980,
            {
                align: "right"
            }
        );

        // País destino
        pdf.text(
            destinoInfo?.pais
                ? destinoInfo.pais.toString()
                : "—",
            987,
            1010,
            {
                align: "right"
            }
        );

        // Continente destino
        pdf.text(
            destinoInfo?.continente
                ? destinoInfo.continente.toString()
                : "—",
            987,
            1040,
            {
                align: "right"
            }
        );


        // =====================================
        // AEROLÍNEA / NÚMERO DE VUELO / AERONAVE
        // =====================================

        pdf.setFont("times", "normal");
        pdf.setFontSize(30);

        // centro de la hoja
        const centroDatos = centerX;

        // separación simétrica
        const separacion = 200;

        // posiciones finales
        const xAerolinea = centroDatos - separacion;
        const xNumeroVuelo = centroDatos;
        const xAeronave = centroDatos + separacion;

        pdf.text(
            vuelo.aerolinea || "—",
            xAerolinea,
            1150,
            {
                align: "center"
            }
        );

        pdf.text(
            vuelo.numeroVuelo || "—",
            xNumeroVuelo,
            1150,
            {
                align: "center"
            }
        );

        pdf.text(
            vuelo.aeronave || vuelo.avion || "—",
            xAeronave,
            1150,
            {
                align: "center"
            }
        );

        //post it
        pdf.addImage(
            imagenpostit,
            "PNG",
            0,
            0,
            1072,
            1448
        );

        // =====================================================
        // NOTAS
        // =====================================================

        pdf.setFont("times", "normal");
        pdf.setFontSize(25);

        const textoNotas =
            vuelo.notas && vuelo.notas.trim() !== ""
                ? vuelo.notas
                : "—";

        const lineasNotas =
            pdf.splitTextToSize(
                textoNotas,
                600
            );

        pdf.text(
            lineasNotas,
            85,
            1260,
            {
                lineHeightFactor: 1.4
            }
        );
        escribirNumeroPagina(
            pdf,
            paginaLibro
        );

        paginaLibro++;

        });


        // ================== Guardar libro==========================================================================================
        pdf.save(
            "Yaels-Flight-Logbook.pdf"
        );

        ocultarPantallaCargaPDF();

    };

    imagenPortada.src = portadaLibro;

});

// =========================
// NUEVO VUELO
// =========================

btnNuevoVuelo.addEventListener("click", () => {
    indiceEditando = null;

    document.getElementById("tituloFormulario").textContent =
    "Nuevo vuelo";

    pantallaInicio.classList.add("hidden");
    pantallaNuevoVuelo.classList.remove("hidden");

});


// =========================
// VOLVER DESDE NUEVO VUELO
// =========================

btnVolver.addEventListener("click", () => {

    pantallaNuevoVuelo.classList.add("hidden");
    pantallaInicio.classList.remove("hidden");

});


// =========================
// EDITAR VUELOS
// =========================

btnEditarVuelos.addEventListener("click", () => {

    cargarVuelos();

    pantallaInicio.classList.add("hidden");
    pantallaEditarVuelos.classList.remove("hidden");

});


// =========================
// VOLVER DESDE EDITAR
// =========================

btnVolverEditar.addEventListener("click", () => {

    pantallaEditarVuelos.classList.add("hidden");
    pantallaInicio.classList.remove("hidden");

});

// =========================
// VOLVER DETALLE
// =========================
btnVolverDetalle.addEventListener("click", () => {

    pantallaDetalleVuelo.classList.add("hidden");
    pantallaEditarVuelos.classList.remove("hidden");

});


// =========================
// IATA EN MAYÚSCULAS
// =========================

origen.addEventListener("input", () => {

    origen.value = origen.value.toUpperCase();

    actualizarInfoAeropuerto(
        origen,
        infoOrigen
    );

});

destino.addEventListener("input", () => {

    destino.value = destino.value.toUpperCase();

    actualizarInfoAeropuerto(
        destino,
        infoDestino
    );

});


// =========================
// GUARDAR VUELO
// =========================

btnGuardarVuelo.addEventListener("click", async () => {

    const fecha = document.getElementById("fechaVuelo").value;
    const origen = document.getElementById("origen").value;
    const destino = document.getElementById("destino").value;
    const aerolinea = document.getElementById("aerolinea").value;
    const numeroVuelo = document.getElementById("numeroVuelo").value;
    const aeronave = document.getElementById("aeronave").value;
    const horas = document.getElementById("horasVuelo").value;
    const minutos = document.getElementById("minutosVuelo").value;

    let titulo = document
    .getElementById("tituloCapitulo")
    .value
    .trim();

    if (titulo === "") {
        titulo = `${origen} → ${destino}`;
    }

    if (
        !fecha ||
        !origen ||
        !destino ||
        !aerolinea ||
        !numeroVuelo ||
        !aeronave ||
        !horas ||
        !minutos
    ) {
        alert("⚠️ Completa todos los campos obligatorios");
        return;
    }

    if (minutos > 59) {
    alert("⚠️ Los minutos deben estar entre 0 y 59");
    return;
}

    const fotoInput = document.getElementById("fotoVuelo");
    let fotoBase64 = "";
    if (fotoInput.files.length > 0) {
        const archivo = fotoInput.files[0];
        fotoBase64 = await comprimirFoto(archivo);;
    }

    const vuelo = {
        titulo: document.getElementById("tituloCapitulo").value,
        fecha: document.getElementById("fechaVuelo").value,
        origen: document.getElementById("origen").value,
        destino: document.getElementById("destino").value,
        aerolinea: document.getElementById("aerolinea").value,
        numeroVuelo: document.getElementById("numeroVuelo").value,
        aeronave: document.getElementById("aeronave").value,
        horas: document.getElementById("horasVuelo").value,
        minutos: document.getElementById("minutosVuelo").value,
        acompanantes: document.getElementById("acompanantes").value,
        notas: document.getElementById("notas").value,
        foto: fotoBase64 || fotoActual
    };

    let vuelos =
    JSON.parse(localStorage.getItem("vuelos")) || [];

    if (indiceEditando !== null) {

        vuelos[indiceEditando] = vuelo;

    } else {

        vuelos.push(vuelo);

    }

    localStorage.setItem(
        "vuelos",
        JSON.stringify(vuelos)
    );

    if (indiceEditando !== null) {

        alert("✏️ Capítulo actualizado");

    } else {

        alert("✅ Vuelo guardado correctamente");

    }

    limpiarFormulario();

    fotoActual = "";

    indiceEditando = null;

    document.getElementById("tituloFormulario").textContent =
        "Nuevo vuelo";

    pantallaNuevoVuelo.classList.add("hidden");
    pantallaInicio.classList.remove("hidden");

});

// =========================
// CAPITULOS EN NUMEROS ROMANOS
// =========================
function numeroRomano(numero) {

    const romanos = [
        "I", "II", "III", "IV", "V",
        "VI", "VII", "VIII", "IX", "X",
        "XI", "XII", "XIII", "XIV", "XV",
        "XVI", "XVII", "XVIII", "XIX", "XX"
    ];

    return romanos[numero - 1] || numero;
}

// =========================
// ABRIR DETALLE VUELO
// =========================
function abrirDetalleVuelo(index) {

    const vuelos =
        JSON.parse(localStorage.getItem("vuelos")) || [];

    const vuelo = vuelos[index];

    const vuelosOrdenados = [...vuelos];

    vuelosOrdenados.sort(
        (a, b) => new Date(a.fecha) - new Date(b.fecha)
    );

    const numeroCapitulo =
        vuelosOrdenados.findIndex(
            v =>
                v.fecha === vuelo.fecha &&
                v.origen === vuelo.origen &&
                v.destino === vuelo.destino &&
                v.numeroVuelo === vuelo.numeroVuelo
        ) + 1;

    vueloEditando = index;
    const partesFecha = vuelo.fecha.split("-");
    const fechaBonita = `${partesFecha[2]}-${partesFecha[1]}-${partesFecha[0]}`;

    let imagenHTML = "";

    if (vuelo.foto) {

        imagenHTML = `
            <img
                src="${vuelo.foto}"
                class="foto-vuelo"
            >
        `;
    }

    contenidoDetalleVuelo.innerHTML = `
        <h2>Capítulo ${numeroRomano(numeroCapitulo)}</h2>
        ${imagenHTML}
        ${
            vuelo.titulo
            ? `<h3 class="titulo-capitulo">${vuelo.titulo}</h3>`
            : ""
        }
        <p><strong>Fecha:</strong> ${fechaBonita}</p>
        <p><strong>Ruta:</strong> ${vuelo.origen} → ${vuelo.destino}</p>
        <p><strong>Aerolínea:</strong> ${vuelo.aerolinea}</p>
        <p><strong>Número de vuelo:</strong> ${vuelo.numeroVuelo}</p>
        <p><strong>Aeronave:</strong> ${vuelo.aeronave}</p>
        <p><strong>Duración:</strong> ${vuelo.horas}h ${vuelo.minutos}m</p>
        <p><strong>Acompañantes:</strong> ${vuelo.acompanantes || "—"}</p>
        <p><strong>Notas:</strong> ${vuelo.notas || "—"}</p>
        
        <button id="btnEditarCapitulo">
            ✏️ Editar capítulo
        </button>

        <button id="btnEliminarCapitulo">
            🗑️ Eliminar capítulo
        </button>
    `;

    document
    .getElementById("btnEditarCapitulo")
    .addEventListener("click", () => {

        cargarVueloEnFormulario(vueloEditando);

    });

    document
    .getElementById("btnEliminarCapitulo")
    .addEventListener("click", () => {

        const confirmar = confirm(
            "¿Seguro que deseas eliminar este capítulo?"
        );

        if (!confirmar) return;

        let vuelos =
            JSON.parse(localStorage.getItem("vuelos")) || [];

        vuelos.splice(vueloEditando, 1);

        localStorage.setItem(
            "vuelos",
            JSON.stringify(vuelos)
        );

        cargarVuelos();

        pantallaDetalleVuelo.classList.add("hidden");
        pantallaEditarVuelos.classList.remove("hidden");

    });

    pantallaEditarVuelos.classList.add("hidden");
    pantallaDetalleVuelo.classList.remove("hidden");
}

// =========================
// CARGAR VUELO EN FORMULARIO
// =========================
function cargarVueloEnFormulario(index) {
    indiceEditando = index;
    const vuelos =
        JSON.parse(localStorage.getItem("vuelos")) || [];

    const vuelo = vuelos[index];

    document.getElementById("tituloCapitulo").value = vuelo.titulo;
    document.getElementById("fechaVuelo").value = vuelo.fecha;
    document.getElementById("origen").value = vuelo.origen;
    document.getElementById("destino").value = vuelo.destino;
    document.getElementById("aerolinea").value = vuelo.aerolinea;
    document.getElementById("numeroVuelo").value = vuelo.numeroVuelo;
    document.getElementById("aeronave").value = vuelo.aeronave;
    document.getElementById("horasVuelo").value = vuelo.horas;
    document.getElementById("minutosVuelo").value = vuelo.minutos;
    document.getElementById("acompanantes").value = vuelo.acompanantes;
    document.getElementById("notas").value = vuelo.notas;

    document.getElementById("tituloFormulario").textContent =
    "Editando capítulo";

    pantallaDetalleVuelo.classList.add("hidden");
    pantallaNuevoVuelo.classList.remove("hidden");

    fotoActual = vuelo.foto || "";

    actualizarInfoAeropuerto(
        document.getElementById("origen"),
        infoOrigen
    );

    actualizarInfoAeropuerto(
        document.getElementById("destino"),
        infoDestino
    );
}


// =========================
// CARGAR VUELOS
// =========================
function cargarVuelos() {

    listaVuelos.innerHTML = "";

    let vuelos = JSON.parse(localStorage.getItem("vuelos")) || [];

    vuelos.sort((a, b) =>
        new Date(a.fecha) - new Date(b.fecha)
    );

    if (vuelos.length === 0) {

        listaVuelos.innerHTML = `
            <div class="sin-vuelos">
                <h3>✈️ Aún no has registrado vuelos</h3>
                <p>
                    Presiona "Nuevo vuelo" para comenzar tu logbook.
                </p>
            </div>
        `;

        return;
    }

    vuelos.forEach((vuelo, index) => {
        const partesFecha = vuelo.fecha.split("-");
        const fechaBonita = `${partesFecha[2]}-${partesFecha[1]}-${partesFecha[0]}`;
        const tarjeta = document.createElement("div");

        tarjeta.classList.add("vuelo-card");

        tarjeta.innerHTML = `
        <h3>Capítulo ${numeroRomano(index + 1)}</h3>
        <p>${vuelo.origen} → ${vuelo.destino}</p>
        <p>${fechaBonita}</p>
        `;
        tarjeta.addEventListener("click", () => {
            const vuelosOriginales =
                JSON.parse(localStorage.getItem("vuelos")) || [];

            const indiceReal =
                vuelosOriginales.findIndex(v =>
                    v.fecha === vuelo.fecha &&
                    v.origen === vuelo.origen &&
                    v.destino === vuelo.destino &&
                    v.numeroVuelo === vuelo.numeroVuelo
                );

            abrirDetalleVuelo(indiceReal);
        });
        listaVuelos.appendChild(tarjeta);

    });

}

// =========================
// LIMPIARFORMULARIO (despues de darle guardar)
// =========================
function limpiarFormulario() {

    document.getElementById("tituloCapitulo").value = "";
    document.getElementById("fechaVuelo").value = "";
    document.getElementById("origen").value = "";
    document.getElementById("destino").value = "";
    document.getElementById("aerolinea").value = "";
    document.getElementById("numeroVuelo").value = "";
    document.getElementById("aeronave").value = "";
    document.getElementById("horasVuelo").value = "";
    document.getElementById("minutosVuelo").value = "";
    document.getElementById("acompanantes").value = "";
    document.getElementById("notas").value = "";
    document.getElementById("fotoVuelo").value = "";
    infoOrigen.innerHTML = "";
    infoDestino.innerHTML = "";

}

// =========================
// CONVERTIR FOTO
// =========================
function convertirABase64(archivo) {

    return new Promise((resolve, reject) => {

        const lector = new FileReader();
        lector.readAsDataURL(archivo);
        lector.onload = () => resolve(lector.result);
        lector.onerror = error => reject(error);

    });

}

// =========================
// Actualizar info aeropuertos
// =========================
function actualizarInfoAeropuerto(input, contenedor){

    const codigo =
    input.value
        .trim()
        .toUpperCase();

    input.value = codigo;

    if(codigo === ""){
        contenedor.innerHTML = "";
        return;
    }

    const aeropuerto =
    AEROPUERTOS[codigo];

    if(!aeropuerto){
        contenedor.innerHTML =
        "⚠️ Código IATA no encontrado";
        return;
    }

    contenedor.innerHTML = `
        <strong>${aeropuerto.nombre}</strong><br>
        ${aeropuerto.ciudad}, ${aeropuerto.pais}
    `;

}







// ==========================================
// REGISTRAR SERVICE WORKER
// ==========================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(registro => {

                console.log(
                    "Service Worker registrado correctamente:",
                    registro.scope
                );

            })
            .catch(error => {

                console.error(
                    "Error al registrar Service Worker:",
                    error
                );

            });

    });

}

