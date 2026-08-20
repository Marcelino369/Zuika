import { chromium, BrowserContext, Page } from 'playwright';
import path from 'path';
import { Config } from '../config/env.config';

export async function createPersistentSession(): Promise<{ context: BrowserContext; page: Page }> {

    const userDataDir = path.resolve('./user_data/whatsapp_session');

    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: Config.browser.headless,
        viewport: Config.browser.viewport,
        userAgent: Config.browser.useragent,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = context.pages()[0] || await context.newPage();

    page.setDefaultTimeout(Config.timeouts.element);
    page.setDefaultNavigationTimeout(Config.timeouts.navigation);

    return { context, page };
}
