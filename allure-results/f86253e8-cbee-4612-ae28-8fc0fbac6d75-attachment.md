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
Error: locator.innerText: Target page, context or browser has been closed
Call log:
  - waiting for locator('form[action*="checkout/cart"] table').locator('tbody tr').first().locator('td').nth(1)

```

# Test source

```ts
  1  | import { Locator, Page } from '@playwright/test';
  2  | 
  3  | export class ShoppingCartPage {
  4  |     private readonly page: Page;
  5  | 
  6  |     // Locators
  7  |     private readonly cartTable: Locator;
  8  |     private readonly cartHeading: Locator;
  9  |     private readonly cartToggle: Locator;
  10 | 
  11 |     constructor(page: Page) {
  12 |         this.page = page;
  13 | 
  14 |         // Initialize locators with CSS selectors
  15 |         this.cartTable = page.locator('form[action*="checkout/cart"] table');
  16 |         this.cartHeading = page.getByRole('heading', { name: 'Shopping Cart' });
  17 |         this.cartToggle = page.locator('#cart');
  18 |     }
  19 | 
  20 |     /**
  21 |      * Opens the shopping cart page
  22 |      * @returns Promise<void>
  23 |      */
  24 |     async openCart(): Promise<void> {
  25 |         await this.page.getByRole('link', { name: /Shopping Cart/ }).first().click();
  26 |         await this.page.waitForURL(/route=checkout\/cart/);
  27 |     }
  28 | 
  29 |     /**
  30 |      * Gets the cart product name
  31 |      * @returns Promise<string> - Product name in the cart
  32 |      */
  33 |     async getProductName(): Promise<string> {
> 34 |         return (await this.cartTable.locator('tbody tr').first().locator('td').nth(1).innerText()).trim();
     |                                                                                       ^ Error: locator.innerText: Target page, context or browser has been closed
  35 |     }
  36 | 
  37 |     /**
  38 |      * Gets the cart quantity
  39 |      * @returns Promise<string> - Product quantity in the cart
  40 |      */
  41 |     async getQuantity(): Promise<string> {
  42 |         return (await this.cartTable.locator('tbody tr').first().locator('input[name*="quantity"]').inputValue()).trim();
  43 |     }
  44 | 
  45 |     /**
  46 |      * Gets the product unit price
  47 |      * @returns Promise<string> - Product unit price
  48 |      */
  49 |     async getUnitPrice(): Promise<string> {
  50 |         return (await this.cartTable.locator('tbody tr').first().locator('td').nth(4).innerText()).trim();
  51 |     }
  52 | 
  53 |     /**
  54 |      * Gets the cart total
  55 |      * @returns Promise<string> - Cart total
  56 |      */
  57 |     async getCartTotal(): Promise<string> {
  58 |         const totalCell = this.page.locator('#content table.table-bordered tr').filter({ hasText: /^Total/ }).last().locator('td').last();
  59 |         if (await totalCell.count()) {
  60 |             return (await totalCell.innerText()).trim();
  61 |         }
  62 |         return (await this.page.locator('#content').getByText(/Total/).last().innerText()).trim();
  63 |     }
  64 | 
  65 |     /**
  66 |      * Verifies the shopping cart page
  67 |      * @returns Promise<boolean> - true if the cart heading is visible
  68 |      */
  69 |     async isCartPageExists(): Promise<boolean> {
  70 |         try {
  71 |             return await this.cartHeading.isVisible();
  72 |         } catch (error) {
  73 |             console.log(`Error checking shopping cart page: ${error}`);
  74 |             return false;
  75 |         }
  76 |     }
  77 | }
  78 | 
```