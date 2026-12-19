/**
 * Test Case: Verify customer registration in Storefront, Admin, and MySQL
 *
 * Tags: @master @regression @end-to-end @web @db
 */

import * as dotenv from 'dotenv';
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

dotenv.config();

type CustomerRow = {
    customer_id: number;
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added: Date | string | null;
};

const ADMIN_URL = process.env.ADMIN_APP_URL || 'http://localhost/opencart/admin/index.php';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

test('Verify new customer across Storefront, Admin, and MySQL @master @regression @end-to-end @web @db', async ({
    page,
    homePage,
    adminCustomersPage
}) => {
    test.setTimeout(60_000);
    const customer = RandomDataUtil.generateOpenCartRegistrationData();

    try {
        await test.step('1) Register a unique customer through the storefront', async () => {
            const registrationPage = await homePage.openRegistration();
            const successPage = await registrationPage.completeRegistration(customer);
            expect(await successPage.isSuccessPageExists(), 'Storefront should confirm account creation').toBeTruthy();
            await expect(page).toHaveURL(/route=account\/success/);
        });

        await test.step('2) Verify the customer record in Admin', async () => {
            if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
                throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured in .env');
            }

            await adminCustomersPage.loginAndOpenCustomers(ADMIN_URL, ADMIN_USERNAME, ADMIN_PASSWORD);
            const adminCustomer = await adminCustomersPage.findCustomer(customer.email);

            expect(adminCustomer.firstName, 'Admin first name should match the registered customer').toBe(customer.firstName);
            expect(adminCustomer.lastName, 'Admin last name should match the registered customer').toBe(customer.lastName);
            expect(adminCustomer.email, 'Admin email should match the registered customer').toBe(customer.email);
            expect(adminCustomer.enabled, 'Newly registered customer should be enabled in Admin').toBeTruthy();
        });

        await test.step('3) Verify the customer record in MySQL', async () => {
            const queryResult = await executeQuery(
                'SELECT customer_id, firstname, lastname, email, status, date_added FROM oc_customer WHERE email = ?',
                [customer.email]
            );
            expect(Array.isArray(queryResult), 'Customer lookup should return database rows').toBeTruthy();
            const rows = queryResult as CustomerRow[];
            expect(rows, 'Exactly one database customer should match the unique email').toHaveLength(1);

            const [databaseCustomer] = rows;
            expect(databaseCustomer.firstname, 'Database first name should match the registered customer').toBe(customer.firstName);
            expect(databaseCustomer.lastname, 'Database last name should match the registered customer').toBe(customer.lastName);
            expect(databaseCustomer.email, 'Database email should match the registered customer').toBe(customer.email);
            expect(databaseCustomer.status, 'Newly registered customer should be enabled in the database').toBe(1);
            expect(databaseCustomer.date_added, 'Customer date_added should be populated').toBeTruthy();
        });
    } finally {
        await executeQuery('DELETE FROM oc_customer WHERE email = ?', [customer.email]);
    }

    console.log('Customer registration matched across the storefront, Admin, and MySQL.');
});
