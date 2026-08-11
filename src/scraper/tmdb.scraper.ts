import { Page } from "playwright";
import { Config } from "../config/env.config";

export interface MovieItem {
    title: string;
    originalTitle: string;
    date: string;
    url: string;
}

export async function scraperTMDB(page: Page, title: string): Promise<MovieItem[]> {
    console.log("Navigating TheMovieDataBase...");

    // Test-01 - Title (Nombre de la Pestaña)
    const tituloPagina = await page.title();
    console.log(`We're on the page: ${tituloPagina}`);

    await page.goto(Config.urls.tmdb);

    const searchInput = page.locator('#inner_search_v4')
    await searchInput.fill(title);
    await searchInput.press('Enter');

    const isMovie = await page.isVisible('#movie_results');
    const isSeries = await page.isVisible('#tv_results');

    let mediaList: MovieItem[] = [];

    if (isMovie) {
        console.log("Type: Movie\nScraping...");
        mediaList = await extractMedia(page, '#movie_results', 'movies');
    }
    else if (isSeries) {
        console.log("Type: Series\nScraping...");
        mediaList = await extractMedia(page, '#tv_results', 'series');
    }
    else {
        console.log("No results were found for this search.");
    }

    return mediaList;
}

async function extractMedia(page: Page, containerSelector: string, label: string): Promise<MovieItem[]> {
    await page.waitForSelector(containerSelector, { state: 'visible' });

    const cardLocators = page.locator(`${containerSelector} div[data-object-id]`);
    const totalCards = await cardLocators.all();
    const limitCards = totalCards.slice(0, 3);

    console.log(`${totalCards.length} ${label} were found. Processing the first ${limitCards.length}`);

    const mediaList: MovieItem[] = [];

    for (const card of limitCards) {
        const titlesRaw = await card.locator('h2 span').allTextContents();
        const releaseDate = await card.locator('span.release_date').textContent();
        const relativeUrl = await card.locator('a:has(h2)').getAttribute('href');

        const primaryTitle = titlesRaw[0]?.trim() || 'Undefined';
        const secondaryTitle = titlesRaw[1]?.trim() || primaryTitle;
        const finalDate = releaseDate?.trim() || 'Undefined';
        const finalUrl = relativeUrl ? `https://www.themoviedb.org${relativeUrl.trim()}`: 'Undefined';

        mediaList.push({
            title: primaryTitle,
            originalTitle: secondaryTitle,
            date: finalDate,
            url: finalUrl
        });
    }

    return mediaList;
}
