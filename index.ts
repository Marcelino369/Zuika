import { createBrowserSession } from './src/core/browser.factory.js';
import { scraperTMDB } from "./src/scrapers/tmdb.scraper.js";
import { scraperIMDB } from "./src/scrapers/imdb.scraper.js";

async function main() {
     const { browser, page } = await createBrowserSession();
     try {
         const movies = await scraperIMDB(page, 'Solo Leveling');
         console.table(movies);
     } catch (error) {
         console.error("Ocurrió un error:", error);
     } finally {
         await browser.close();
        console.log("Navegador cerrado.");
    }
}

main();
