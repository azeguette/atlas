const fs = require("fs");

// ===============================
// LEER ARCHIVOS
// ===============================

const airportsCSV = fs.readFileSync(
    "tools/airports.csv",
    "utf8"
);

const countriesCSV = fs.readFileSync(
    "tools/countries.csv",
    "utf8"
);

// ===============================
// CONTINENTES
// ===============================

const CONTINENTES = {
    AF: "Africa",
    AN: "Antarctica",
    AS: "Asia",
    EU: "Europe",
    NA: "North America",
    OC: "Oceania",
    SA: "South America"
};

// ===============================
// LEER PAISES
// ===============================

const PAISES = {};

const lineasPaises = countriesCSV.split("\n");

for (let i = 1; i < lineasPaises.length; i++) {

    const c = lineasPaises[i].split(",");

    if (c.length < 4) continue;

    const codigo = c[1]?.replace(/"/g, "").trim();

    const nombre = c[2]?.replace(/"/g, "").trim();

    const continente =
        CONTINENTES[
            c[3]?.replace(/"/g, "").trim()
        ] || "";

    if (!codigo) continue;

    PAISES[codigo] = {
        nombre,
        continente
    };
}

// ===============================
// LEER AEROPUERTOS
// ===============================

const lineasAeropuertos =
    airportsCSV.split("\n");

const AEROPUERTOS = {};

for (let i = 1; i < lineasAeropuertos.length; i++) {

    const c = lineasAeropuertos[i].split(",");

    if (c.length < 14) continue;

    const nombre =
        c[3]?.replace(/"/g, "").trim();

    const latitud =
        parseFloat(c[4]);

    const longitud =
        parseFloat(c[5]);

    const codigoPais =
        c[8]?.replace(/"/g, "").trim();

    const ciudad =
        c[10]?.replace(/"/g, "").trim();

    const iata =
        c[13]?.replace(/"/g, "").trim();

    if (!iata || iata.length !== 3)
        continue;

    const pais =
        PAISES[codigoPais];

    AEROPUERTOS[iata] = {

        nombre,

        ciudad,

        pais:
            pais?.nombre || "",

        codigoPais,

        continente:
            pais?.continente || "",

        latitud,

        longitud

    };

}

// ===============================
// ESCRIBIR JS
// ===============================

const salida =
`const AEROPUERTOS = ${JSON.stringify(AEROPUERTOS, null, 4)};`;

fs.writeFileSync(
    "js/aeropuertos.js",
    salida
);

console.log("");

console.log(
    "Aeropuertos:",
    Object.keys(AEROPUERTOS).length
);

console.log(
    "Paises:",
    Object.keys(PAISES).length
);

console.log("");

console.log(
    "Archivo generado correctamente."
);