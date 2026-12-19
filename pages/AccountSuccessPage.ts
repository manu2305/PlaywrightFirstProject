import { Locator, Page } from '@playwright/test';
import { AccountPage } from './AccountPage';

export class AccountSuccessPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Your Account Has Been Created!' });
    }

    /**
     * Verifies the registration success page
     * @returns Promise<boolean> - true if the success heading is visible
     */
    async isSuccessPageExists(): Promise<boolean> {
        try {
            return await this.heading.isVisible();
        } catch (error) {
            console.log(`Error checking registration success page: ${error}`);
            return false;
        }
    }

    /**
     * Continues to the account page
     * @returns Promise<AccountPage> - Customer account page
     */
    async continueToAccount(): Promise<AccountPage> {
        await this.page.getByRole('link', { name: 'Continue' }).click();
        return new AccountPage(this.page);
    }
}
