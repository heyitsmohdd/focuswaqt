import { test, expect } from '@playwright/test';

test('music dock icon toggles the modal and outside click closes it', async ({ page }) => {
    await page.goto('/app');

    const musicButton = page.getByRole('button', { name: 'Music', exact: true });
    const modal = page.getByTestId('music-modal');

    await expect(musicButton).toBeVisible();
    await expect(modal).toHaveCSS('opacity', '0');
    await expect(modal).toHaveCSS('pointer-events', 'none');

    await musicButton.click();
    await expect(modal).toHaveCSS('opacity', '1');
    await expect(modal).toHaveCSS('pointer-events', 'auto');

    await musicButton.click();
    await expect(modal).toHaveCSS('opacity', '0');
    await expect(modal).toHaveCSS('pointer-events', 'none');

    await musicButton.click();
    await expect(modal).toHaveCSS('opacity', '1');

    await page.mouse.click(640, 120);
    await expect(modal).toHaveCSS('opacity', '0');
    await expect(modal).toHaveCSS('pointer-events', 'none');
});
