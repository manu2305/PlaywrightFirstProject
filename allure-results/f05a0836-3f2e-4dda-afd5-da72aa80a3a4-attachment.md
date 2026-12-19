# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\end-to-end-shopping.spec.ts >> Complete customer shopping journey @master @sanity @regression @end-to-end @web
- Location: tests\web\end-to-end-shopping.spec.ts:18:1

# Error details

```
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/
Call log:
  - navigating to "http://localhost/opencart/", waiting until "load"

```

# Test source

```ts
  1  | import * as dotenv from 'dotenv';
  2  | import { test as base } from '@playwright/test';
  3  | import { HomePage } from '../pages/HomePage';
  4  | import { RegistrationPage } from '../pages/RegistrationPage';
  5  | import { AccountSuccessPage } from '../pages/AccountSuccessPage';
  6  | import { AccountPage } from '../pages/AccountPage';
  7  | import { LoginPage } from '../pages/LoginPage';
  8  | import { SearchResultsPage } from '../pages/SearchResultsPage';
  9  | import { ProductPage } from '../pages/ProductPage';
  10 | import { ShoppingCartPage } from '../pages/ShoppingCartPage';
  11 | import { AdminCustomersPage } from '../pages/AdminCustomersPage';
  12 | 
  13 | dotenv.config();
  14 | 
  15 | const APP_URL = process.env.WEB_APP_URL || 'http://localhost/opencart/';
  16 | 
  17 | type PageFixtures = {
  18 |     homePage: HomePage;
  19 |     registrationPage: RegistrationPage;
  20 |     accountSuccessPage: AccountSuccessPage;
  21 |     accountPage: AccountPage;
  22 |     loginPage: LoginPage;
  23 |     searchResultsPage: SearchResultsPage;
  24 |     productPage: ProductPage;
  25 |     shoppingCartPage: ShoppingCartPage;
  26 |     adminCustomersPage: AdminCustomersPage;
  27 | };
  28 | 
  29 | export const test = base.extend<PageFixtures>({
  30 |     homePage: async ({ page }, use) => {
> 31 |         await page.goto(APP_URL);
     |                    ^ Error: page.goto: net::ERR_CONNECTION_REFUSED at http://localhost/opencart/
  32 |         await use(new HomePage(page));
  33 |     },
  34 |     registrationPage: async ({ page }, use) => {
  35 |         await use(new RegistrationPage(page));
  36 |     },
  37 |     accountSuccessPage: async ({ page }, use) => {
  38 |         await use(new AccountSuccessPage(page));
  39 |     },
  40 |     accountPage: async ({ page }, use) => {
  41 |         await use(new AccountPage(page));
  42 |     },
  43 |     loginPage: async ({ page }, use) => {
  44 |         await use(new LoginPage(page));
  45 |     },
  46 |     searchResultsPage: async ({ page }, use) => {
  47 |         await use(new SearchResultsPage(page));
  48 |     },
  49 |     productPage: async ({ page }, use) => {
  50 |         await use(new ProductPage(page));
  51 |     },
  52 |     shoppingCartPage: async ({ page }, use) => {
  53 |         await use(new ShoppingCartPage(page));
  54 |     },
  55 |     adminCustomersPage: async ({ page }, use) => {
  56 |         await use(new AdminCustomersPage(page));
  57 |     }
  58 | });
  59 | 
  60 | test.afterEach(async ({ page }) => {
  61 |     if (!page.isClosed()) {
  62 |         await page.close();
  63 |     }
  64 | });
  65 | 
  66 | export { expect } from '@playwright/test';
  67 | 
```