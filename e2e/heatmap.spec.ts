import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('focus heatmap does not scroll vertically on mobile', async ({ page }) => {
    await page.goto('/stats');

    await expect(page.getByRole('heading', { name: 'Focus Activity' })).toBeVisible();

    const scroller = page.getByTestId('heatmap-scroller');
    await expect(scroller).toBeVisible();

    const metrics = await scroller.evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
        overflowY: getComputedStyle(element).overflowY,
    }));

    expect(metrics.overflowY).toBe('hidden');
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight);
});

test('heatmap tooltip overlays instead of expanding the scroller', async ({ page }) => {
    await page.goto('/stats');

    await expect(page.getByRole('heading', { name: 'Focus Activity' })).toBeVisible();

    const scroller = page.getByTestId('heatmap-scroller');
    const tooltip = page.getByTestId('heatmap-tooltip');
    const cell = scroller.locator('[data-date]').nth(40);

    const before = await scroller.evaluate((element) => element.scrollHeight);

    await cell.hover();
    await expect(tooltip).toBeVisible();

    const after = await scroller.evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
    }));

    expect(after.scrollHeight).toBe(before);
    expect(after.scrollHeight).toBeLessThanOrEqual(after.clientHeight);

    await page.mouse.move(5, 5);
    await expect(tooltip).toBeHidden();
});
