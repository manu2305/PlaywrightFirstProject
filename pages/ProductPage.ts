import { Locator, Page } from '@playwright/test';
import { ShoppingCartPage } from './ShoppingCartPage';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.quantityInput = page.locator('input[name="quantity"]');
        this.addToCartButton = page.locator('#button-cart');
        this.successAlert = page.locator('.alert-success');
    }

    /**
     * Adds the product to the cart
     * @param quantity - Quantity to add
     * @returns Promise<ShoppingCartPage> - Shopping cart page
     */
    async addToCart(quantity: string): Promise<ShoppingCartPage> {
        await this.quantityInput.fill(quantity);
        await this.addToCartButton.click();
        await this.successAlert.waitFor({ state: 'visible' });
        return new ShoppingCartPage(this.page);
    }

    /**
     * Verifies the product details page heading
     * @param productName - Expected product name
     * @returns Promise<boolean> - true if the product heading is visible
     */
    async isProductPageExists(productName: string): Promise<boolean> {
        try {
            return await this.page.getByRole('heading', { name: productName, exact: true }).isVisible();
        } catch (error) {
            console.log(`Error checking product page: ${error}`);
            return false;
        }
    }
}
