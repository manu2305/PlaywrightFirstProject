# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: db\customer-registration-verification.spec.ts >> Verify new customer across Storefront, Admin, and MySQL @master @regression @end-to-end @web @db
- Location: tests\db\customer-registration-verification.spec.ts:27:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForURL: Target page, context or browser has been closed
=========================== logs ===========================
waiting for navigation until "load"
============================================================
```

# Test source

```ts
  1  | import { Locator, Page } from '@playwright/test';
  2  | 
  3  | export interface AdminCustomerDetails {
  4  |     firstName: string;
  5  |     lastName: string;
  6  |     email: string;
  7  |     enabled: boolean;
  8  | }
  9  | 
  10 | export class AdminCustomersPage {
  11 |     private readonly page: Page;
  12 | 
  13 |     // Locators
  14 |     private readonly usernameInput: Locator;
  15 |     private readonly passwordInput: Locator;
  16 |     private readonly loginButton: Locator;
  17 |     private readonly customersMenu: Locator;
  18 |     private readonly customerListLink: Locator;
  19 |     private readonly filterEmailInput: Locator;
  20 |     private readonly filterButton: Locator;
  21 | 
  22 |     constructor(page: Page) {
  23 |         this.page = page;
  24 | 
  25 |         // Initialize locators with CSS selectors
  26 |         this.usernameInput = page.getByRole('textbox', { name: 'Username' });
  27 |         this.passwordInput = page.getByRole('textbox', { name: 'Password' });
  28 |         this.loginButton = page.getByRole('button', { name: /Login/ });
  29 |         this.customersMenu = page.locator('a[href="#collapse-6"]');
  30 |         this.customerListLink = page.locator('a[href*="route=customer/customer&"]').first();
  31 |         this.filterEmailInput = page.getByRole('textbox', { name: 'E-Mail' });
  32 |         this.filterButton = page.getByRole('button', { name: /Filter/ });
  33 |     }
  34 | 
  35 |     /**
  36 |      * Signs in to Admin and opens Customers
  37 |      * @param adminUrl - Admin login URL
  38 |      * @param username - Configured administrator username
  39 |      * @param password - Configured administrator password
  40 |      */
  41 |     async loginAndOpenCustomers(adminUrl: string, username: string, password: string): Promise<void> {
  42 |         await this.page.goto(adminUrl);
  43 |         await this.usernameInput.fill(username);
  44 |         await this.passwordInput.fill(password);
  45 |         await this.loginButton.click();
  46 |         await this.page.waitForURL(/route=common\/dashboard/);
  47 | 
  48 |         const securityNotice = this.page.locator('#modal-security');
  49 |         if (await securityNotice.isVisible()) {
  50 |             await securityNotice.getByRole('button').first().click();
  51 |         }
  52 | 
  53 |         await this.customersMenu.click();
  54 |         await this.customerListLink.waitFor({ state: 'visible' });
  55 |         await this.customerListLink.click();
  56 |         await this.page.waitForURL(/route=customer\/customer(?:&|$)/);
  57 |     }
  58 | 
  59 |     /**
  60 |      * Filters for a customer and reads the saved Admin record
  61 |      * @param email - Unique customer email
  62 |      * @returns Promise<AdminCustomerDetails> - Customer details displayed by Admin
  63 |      */
  64 |     async findCustomer(email: string): Promise<AdminCustomerDetails> {
  65 |         await this.filterEmailInput.fill(email);
  66 |         await this.filterButton.click();
  67 | 
  68 |         const customerRow = this.page.getByRole('row').filter({ hasText: email });
  69 |         await customerRow.waitFor({ state: 'visible' });
  70 |         await customerRow.getByTitle('Edit').click();
> 71 |         await this.page.waitForURL(/route=customer\/customer\.form/);
     |                         ^ Error: page.waitForURL: Target page, context or browser has been closed
  72 | 
  73 |         return {
  74 |             firstName: await this.page.locator('#input-firstname').inputValue(),
  75 |             lastName: await this.page.locator('#input-lastname').inputValue(),
  76 |             email: await this.page.locator('#input-email').inputValue(),
  77 |             enabled: await this.page.locator('#input-status').isChecked()
  78 |         };
  79 |     }
  80 | }
  81 | 
```