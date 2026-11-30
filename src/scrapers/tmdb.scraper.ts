import type { Page, Locator } from "playwright";
import { Config } from "../config/env.config.js";

export interface MovieItem {
  title: string,
  secondary_title: string,
  release_date: string,
  link: string
}

export async function scraperTMDB(page: Page, title: string): Promise<MovieItem[]> {
  console.log("Navigating TheMovieDataBase-TMDB...");

  await page.goto(Config.urls.tmdb);

  await page.locator('#search_v4').waitFor({ state: 'visible' });
  const searchInput = page.locator('#search_v4')

  await searchInput.fill(title);
  await searchInput.press('Enter');

  /*
  #top_results
    └── .top_results_section   ← (puede ser .tv o .movie)
          ├── h3.top_results_title span   ← dice "Series" o "Películas"
          └── div[data-object-id]         ← cada tarjeta de resultado
  */

  const firstSection = page.locator('#top_results .top_results_section').first();
  await firstSection.waitFor({ state: 'visible' });

  const sectionTitle = (await firstSection.locator('h3.top_results_title span').innerText()).trim();
  console.log(sectionTitle);

  const mediaList = await extractMedia(firstSection);
  return mediaList;
}

async function extractMedia(section: Locator): Promise<MovieItem[]> {
  const totalCards = await section.locator('div[data-object-id]').all();

  const mediaList: MovieItem[] = []
  for (const card of totalCards) {
    const titlesRaw = await card.locator('h2 span').allTextContents();
    const primaryTitle = titlesRaw[0]?.trim() || 'Not Found';
    const secondaryTitle = titlesRaw[1]?.trim() || 'Not Found';

    const dateLocator = card.locator('span.release_date');
    let primaryDate = 'Not Found';

    if (await dateLocator.count() > 0) {
      const dateRaw = await dateLocator.textContent();
      primaryDate = dateRaw?.trim() || 'Not Found';
    }

    const linkRaw = await card.locator('a:has(h2)').getAttribute('href');
    const primaryLink = linkRaw?.trim() || 'Not Found';


    mediaList.push({
      title: primaryTitle,
      secondary_title: secondaryTitle,
      release_date: primaryDate,
      link: 'https://www.themoviedb.org'+primaryLink+'?language=es-MX'
    });
  }

  return mediaList;
}
