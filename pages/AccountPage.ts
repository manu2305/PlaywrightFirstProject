import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'My Account', level: 1, exact: true });
    }

    /**
     * Verifies that the customer account page is displayed
     * @returns Promise<boolean> - true if the account heading is visible
     */
    async isAccountPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking account page: ${error}`);
            return false;
        }
    }
}
