import { Locator, Page } from '@playwright/test';
import { AccountSuccessPage } from './AccountSuccessPage';

export interface OpenCartRegistrationData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

export class RegistrationPage {
    private readonly page: Page;

    // Locators
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.firstNameInput = page.locator('input[name="firstname"]');
        this.lastNameInput = page.locator('input[name="lastname"]');
        this.emailInput = page.locator('input[name="email"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    }

    /**
     * Completes customer registration
     * @param customer - Generated customer data
     * @returns Promise<AccountSuccessPage> - Registration success page
     */
    async completeRegistration(customer: OpenCartRegistrationData): Promise<AccountSuccessPage> {
        await this.firstNameInput.fill(customer.firstName);
        await this.lastNameInput.fill(customer.lastName);
        await this.emailInput.fill(customer.email);
        await this.passwordInput.fill(customer.password);
        await this.privacyPolicyCheckbox.check();
        await Promise.all([
            this.page.waitForURL(/route=account\/success/, { waitUntil: 'domcontentloaded' }),
            this.continueButton.click()
        ]);
        return new AccountSuccessPage(this.page);
    }
}
