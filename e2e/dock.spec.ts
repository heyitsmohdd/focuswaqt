import { test, expect, type Page } from '@playwright/test';

async function transformOf(page: Page, label: string): Promise<string> {
    return page
        .getByRole('button', { name: label, exact: true })
        .evaluate((element) => getComputedStyle(element).transform);
}

test('dock icons lift and scale without jitter at the edge', async ({ page }) => {
    await page.goto('/app');

    const musicButton = page.getByRole('button', { name: 'Music', exact: true });
    await expect(musicButton).toBeVisible();

    const box = await musicButton.boundingBox();
    if (!box) throw new Error('Music dock button has no bounding box');

    const restingTransform = await transformOf(page, 'Music');

    // Hover 2px above the bottom edge. With hover handlers on the moving button
    // this was the spot that made it lift out from under the cursor and blink.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 2);

    await expect.poll(() => transformOf(page, 'Music')).not.toBe(restingTransform);
    await page.waitForTimeout(700);

    const settledTransform = await transformOf(page, 'Music');
    const samples: string[] = [];
    for (let i = 0; i < 5; i++) {
        samples.push(await transformOf(page, 'Music'));
        await page.waitForTimeout(100);
    }

    expect(new Set(samples).size).toBe(1);
    expect(settledTransform).not.toBe(restingTransform);
    expect(settledTransform).not.toBe('none');
});

test('hovering another icon resets the previous one', async ({ page }) => {
    await page.goto('/app');

    await page.getByRole('button', { name: 'Music', exact: true }).hover();
    await expect
        .poll(() => transformOf(page, 'Music'))
        .not.toBe('matrix(1, 0, 0, 1, 0, 0)');

    await page.getByRole('button', { name: 'Stats', exact: true }).hover();

    await expect
        .poll(() => transformOf(page, 'Music'))
        .toBe('matrix(1, 0, 0, 1, 0, 0)');
    await expect
        .poll(() => transformOf(page, 'Stats'))
        .not.toBe('matrix(1, 0, 0, 1, 0, 0)');
});
