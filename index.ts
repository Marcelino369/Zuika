import { chromium } from "playwright";

async function main() {
    console.log("Starting Scraper...");

    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    console.log("Navigating to IMDB-Test...");

    await page.goto("https://www.imdb.com/es/title/tt2076298/");

    const captchaLocator = page.getByText('Confirme que es humano');

    try {
        await captchaLocator.waitFor({ state: 'visible', timeout: 5000 });

        console.log("CAPTCHA detected");

        const tagName = await captchaLocator.evaluate((el) => el.tagName);
        console.log(`Info tag: <${tagName}>`);

        await captchaLocator.waitFor({ state: 'hidden', timeout: 0 });

        console.log("CAPTCHA completed...");
    } catch (error) {
        console.log("No CAPTCHA detected, site loaded normally.");
    }

    await page.waitForLoadState('load');

    console.log("Reading all site...");

    const h1Locator = page.locator("h1");
    await h1Locator.waitFor({ state: 'visible' });

    const web_title = await page.title();
    const title_v1 = await h1Locator.textContent();
    const title_v2 = await page.locator('[data-testid="hero__pageTitle"]').textContent();

    console.log(`Web Title: ${web_title}`);
    console.log(`Title (h1): ${title_v1}`);
    console.log(`Title (Custom CSS): ${title_v2}`);

    await browser.close();
    console.log("End of Scraper...");
}

main().catch((error) => {
    console.error(error);
})