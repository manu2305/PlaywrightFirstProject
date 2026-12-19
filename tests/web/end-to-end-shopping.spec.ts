/**
 * Test Case: Complete customer shopping journey
 *
 * Tags: @master @sanity @regression @end-to-end @web
 *
 * Steps:
 * 1) Register a new customer
 * 2) Log out and log back in
 * 3) Search for and open MacBook
 * 4) Add one MacBook to the cart
 * 5) Validate product, quantity, price and total
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Complete customer shopping journey @master @sanity @regression @end-to-end @web', async ({
    page,
    homePage
}) => {
    test.setTimeout(180_000);
    const customer = RandomDataUtil.generateOpenCartRegistrationData();
    const product = Helper.getProductDetails();
    const browserErrors: string[] = [];

    page.on('pageerror', error => browserErrors.push(error.message));
    page.on('dialog', dialog => {
        void dialog.accept();
    });
    page.on('console', message => {
        if (message.type() === 'error') {
            browserErrors.push(message.text());
        }
    });

    await test.step('1) Register a new customer', async () => {
        const registrationPage = await homePage.openRegistration();
        const successPage = await registrationPage.completeRegistration(customer);
        expect(await successPage.isSuccessPageExists()).toBeTruthy();
    });

    await test.step('2) Verify registration and log out', async () => {
        await homePage.logout();
        await expect(page).toHaveURL(/route=account\/logout/);
    });

    await test.step('3) Log in with newly created credentials', async () => {
        const loginPage = await homePage.openLogin();
        const accountPage = await loginPage.login(customer.email, customer.password);
        expect(await accountPage.isAccountPageExists()).toBeTruthy();
    });

    await test.step('4) Search for the known product', async () => {
        const searchResultsPage = await homePage.search(product.productName);
        expect(await searchResultsPage.hasProduct(product.productName)).toBeTruthy();
        const productPage = await searchResultsPage.openProduct(product.productName);
        expect(await productPage.isProductPageExists(product.productName)).toBeTruthy();

        await test.step('5) Add the product to the cart', async () => {
            const shoppingCartPage = await productPage.addToCart(product.productQuantity);
            await shoppingCartPage.openCart();

            await test.step('6) Validate cart product, quantity and price', async () => {
                expect(await shoppingCartPage.isCartPageExists()).toBeTruthy();
                expect(await shoppingCartPage.getProductName()).toContain(product.productName);
                expect(await shoppingCartPage.getQuantity()).toBe(product.productQuantity);
                expect(Helper.convertPriceToNumber(await shoppingCartPage.getUnitPrice())).toBeGreaterThan(0);
                expect(await shoppingCartPage.getCartTotal()).toContain('$');
            });
        });
    });

    await test.step('7) Verify the complete journey finishes without browser errors', async () => {
        expect(browserErrors).toEqual([]);
    });

    console.log(`Complete customer shopping journey passed for ${customer.email}`);
});
