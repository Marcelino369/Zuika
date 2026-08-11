import { createBrowserSession } from './src/core/browser.factory';
import { Config } from './src/config/env.config';
import { scraperTMDB } from "./src/scraper/tmdb.scraper";

async function main() {
    const { browser, page } = await createBrowserSession();

    try {
        const movies = await scraperTMDB(page, 'Demon Slayer');

        console.table(movies);
    } catch (error) {
        console.error("Ocurrió un error:", error);
    } finally {
        await browser.close();
        console.log("Navegador cerrado.");
    }
}

main();