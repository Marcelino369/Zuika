import type { Page, Locator } from "playwright";
import { Config } from "../config/env.config.js";
import { WaitConfirm } from "../utils/bot.helper.js";

export interface MovieItem {
  title: string,
  secondary_line: string
}

export async function scraperIMDB(page: Page, title: string): Promise<MovieItem[]> {
  console.log("Navigating InternetMovieDatabase-IMDB...");

  await page.goto(Config.urls.imdb);

  const searchInput = page.locator('#suggestion-search');
  const humanCheck = page.locator('h1', { hasText: 'Confirme que es humano' });
  await searchInput.or(humanCheck).first().waitFor({ state: 'visible' });

  if (await humanCheck.isVisible()) {
    await WaitConfirm('Verificación humana detectada en el navegador.');
    await searchInput.waitFor({ state: 'visible' });
  }

  await searchInput.fill(title);
  await searchInput.press('Enter');

  /*
  #top_results
    └── .top_results_section   ← (puede ser .tv o .movie)
          ├── h3.top_results_title span   ← dice "Series" o "Películas"
          └── div[data-object-id]         ← cada tarjeta de resultado
  */

  const firstSection = page.locator('ul.ipc-metadata-list').first();
  await firstSection.waitFor({ state: 'visible' });

  const mediaList = await extractMedia(firstSection);
  return mediaList;
}

async function extractMedia(section: Locator): Promise<MovieItem[]> {
  const totalCards = await section.locator('li.ipc-metadata-list-summary-item').all();

  const mediaList: MovieItem[] = []
  for (const card of totalCards) {
    const titlesRaw = await card.locator('h4.ipc-title__text').textContent();
    const primaryTitle = titlesRaw?.trim() || 'Not Found';

    const dataRaw = await card.locator('.cli-title-metadata li.ipc-inline-list__item').allTextContents();
    const primaryData = dataRaw
      .map((item) => item.trim())
      .filter(Boolean)
      .join(' | ') || 'Not Found';

    mediaList.push({
      title: primaryTitle,
      secondary_line: primaryData
    });
  }

  return mediaList;
}
