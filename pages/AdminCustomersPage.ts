import { Locator, Page } from '@playwright/test';

export interface AdminCustomerDetails {
    firstName: string;
    lastName: string;
    email: string;
    enabled: boolean;
}

export class AdminCustomersPage {
    private readonly page: Page;

    // Locators
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly customersMenu: Locator;
    private readonly customerListLink: Locator;
    private readonly filterEmailInput: Locator;
    private readonly filterButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.usernameInput = page.getByRole('textbox', { name: 'Username' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: /Login/ });
        this.customersMenu = page.locator('a[href="#collapse-6"]');
        this.customerListLink = page.locator('a[href*="route=customer/customer&"]').first();
        this.filterEmailInput = page.getByRole('textbox', { name: 'E-Mail' });
        this.filterButton = page.getByRole('button', { name: /Filter/ });
    }

    /**
     * Signs in to Admin and opens Customers
     * @param adminUrl - Admin login URL
     * @param username - Configured administrator username
     * @param password - Configured administrator password
     */
    async loginAndOpenCustomers(adminUrl: string, username: string, password: string): Promise<void> {
        await this.page.goto(adminUrl);
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
        await this.page.waitForURL(/route=common\/dashboard/);

        const securityNotice = this.page.locator('#modal-security');
        if (await securityNotice.isVisible()) {
            await securityNotice.getByRole('button').first().click();
        }

        await this.customersMenu.click();
        await this.customerListLink.waitFor({ state: 'visible' });
        await this.customerListLink.click();
        await this.page.waitForURL(/route=customer\/customer(?:&|$)/);
    }

    /**
     * Filters for a customer and reads the saved Admin record
     * @param email - Unique customer email
     * @returns Promise<AdminCustomerDetails> - Customer details displayed by Admin
     */
    async findCustomer(email: string): Promise<AdminCustomerDetails> {
        await this.filterEmailInput.fill(email);
        await this.filterButton.click();

        const customerRow = this.page.getByRole('row').filter({ hasText: email });
        await customerRow.waitFor({ state: 'visible' });
        await customerRow.getByTitle('Edit').click();
        await this.page.waitForURL(/route=customer\/customer\.form/);

        return {
            firstName: await this.page.locator('#input-firstname').inputValue(),
            lastName: await this.page.locator('#input-lastname').inputValue(),
            email: await this.page.locator('#input-email').inputValue(),
            enabled: await this.page.locator('#input-status').isChecked()
        };
    }
}
