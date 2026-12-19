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
  - waiting for getByRole('link', { name: /View Cart/ })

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
  25 |         await this.cartToggle.click();
> 26 |         await this.page.getByRole('link', { name: /View Cart/ }).click();
     |                                                                  ^ Error: locator.click: Target page, context or browser has been closed
  27 |         await this.page.waitForURL(/route=checkout\/cart/);
  28 |     }
  29 | 
  30 |     /**
  31 |      * Gets the cart product name
  32 |      * @returns Promise<string> - Product name in the cart
  33 |      */
  34 |     async getProductName(): Promise<string> {
  35 |         return (await this.cartTable.locator('tbody tr').first().locator('td').nth(1).innerText()).trim();
  36 |     }
  37 | 
  38 |     /**
  39 |      * Gets the cart quantity
  40 |      * @returns Promise<string> - Product quantity in the cart
  41 |      */
  42 |     async getQuantity(): Promise<string> {
  43 |         return (await this.cartTable.locator('tbody tr').first().locator('input[name*="quantity"]').inputValue()).trim();
  44 |     }
  45 | 
  46 |     /**
  47 |      * Gets the product unit price
  48 |      * @returns Promise<string> - Product unit price
  49 |      */
  50 |     async getUnitPrice(): Promise<string> {
  51 |         return (await this.cartTable.locator('tbody tr').first().locator('td').nth(4).innerText()).trim();
  52 |     }
  53 | 
  54 |     /**
  55 |      * Gets the cart total
  56 |      * @returns Promise<string> - Cart total
  57 |      */
  58 |     async getCartTotal(): Promise<string> {
  59 |         const totalCell = this.page.locator('#content table.table-bordered tr').filter({ hasText: /^Total/ }).last().locator('td').last();
  60 |         if (await totalCell.count()) {
  61 |             return (await totalCell.innerText()).trim();
  62 |         }
  63 |         return (await this.page.locator('#content').getByText(/Total/).last().innerText()).trim();
  64 |     }
  65 | 
  66 |     /**
  67 |      * Verifies the shopping cart page
  68 |      * @returns Promise<boolean> - true if the cart heading is visible
  69 |      */
  70 |     async isCartPageExists(): Promise<boolean> {
  71 |         try {
  72 |             return await this.cartHeading.isVisible();
  73 |         } catch (error) {
  74 |             console.log(`Error checking shopping cart page: ${error}`);
  75 |             return false;
  76 |         }
  77 |     }
  78 | }
  79 | 
```