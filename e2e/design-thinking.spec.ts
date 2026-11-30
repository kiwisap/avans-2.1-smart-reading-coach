import { expect, test } from '@playwright/test';
import { fillAndSaveProfile, openFromMenu, openSettings, register } from './helpers.ts';

// Changes that came out of the persona walkthrough (docs/design-thinking.md in the AI project).
test.describe('design thinking iteration', () => {
    test('a student can wave a tip away, give a reason and undo it', async ({ page }) => {
        await register(page, 'Samira Dismiss');
        await fillAndSaveProfile(page);
        await openFromMenu(page, 'Advies');

        const cards = page.getByRole('article');
        await expect(cards.first()).toBeVisible();
        const title = (await cards.first().getByRole('heading', { level: 2 }).innerText()).trim();

        await page.getByRole('button', { name: `${title} is niet voor mij` }).click();
        const tip = page.getByRole('article', { name: title });
        await expect(tip.getByText('Oké, deze laat ik voortaan weg.')).toBeVisible();

        await tip.getByRole('button', { name: 'Te moeilijk' }).click();
        await expect(tip.getByText('Bedankt, daar let ik op!')).toBeVisible();

        // The next advice leaves the title out.
        await page.reload();
        await expect(page.getByRole('article').first()).toBeVisible();
        await expect(page.getByRole('heading', { level: 2, name: title })).toHaveCount(0);
    });

    test('undo puts a waved away tip back', async ({ page }) => {
        await register(page, 'Samira Undo');
        await fillAndSaveProfile(page);
        await openFromMenu(page, 'Advies');

        const first = page.getByRole('article').first();
        await expect(first).toBeVisible();
        const title = (await first.getByRole('heading', { level: 2 }).innerText()).trim();
        await page.getByRole('button', { name: `${title} is niet voor mij` }).click();
        await page.getByRole('button', { name: `Zet ${title} terug in je advies` }).click();
        await expect(
            page.getByRole('status').filter({ hasText: 'staat weer in je advies' }),
        ).toBeVisible();
        await expect(page.getByRole('button', { name: `${title} is niet voor mij` })).toBeVisible();
    });

    test('a student can switch the feathers and badges off', async ({ page }) => {
        await register(page, 'Andriy Game');
        await expect(page.getByRole('button', { name: /^Je hebt \d+ veren/ })).toBeVisible();

        const panel = await openSettings(page);
        await panel.getByRole('switch', { name: 'Laat veren en badges zien' }).uncheck();
        await expect(panel.getByText('Veren en badges staan uit.')).toBeVisible();
        await panel.getByRole('button', { name: 'Instellingen sluiten' }).first().click();
        await expect(page.getByRole('button', { name: /^Je hebt \d+ veren/ })).toHaveCount(0);

        // The choice stays after a reload.
        await page.reload();
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.getByRole('button', { name: /^Je hebt \d+ veren/ })).toHaveCount(0);
    });

    test('the reading level shows the matching language level for NT2 students', async ({
        page,
    }) => {
        await register(page, 'Andriy Level');
        await page.goto('/profile');
        const levels = page.getByRole('group', { name: /Wat is je leesniveau/ });
        await expect(levels.getByLabel('2F (taalniveau A2 of B1)', { exact: true })).toBeVisible();
        await expect(levels.getByLabel('3F (taalniveau B2)', { exact: true })).toBeVisible();
    });
});
