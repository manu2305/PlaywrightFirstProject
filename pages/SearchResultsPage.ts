import { Locator, Page } from '@playwright/test';
import { ProductPage } from './ProductPage';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Search -' });
    }

    /**
     * Opens a product from the search results
     * @param productName - Product name to open
     * @returns Promise<ProductPage> - Product details page
     */
    async openProduct(productName: string): Promise<ProductPage> {
        const productLink = this.page.locator('.product-thumb').filter({ hasText: productName }).getByRole('link', { name: productName, exact: true }).first();
        await productLink.click();
        await this.page.waitForURL(/route=product\/product/);
        return new ProductPage(this.page);
    }

    /**
     * Verifies the search results contain a product
     * @param productName - Product name to find
     * @returns Promise<boolean> - true if the product is visible
     */
    async hasProduct(productName: string): Promise<boolean> {
        try {
            return await this.page.locator('.product-thumb').filter({ hasText: productName }).getByRole('link', { name: productName, exact: true }).first().isVisible();
        } catch (error) {
            console.log(`Error checking search result: ${error}`);
            return false;
        }
    }
}
