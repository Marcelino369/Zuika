import { createBrowserSession } from './src/core/browser.factory';
import { Config } from './src/config/env.config';

async function main() {
    const { browser, page } = await createBrowserSession();

    await page.goto(Config.urls.tmdb);
    console.log("¡Entramos a la página!");

    await browser.close();
}

main();