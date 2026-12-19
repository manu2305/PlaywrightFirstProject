import { Locator, Page } from '@playwright/test';

export class ShoppingCartPage {
    private readonly page: Page;

    // Locators
    private readonly cartTable: Locator;
    private readonly cartHeading: Locator;
    private readonly cartToggle: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.cartTable = page.locator('#content table.table-bordered').first();
        this.cartHeading = page.getByRole('heading', { name: 'Shopping Cart', level: 1, exact: false });
        this.cartToggle = page.locator('#cart');
    }

    /**
     * Opens the shopping cart page
     * @returns Promise<void>
     */
    async openCart(): Promise<void> {
        await this.page.getByRole('link', { name: /Shopping Cart/ }).first().click();
        await this.page.waitForURL(/route=checkout\/cart/);
    }

    /**
     * Gets the cart product name
     * @returns Promise<string> - Product name in the cart
     */
    async getProductName(): Promise<string> {
        return (await this.cartTable.locator('tbody tr').first().locator('td').nth(1).innerText()).trim();
    }

    /**
     * Gets the cart quantity
     * @returns Promise<string> - Product quantity in the cart
     */
    async getQuantity(): Promise<string> {
        return (await this.cartTable.locator('tbody tr').first().locator('input[name*="quantity"]').inputValue()).trim();
    }

    /**
     * Gets the product unit price
     * @returns Promise<string> - Product unit price
     */
    async getUnitPrice(): Promise<string> {
        return (await this.cartTable.locator('tbody tr').first().locator('td').nth(3).innerText()).trim();
    }

    /**
     * Gets the cart total
     * @returns Promise<string> - Cart total
     */
    async getCartTotal(): Promise<string> {
        const totalRow = this.page.getByRole('row', { name: /^Total\b/i }).last();
        const amount = totalRow.locator('td').last();
        try {
            await amount.waitFor({ state: 'visible', timeout: 5_000 });
            return (await amount.innerText()).trim();
        } catch {
            // Fallback to the visible page text if the totals table markup differs.
        }
        const contentText = await this.page.locator('#content').innerText();
        const match = contentText.match(/Total\s+\$[\d,.]+/i);
        return match ? match[0].replace(/^Total\s+/, '') : '';
    }

    /**
     * Verifies the shopping cart page
     * @returns Promise<boolean> - true if the cart heading is visible
     */
    async isCartPageExists(): Promise<boolean> {
        try {
            return await this.cartHeading.isVisible();
        } catch (error) {
            console.log(`Error checking shopping cart page: ${error}`);
            return false;
        }
    }
}
