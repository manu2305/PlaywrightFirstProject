import { Locator, Page } from '@playwright/test';
import { AccountPage } from './AccountPage';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly warningMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.emailInput = page.locator('input[name="email"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.warningMessage = page.locator('.alert-danger');
    }

    /**
     * Logs in a customer
     * @param email - Customer email
     * @param password - Customer password
     * @returns Promise<AccountPage> - Customer account page
     */
    async login(email: string, password: string): Promise<AccountPage> {
        await this.submitCredentials(email, password);
        await this.page.waitForURL(/route=account\/account/, { waitUntil: 'domcontentloaded' });
        return new AccountPage(this.page);
    }

    /**
     * Submits the provided credentials without assuming authentication succeeds
     * @param email - Email value to submit, including an empty string
     * @param password - Password value to submit, including an empty string
     */
    async submitCredentials(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /**
     * Gets the visible login warning
     * @returns Promise<string> - Warning text
     */
    async getWarningMessage(): Promise<string> {
        await this.warningMessage.waitFor({ state: 'visible' });
        return (await this.warningMessage.innerText()).trim();
    }
}
