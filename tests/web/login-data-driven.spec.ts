/**
 * Test Case: Data-driven customer login
 *
 * Tags: @master @sanity @regression @datadriven @web
 *
 * Each row in testdata/opencart_logindata.json is run as an independent test.
 */

import path from 'path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

type LoginCase = {
    testName: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function loadLoginCases(): LoginCase[] {
    const dataPath = path.resolve(__dirname, '../../testdata/opencart_logindata.json');
    const data: unknown = DataProvider.readJson(dataPath);

    if (!Array.isArray(data)) {
        throw new Error(`Login test data must be an array: ${dataPath}`);
    }

    return data.map((row: unknown, index: number) => {
        if (!isRecord(row)) {
            throw new Error(`Login test data row ${index + 1} must be an object`);
        }

        const testName = row.testName ?? row.TestName;
        if (
            typeof testName !== 'string' ||
            typeof row.email !== 'string' ||
            typeof row.password !== 'string' ||
            (row.expected !== 'success' && row.expected !== 'failure')
        ) {
            throw new Error(`Login test data row ${index + 1} has invalid or missing fields`);
        }

        return {
            testName,
            email: row.email,
            password: row.password,
            expected: row.expected
        };
    });
}

const loginCases = loadLoginCases();

loginCases.forEach((loginCase, index) => {
    test(`Login - ${loginCase.testName} (${index + 1}) @master @sanity @regression @datadriven @web`, async ({
        page,
        homePage,
        loginPage,
        accountPage
    }) => {
        const email = loginCase.email.trim() ? loginCase.email : '';
        const password = loginCase.password.trim() ? loginCase.password : '';

        await test.step('1) Open the login page', async () => {
            await homePage.openLogin();
            await expect(page).toHaveURL(/route=account\/login/);
        });

        await test.step('2) Submit the data-driven credentials', async () => {
            await loginPage.submitCredentials(email, password);
        });

        await test.step('3) Validate the login result', async () => {
            if (loginCase.expected === 'success') {
                await expect(page).toHaveURL(/route=account\/account/);
                expect(await accountPage.isAccountPageExists()).toBeTruthy();
            } else {
                await expect(page).not.toHaveURL(/route=account\/account/);
                const warning = await page.locator('.alert-danger').innerText();
                expect(warning).toContain('Warning');
                if (email && password) {
                    expect(warning).toContain('No match for E-Mail Address and/or Password');
                }
            }
        });
    });
});
