import { createBrowserSession } from './src/core/browser.factory';
import { scraperTMDB } from "./src/scraper/tmdb.scraper";
import { testWhatsAppInspection } from "./src/automations/whatsapp/test_inspect";

async function main() {
    // const { browser, page } = await createBrowserSession();
    // try {
    //     const movies = await scraperTMDB(page, 'Demon Slayer');
    //     console.table(movies);
    // } catch (error) {
    //     console.error("Ocurrió un error:", error);
    // } finally {
    //     await browser.close();
    //     console.log("Navegador cerrado.");
    // }

    try {
        await testWhatsAppInspection();
    } catch (error) {
        console.error("Falló la ejecución de WhatsApp:", error);
    }
}

main();