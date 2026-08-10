import { chromium, firefox, webkit, Browser, BrowserContext, Page } from 'playwright';
import { Config } from '../config/env.config';

export async function createBrowserSession(): Promise<{ browser: Browser; context: BrowserContext; page: Page }> {

    // Dependiendo de lo que pusiste en ('chromium' o 'firefox'), elige uno.
    const browserTypes = { chromium, firefox, webkit };
    const launcher = browserTypes[Config.browser.type];

    // Si escribiste mal el nombre en la configuración, explota aquí para avisarte.
    if (!launcher) {
        throw new Error(`Tipo de navegador no soportado: ${Config.browser.type}`);
    }

    // =========================================================================================================
    // BROWSER: Abre el programa (Chrome/Firefox) en la memoria de la PC.
    // =========================================================================================================
    const browser = await launcher.launch({
        headless: Config.browser.headless, // Oculto o visible.
        slowMo: Config.browser.slowMo,     // Freno entre cada clic o tecla.
    });

    // =========================================================================================================
    // CONTEXT: Crea una "sesión de incógnito". Aquí le disfrazas la huella digital para evitar baneos.
    // =========================================================================================================
    const context = await browser.newContext({
        viewport: Config.browser.viewport,   // Tamaño de la ventana
        userAgent: Config.browser.useragent, // DNI digital
    });

    // =========================================================================================================
    // PAGE: Abre una pestaña nueva en blanco dentro de ese contexto.
    // =========================================================================================================
    const page = await context.newPage();

    // Le aplica los tiempos máximos de espera que definiste en tu config,
    // para que si la web no carga, el bot no se quede colgado.
    page.setDefaultTimeout(Config.timeouts.element);
    page.setDefaultNavigationTimeout(Config.timeouts.navigation);

    // Devolvemos las 3 herramientas para que el resto del código las use.
    return { browser, context, page };
}