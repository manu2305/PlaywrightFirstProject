# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\end-to-end-shopping.spec.ts >> Complete customer shopping journey @master @sanity @regression @end-to-end @web
- Location: tests\web\end-to-end-shopping.spec.ts:18:1

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected substring: "$"
Received string:    "Total"
```

# Test source

```ts
  1  | /**
  2  |  * Test Case: Complete customer shopping journey
  3  |  *
  4  |  * Tags: @master @sanity @regression @end-to-end @web
  5  |  *
  6  |  * Steps:
  7  |  * 1) Register a new customer
  8  |  * 2) Log out and log back in
  9  |  * 3) Search for and open MacBook
  10 |  * 4) Add one MacBook to the cart
  11 |  * 5) Validate product, quantity, price and total
  12 |  */
  13 | 
  14 | import { test, expect } from '../../fixtures/pageFixtures';
  15 | import { Helper } from '../../utils/helper';
  16 | import { RandomDataUtil } from '../../utils/dataGenerator';
  17 | 
  18 | test('Complete customer shopping journey @master @sanity @regression @end-to-end @web', async ({
  19 |     page,
  20 |     homePage
  21 | }) => {
  22 |     test.setTimeout(180_000);
  23 |     const customer = RandomDataUtil.generateOpenCartRegistrationData();
  24 |     const product = Helper.getProductDetails();
  25 |     const browserErrors: string[] = [];
  26 | 
  27 |     page.on('pageerror', error => browserErrors.push(error.message));
  28 |     page.on('dialog', dialog => {
  29 |         void dialog.accept();
  30 |     });
  31 |     page.on('console', message => {
  32 |         if (message.type() === 'error') {
  33 |             browserErrors.push(message.text());
  34 |         }
  35 |     });
  36 | 
  37 |     await test.step('1) Register a new customer', async () => {
  38 |         const registrationPage = await homePage.openRegistration();
  39 |         const successPage = await registrationPage.completeRegistration(customer);
  40 |         expect(await successPage.isSuccessPageExists()).toBeTruthy();
  41 |     });
  42 | 
  43 |     await test.step('2) Verify registration and log out', async () => {
  44 |         await homePage.logout();
  45 |         await expect(page).toHaveURL(/route=account\/logout/);
  46 |     });
  47 | 
  48 |     await test.step('3) Log in with newly created credentials', async () => {
  49 |         const loginPage = await homePage.openLogin();
  50 |         const accountPage = await loginPage.login(customer.email, customer.password);
  51 |         expect(await accountPage.isAccountPageExists()).toBeTruthy();
  52 |     });
  53 | 
  54 |     await test.step('4) Search for the known product', async () => {
  55 |         const searchResultsPage = await homePage.search(product.productName);
  56 |         expect(await searchResultsPage.hasProduct(product.productName)).toBeTruthy();
  57 |         const productPage = await searchResultsPage.openProduct(product.productName);
  58 |         expect(await productPage.isProductPageExists(product.productName)).toBeTruthy();
  59 | 
  60 |         await test.step('5) Add the product to the cart', async () => {
  61 |             const shoppingCartPage = await productPage.addToCart(product.productQuantity);
  62 |             await shoppingCartPage.openCart();
  63 | 
  64 |             await test.step('6) Validate cart product, quantity and price', async () => {
  65 |                 expect(await shoppingCartPage.isCartPageExists()).toBeTruthy();
  66 |                 expect(await shoppingCartPage.getProductName()).toContain(product.productName);
  67 |                 expect(await shoppingCartPage.getQuantity()).toBe(product.productQuantity);
  68 |                 expect(Helper.convertPriceToNumber(await shoppingCartPage.getUnitPrice())).toBeGreaterThan(0);
> 69 |                 expect(await shoppingCartPage.getCartTotal()).toContain('$');
     |                                                               ^ Error: expect(received).toContain(expected) // indexOf
  70 |             });
  71 |         });
  72 |     });
  73 | 
  74 |     await test.step('7) Verify the complete journey finishes without browser errors', async () => {
  75 |         expect(browserErrors).toEqual([]);
  76 |     });
  77 | 
  78 |     console.log(`Complete customer shopping journey passed for ${customer.email}`);
  79 | });
  80 | 
```