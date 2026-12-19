# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\end-to-end-shopping.spec.ts >> Complete customer shopping journey @master @sanity @regression @end-to-end @web
- Location: tests\web\end-to-end-shopping.spec.ts:18:1

# Error details

```
Test timeout of 120000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for locator('#search button[type="button"]')

```

# Test source

```ts
  1  | import { Locator, Page } from '@playwright/test';
  2  | import { RegistrationPage } from './RegistrationPage';
  3  | import { LoginPage } from './LoginPage';
  4  | import { SearchResultsPage } from './SearchResultsPage';
  5  | 
  6  | export class HomePage {
  7  |     private readonly page: Page;
  8  | 
  9  |     // Locators
  10 |     private readonly accountMenu: Locator;
  11 |     private readonly registerLink: Locator;
  12 |     private readonly loginLink: Locator;
  13 |     private readonly logoutLink: Locator;
  14 |     private readonly searchInput: Locator;
  15 |     private readonly searchButton: Locator;
  16 | 
  17 |     constructor(page: Page) {
  18 |         this.page = page;
  19 | 
  20 |         // Initialize locators with CSS selectors
  21 |         this.accountMenu = page.getByRole('link', { name: /My Account/ }).first();
  22 |         this.registerLink = page.locator('#top').getByRole('link', { name: 'Register', exact: true }).first();
  23 |         this.loginLink = page.locator('#top').getByRole('link', { name: 'Login', exact: true }).first();
  24 |         this.logoutLink = page.locator('#top').getByRole('link', { name: 'Logout', exact: true }).first();
  25 |         this.searchInput = page.locator('input[name="search"]').first();
  26 |         this.searchButton = page.locator('#search button[type="button"]');
  27 |     }
  28 | 
  29 |     /**
  30 |      * Opens the registration page
  31 |      * @returns Promise<RegistrationPage> - The registration page
  32 |      */
  33 |     async openRegistration(): Promise<RegistrationPage> {
  34 |         await this.accountMenu.click();
  35 |         await this.registerLink.click();
  36 |         return new RegistrationPage(this.page);
  37 |     }
  38 | 
  39 |     /**
  40 |      * Opens the login page
  41 |      * @returns Promise<LoginPage> - The login page
  42 |      */
  43 |     async openLogin(): Promise<LoginPage> {
  44 |         await this.accountMenu.click();
  45 |         await this.loginLink.click();
  46 |         return new LoginPage(this.page);
  47 |     }
  48 | 
  49 |     /**
  50 |      * Logs out the current customer
  51 |      * @returns Promise<void>
  52 |      */
  53 |     async logout(): Promise<void> {
  54 |         await this.accountMenu.click();
  55 |         await this.logoutLink.click();
  56 |         await this.page.waitForURL(/route=account\/logout/);
  57 |     }
  58 | 
  59 |     /**
  60 |      * Searches for a product
  61 |      * @param productName - Product name to search
  62 |      * @returns Promise<SearchResultsPage> - Search results page
  63 |      */
  64 |     async search(productName: string): Promise<SearchResultsPage> {
  65 |         await this.searchInput.fill(productName);
> 66 |         await this.searchButton.click();
     |                                 ^ Error: locator.click: Target page, context or browser has been closed
  67 |         return new SearchResultsPage(this.page);
  68 |     }
  69 | 
  70 |     /**
  71 |      * Checks whether the home page is displayed
  72 |      * @returns Promise<boolean> - true if the home page heading or content is visible
  73 |      */
  74 |     async isHomePageExists(): Promise<boolean> {
  75 |         try {
  76 |             return await this.page.locator('#content').isVisible();
  77 |         } catch (error) {
  78 |             console.log(`Error checking home page: ${error}`);
  79 |             return false;
  80 |         }
  81 |     }
  82 | }
  83 | 
```