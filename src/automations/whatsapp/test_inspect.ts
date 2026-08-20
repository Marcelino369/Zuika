import { createPersistentSession } from '../../core/persistent.browser.factory';
import { Config } from '../../config/env.config';
import { Page } from "playwright";
import { expect } from "playwright/test";
import path from 'path';

export async function testWhatsAppInspection() {
    const { context, page } = await createPersistentSession();

    try {
        await page.goto(Config.urls.whatsapp);

        const searchInput = page.getByRole('textbox', { name: 'Buscar un chat o iniciar uno nuevo' });
        await searchInput.waitFor({ state: 'visible', timeout: 60000 });
        await searchInput.click();
        await searchInput.fill('+51 977 989 959');
        // await searchInput.fill('Familia🤷🏻‍♀️')

        const contactCell = page.getByRole('gridcell', { name: '+51 977 989 959' });
        await contactCell.first().click();

        const attachButton = page.getByRole('button', { name: 'Adjuntar' });
        await attachButton.waitFor({ state: 'visible', timeout: 10000 });
        await attachButton.click();

        const fileChooserPromise = page.waitForEvent('filechooser', { timeout: 15000 });

        const mediaButton = page.getByRole('menuitem').filter({ hasText: 'Audio' });
        await mediaButton.click();

        const fileChooser = await fileChooserPromise;

        const mp3Test = path.resolve(process.cwd(), 'src/utils/Dosis Diaria Roka - Y ahora qué hago.mp3');
        await fileChooser.setFiles(mp3Test);

        const sendPreviewButton = page.getByRole('button', { name: /^Enviar/i });
        await sendPreviewButton.waitFor({ state: 'visible', timeout: 15000 });
        await sendPreviewButton.click();

        const textMessageBox = page.getByTestId('conversation-compose-box-input');
        await textMessageBox.click();
        const rawMessage = '*Dosis Diaria Roka* - ¿Y ahora qué hago?';
        await textMessageBox.fill(rawMessage);

        const sendButton = page.getByTestId('compose-box').getByRole('button', { name: /^Enviar/i });
        await sendButton.waitFor({ state: 'visible', timeout: 15000 });
        await sendButton.click({ force: true });

        const cleanedMessage = rawMessage.replaceAll('*', '');
        await validateLastMessage(page, cleanedMessage);

    } catch (error) {
        console.error("Ocurrió un error:", error);
    } finally {
        await context.close();
    }
}

async function validateLastMessage(page: Page, message: string) {
    const chatBox = page.getByTestId('conversation-panel-body');
    await chatBox.waitFor({ state: 'visible', timeout: 10000 });

    const lastMsgContainer = chatBox.getByTestId('msg-container').last();
    const lastMsgMeta = chatBox.getByTestId('msg-meta').last();

    const textLocator = lastMsgContainer.locator('span[dir="ltr"][data-testid="selectable-text"]');
    await expect(textLocator).toHaveText(message, { timeout: 15000 });
    const messageText = await textLocator.innerText();

    const validStatuses = ['Enviado', 'Entregado', 'Leído'];
    const statusSpan = lastMsgMeta.locator('span[aria-label]');

    // Espera activa hasta que el status deje de ser "Pendiente"
    let finalStatus = 'Desconocido';
    await expect(async () => {
        const rawStatus = await statusSpan.getAttribute('aria-label');
        finalStatus = rawStatus ? rawStatus.trim() : 'Desconocido';
        expect(validStatuses).toContain(finalStatus);
    }).toPass({ timeout: 15000, intervals: [500, 1000, 2000] });

    const timeSpan = lastMsgMeta.locator('span[dir="auto"]');
    const timeText = await timeSpan.innerText();

    console.log(`\n[Validación]`);
    console.log(`  Mensaje: ${messageText}\n  Hora: ${timeText}  |  Estado: ${finalStatus}`);

    return { time: timeText, status: finalStatus };
}
