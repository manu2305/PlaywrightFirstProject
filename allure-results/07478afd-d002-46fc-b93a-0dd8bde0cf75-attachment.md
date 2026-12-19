# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\end-to-end-shopping.spec.ts >> Complete customer shopping journey @master @sanity @regression @end-to-end @web
- Location: tests\web\end-to-end-shopping.spec.ts:18:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForURL: Target page, context or browser has been closed
=========================== logs ===========================
waiting for navigation until "domcontentloaded"
  navigated to "http://localhost/opencart/index.php?route=account/register"
============================================================
```

# Test source

```ts
  1  | import { Locator, Page } from '@playwright/test';
  2  | import { AccountSuccessPage } from './AccountSuccessPage';
  3  | 
  4  | export interface OpenCartRegistrationData {
  5  |     firstName: string;
  6  |     lastName: string;
  7  |     email: string;
  8  |     telephone: string;
  9  |     password: string;
  10 | }
  11 | 
  12 | export class RegistrationPage {
  13 |     private readonly page: Page;
  14 | 
  15 |     // Locators
  16 |     private readonly firstNameInput: Locator;
  17 |     private readonly lastNameInput: Locator;
  18 |     private readonly emailInput: Locator;
  19 |     private readonly telephoneInput: Locator;
  20 |     private readonly passwordInput: Locator;
  21 |     private readonly confirmPasswordInput: Locator;
  22 |     private readonly privacyPolicyCheckbox: Locator;
  23 |     private readonly continueButton: Locator;
  24 | 
  25 |     constructor(page: Page) {
  26 |         this.page = page;
  27 | 
  28 |         // Initialize locators with CSS selectors
  29 |         this.firstNameInput = page.locator('input[name="firstname"]');
  30 |         this.lastNameInput = page.locator('input[name="lastname"]');
  31 |         this.emailInput = page.locator('input[name="email"]');
  32 |         this.telephoneInput = page.locator('input[name="telephone"]');
  33 |         this.passwordInput = page.locator('input[name="password"]');
  34 |         this.confirmPasswordInput = page.locator('input[name="confirm"]');
  35 |         this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
  36 |         this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
  37 |     }
  38 | 
  39 |     /**
  40 |      * Completes customer registration
  41 |      * @param customer - Generated customer data
  42 |      * @returns Promise<AccountSuccessPage> - Registration success page
  43 |      */
  44 |     async completeRegistration(customer: OpenCartRegistrationData): Promise<AccountSuccessPage> {
  45 |         await this.firstNameInput.fill(customer.firstName);
  46 |         await this.lastNameInput.fill(customer.lastName);
  47 |         await this.emailInput.fill(customer.email);
  48 |         await this.telephoneInput.fill(customer.telephone);
  49 |         await this.passwordInput.fill(customer.password);
  50 |         await this.confirmPasswordInput.fill(customer.password);
  51 |         await this.privacyPolicyCheckbox.check();
  52 |         await Promise.all([
> 53 |             this.page.waitForURL(/route=account\/success/, { waitUntil: 'domcontentloaded' }),
     |                       ^ Error: page.waitForURL: Target page, context or browser has been closed
  54 |             this.continueButton.click()
  55 |         ]);
  56 |         return new AccountSuccessPage(this.page);
  57 |     }
  58 | }
  59 | 
```