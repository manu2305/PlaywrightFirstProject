/**
 * Test Case: User registration flow
 *
 * Tags: @master @sanity @regression @web
 *
 * Steps:
 * 1) Open the application
 * 2) Navigate to My Account > Register
 * 3) Verify the registration page
 * 4) Submit unique registration data
 * 5) Verify the account-created confirmation
 * 6) Verify the account navigation
 */

import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('User registration flow @master @sanity @regression @web', async ({
    page,
    homePage
}) => {
    test.setTimeout(60_000);
    const customer = RandomDataUtil.generateOpenCartRegistrationData();

    await test.step('1) Open the application', async () => {
        expect(await homePage.isHomePageExists()).toBeTruthy();
    });

    await test.step('2) Navigate to the registration page', async () => {
        const registrationPage = await homePage.openRegistration();
        await expect(page).toHaveURL(/route=account\/register/);

        await test.step('3) Verify the registration form is displayed', async () => {
            await expect(page.getByRole('heading', { name: 'Register Account', level: 1 })).toBeVisible();
            await expect(page.getByPlaceholder('First Name')).toBeVisible();
            await expect(page.getByPlaceholder('Last Name')).toBeVisible();
            await expect(page.getByPlaceholder('E-Mail')).toBeVisible();
            await expect(page.getByPlaceholder('Password')).toBeVisible();
        });

        await test.step('4) Submit registration with unique data', async () => {
            const successPage = await registrationPage.completeRegistration(customer);

            await test.step('5) Verify registration confirmation', async () => {
                expect(await successPage.isSuccessPageExists()).toBeTruthy();
                await expect(page).toHaveURL(/route=account\/success/);
            });

            await test.step('6) Verify account navigation is available', async () => {
                const accountPage = await successPage.continueToAccount();
                expect(await accountPage.isAccountPageExists()).toBeTruthy();
            });
        });
    });

    console.log(`User registration completed successfully for ${customer.email}`);
});
