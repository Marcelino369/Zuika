import type { Page, BrowserContext } from 'playwright';
import { chromium } from 'playwright';
import { Config } from '../config/env.config.js';
import path from 'path';

export async function createPersistentSession(): Promise<{ context: BrowserContext; page: Page }> {

    const userDataDir = path.resolve('./user_data/whatsapp_session');

    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: Config.browser.headless,
        viewport: Config.browser.viewport,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = context.pages()[0] || await context.newPage();

    page.setDefaultTimeout(Config.timeouts.element);
    page.setDefaultNavigationTimeout(Config.timeouts.navigation);

    return { context, page };
}
