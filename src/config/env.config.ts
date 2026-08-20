// src/config/env.config.ts

// Si intentas poner 'chrome' u 'opera', TypeScript te dará error antes de ejecutar.
// Solo permite estos 3 motores exactos.
export type BrowserType = 'chromium' | 'firefox' | 'webkit';

export const Config = {
    // ==========================================
    // BROWSER (Navegador)
    // ==========================================
    browser: {
        type: 'chromium' as BrowserType, // El motor a usar. (Con 'as BrowserType' le confirmas al guardia que sabes lo que haces).
        headless: false,                 // false = Ves la ventana  / true = Invisible y máximo rendimiento.
        slowMo: 2000,                      // Espera entre cada clic o tecla. Si vas muy rápido, te detectan de inmediato.
        viewport: { width: 1280, height: 720 }, // El tamaño de la ventana. Si no lo pones, la web puede cargar en versión móvil y tus selectores fallarán.
        useragent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        // "DNI digital". Le miente al servidor, ocultando que eres un script de Node.js.
    },

    // ==========================================
    // LÍMITES DE TIEMPO (Timeouts)
    // ==========================================
    // Evitan que tu script se quede congelado para siempre si se cae el internet o la página muere.
    timeouts: {
        navigation: 30000, // Tienes 30 segundos para cargar la URL principal. Si no carga, aborta y lanza error.
        element: 10000,    // Tienes 10 segundos para encontrar el botón o texto que busco. Si la web cargó a medias y no aparece, aborta.
        captcha: 60000,    // (Truco de desarrollo) Si la web te tira un captcha y estás en headless: false, tienes 1 minuto para resolverlo tú mismo.
    },

    // ==========================================
    // DIRECTORIO DE SITIOS
    // ==========================================
    // Si el link cambia, lo cambias aquí.
    urls: {
        tmdb: 'https://www.themoviedb.org/',
        imdb: 'https://www.imdb.com/es/',
        whatsapp: 'https://web.whatsapp.com/',
    }
};