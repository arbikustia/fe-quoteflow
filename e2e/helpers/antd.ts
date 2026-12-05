import type { Page } from '@playwright/test';

/** Pick an option of an Ant Design select by typing its label. */
export const selectOption = async (page: Page, id: string, label: string): Promise<void> => {
  await page.locator(`#${id}`).click();
  await page.locator(`#${id}`).fill(label);
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option', { hasText: label }).first().click();
};
