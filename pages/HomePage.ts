import { Locator, Page } from '@playwright/test';
import { RegistrationPage } from './RegistrationPage';
import { LoginPage } from './LoginPage';
import { SearchResultsPage } from './SearchResultsPage';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly accountMenu: Locator;
    private readonly registerLink: Locator;
    private readonly loginLink: Locator;
    private readonly logoutLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.accountMenu = page.getByRole('link', { name: /My Account/ }).first();
        this.registerLink = page.locator('#top').getByRole('link', { name: 'Register', exact: true }).first();
        this.loginLink = page.locator('#top').getByRole('link', { name: 'Login', exact: true }).first();
        this.logoutLink = page.locator('#top').getByRole('link', { name: 'Logout', exact: true }).first();
        this.searchInput = page.locator('input[name="search"]').first();
        this.searchButton = page.locator('#search button[type="button"]');
    }

    /**
     * Opens the registration page
     * @returns Promise<RegistrationPage> - The registration page
     */
    async openRegistration(): Promise<RegistrationPage> {
        await this.accountMenu.click();
        await this.registerLink.click();
        return new RegistrationPage(this.page);
    }

    /**
     * Opens the login page
     * @returns Promise<LoginPage> - The login page
     */
    async openLogin(): Promise<LoginPage> {
        await this.accountMenu.click();
        await this.loginLink.click();
        return new LoginPage(this.page);
    }

    /**
     * Logs out the current customer
     * @returns Promise<void>
     */
    async logout(): Promise<void> {
        await this.accountMenu.click();
        await this.logoutLink.click();
        await this.page.waitForURL(/route=account\/logout/);
    }

    /**
     * Searches for a product
     * @param productName - Product name to search
     * @returns Promise<SearchResultsPage> - Search results page
     */
    async search(productName: string): Promise<SearchResultsPage> {
        await this.searchInput.fill(productName);
        await this.searchInput.press('Enter');
        return new SearchResultsPage(this.page);
    }

    /**
     * Checks whether the home page is displayed
     * @returns Promise<boolean> - true if the home page heading or content is visible
     */
    async isHomePageExists(): Promise<boolean> {
        try {
            return await this.page.locator('#content').isVisible();
        } catch (error) {
            console.log(`Error checking home page: ${error}`);
            return false;
        }
    }
}
