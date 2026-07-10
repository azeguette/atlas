// ==========================================
// ATLAS SERVICE WORKER
// ==========================================

const CACHE_NAME = "atlas-cache-v1";

// Archivos esenciales de Atlas
const ARCHIVOS_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",

    "./css/styles.css",

    "./js/app.js",
    "./js/aeropuertos.js",

    "./assets/icons/icon-512.png"
];


// ==========================================
// INSTALAR
// ==========================================

self.addEventListener("install", event => {

    event.waitUntil(

        caches
            .open(CACHE_NAME)
            .then(cache => {

                return cache.addAll(
                    ARCHIVOS_CACHE
                );

            })

    );

});


// ==========================================
// ACTIVAR
// ==========================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches
            .keys()
            .then(nombresCache => {

                return Promise.all(

                    nombresCache.map(nombre => {

                        if (
                            nombre !== CACHE_NAME
                        ) {

                            return caches.delete(
                                nombre
                            );

                        }

                    })

                );

            })

    );

});


// ==========================================
// RESPONDER PETICIONES
// ==========================================

self.addEventListener("fetch", event => {

    event.respondWith(

        caches
            .match(event.request)
            .then(respuestaCache => {

                return (
                    respuestaCache ||
                    fetch(event.request)
                );

            })

    );

});