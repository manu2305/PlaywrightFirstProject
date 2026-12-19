import * as dotenv from 'dotenv';
import path from 'path';
import Ajv from 'ajv';
import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

const envFile = dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USERNAME = envFile.parsed?.USERNAME || process.env.USERNAME;
const PASSWORD = envFile.parsed?.PASSWORD || process.env.PASSWORD;
const USER_ID = Number(process.env.USER_ID || 1);
const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
const CART_ID = Number(process.env.CART_ID || 1);
const LIMIT = Number(process.env.LIMIT || 3);
const START_DATE = process.env.START_DATE || '2019-12-10';
const END_DATE = process.env.END_DATE || '2020-10-10';

function url(route: string): string {
    return `${BASE_URL}${route}`;
}

function routeWithId(route: string, id: number | string): string {
    return route.replace('{id}', encodeURIComponent(String(id)));
}

function expectSortedIds(ids: number[], order: 'asc' | 'desc'): void {
    const sortedIds = [...ids].sort((a, b) => order === 'asc' ? a - b : b - a);
    expect(ids, `IDs should be sorted ${order}`).toEqual(sortedIds);
}

test.describe('FakeStore Authentication API', () => {
    test('POST - Successful login returns a token @master @sanity @api', async ({ request }) => {
        expect(USERNAME, 'USERNAME must be configured in .env').toBeTruthy();
        expect(PASSWORD, 'PASSWORD must be configured in .env').toBeTruthy();

        const response = await request.post(url(Routes.AUTH_LOGIN), {
            data: { username: USERNAME, password: PASSWORD }
        });

        expect(response.status(), 'Successful authentication should return 201').toBe(201);
        const body = await response.json();
        expect(typeof body.token, 'Response token should be a string').toBe('string');
        expect(body.token.length, 'Response token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Invalid login returns the authentication error @master @regression @api', async ({ request }) => {
        const credentials = RandomDataUtil.generateInvalidLoginPayload();
        const response = await request.post(url(Routes.AUTH_LOGIN), { data: credentials });

        expect(response.status(), 'Invalid credentials should return 401').toBe(401);
        const message = await response.text();
        expect(message).toBe('username or password is incorrect');
    });
});

test.describe('FakeStore Products API', () => {
    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_ALL_PRODUCTS));
        expect(response.status()).toBe(200);
        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        for (const product of products) {
            expect(product).toMatchObject({
                id: expect.any(Number),
                title: expect.any(String),
                price: expect.any(Number),
                category: expect.any(String),
                image: expect.any(String)
            });
        }
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_PRODUCT_BY_ID, PRODUCT_ID)));
        expect(response.status()).toBe(200);
        const product = await response.json();
        expect(product.id).toBe(PRODUCT_ID);
        expect(product.title).toEqual(expect.any(String));
        expect(product.price).toEqual(expect.any(Number));
        expect(product.category).toEqual(expect.any(String));
        expect(product.image).toEqual(expect.any(String));
    });

    test('GET - Products with limit @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
        expect(response.status()).toBe(200);
        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products).toHaveLength(LIMIT);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc')));
        expect(response.status()).toBe(200);
        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expectSortedIds(products.map((product: { id: number }) => product.id), 'asc');
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc')));
        expect(response.status()).toBe(200);
        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expectSortedIds(products.map((product: { id: number }) => product.id), 'desc');
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_ALL_CATEGORIES));
        expect(response.status()).toBe(200);
        const categories = await response.json();
        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length).toBeGreaterThan(0);
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const category = 'electronics';
        const response = await request.get(url(Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category)));
        expect(response.status()).toBe(200);
        const products = await response.json();
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category).toBe(category);
        }
    });

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(url(Routes.CREATE_PRODUCT), { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created).toMatchObject(payload);
    });

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const response = await request.put(url(routeWithId(Routes.UPDATE_PRODUCT, PRODUCT_ID)), { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated.id).toBe(PRODUCT_ID);
        expect(updated).toMatchObject(payload);
    });

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const response = await request.delete(url(routeWithId(Routes.DELETE_PRODUCT, PRODUCT_ID)));
        expect(response.status()).toBe(200);
        const deleted = await response.json();
        if (deleted && typeof deleted === 'object' && 'id' in deleted) {
            expect(deleted.id).toBe(PRODUCT_ID);
        }
    });
});

test.describe('FakeStore Users API', () => {
    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_ALL_USERS));
        expect(response.status()).toBe(200);
        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThan(0);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_USER_BY_ID, USER_ID)));
        expect(response.status()).toBe(200);
        const user = await response.json();
        expect(user.id).toBe(USER_ID);
    });

    test('GET - Users with limit @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
        expect(response.status()).toBe(200);
        const users = await response.json();
        expect(Array.isArray(users)).toBeTruthy();
        expect(users).toHaveLength(LIMIT);
    });

    test('GET - Users sorted ascending and descending @master @regression @api', async ({ request }) => {
        for (const order of ['asc', 'desc'] as const) {
            const response = await request.get(url(Routes.GET_USERS_SORTED.replace('{order}', order)));
            expect(response.status(), `User sort ${order} should return 200`).toBe(200);
            const users = await response.json();
            expect(Array.isArray(users)).toBeTruthy();
            expectSortedIds(users.map((user: { id: number }) => user.id), order);
        }
    });

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(url(Routes.CREATE_USER), { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id, 'Create response should include a user ID').toEqual(expect.any(Number));
        expect(created.id).toBeGreaterThan(0);
    });

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const response = await request.put(url(routeWithId(Routes.UPDATE_USER, USER_ID)), { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated).toMatchObject(payload);
    });

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const response = await request.delete(url(routeWithId(Routes.DELETE_USER, USER_ID)));
        expect(response.status()).toBe(200);
        const deleted = await response.json();
        if (deleted && typeof deleted === 'object' && 'id' in deleted) {
            expect(deleted.id).toBe(USER_ID);
        }
    });
});

test.describe('FakeStore Carts API', () => {
    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_ALL_CARTS));
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_CART_BY_ID, CART_ID)));
        expect(response.status()).toBe(200);
        const cart = await response.json();
        expect(cart.id).toBe(CART_ID);
    });

    test('GET - Carts by date range @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(START_DATE))
            .replace('{enddate}', encodeURIComponent(END_DATE));
        const response = await request.get(url(route));
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        const start = new Date(START_DATE).getTime();
        const end = new Date(END_DATE).getTime() + 24 * 60 * 60 * 1000;
        for (const cart of carts) {
            const date = new Date(cart.date).getTime();
            expect(date).toBeGreaterThanOrEqual(start);
            expect(date).toBeLessThan(end);
        }
    });

    test('GET - Carts by user @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_USER_CART.replace('{userId}', String(USER_ID))));
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        for (const cart of carts) {
            expect(cart.userId).toBe(USER_ID);
        }
    });

    test('GET - Carts with limit @master @regression @api', async ({ request }) => {
        const response = await request.get(url(Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
        expect(response.status()).toBe(200);
        const carts = await response.json();
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts).toHaveLength(LIMIT);
    });

    test('GET - Carts sorted ascending and descending @master @regression @api', async ({ request }) => {
        for (const order of ['asc', 'desc'] as const) {
            const response = await request.get(url(Routes.GET_CARTS_SORTED.replace('{order}', order)));
            expect(response.status(), `Cart sort ${order} should return 200`).toBe(200);
            const carts = await response.json();
            expect(Array.isArray(carts)).toBeTruthy();
            expectSortedIds(carts.map((cart: { id: number }) => cart.id), order);
        }
    });

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const response = await request.post(url(Routes.CREATE_CART), { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(payload.userId);
        expect(created.products).toEqual(payload.products);
    });

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const updatedQuantity = payload.products[0].quantity + 1;
        payload.products[0].quantity = updatedQuantity;
        const response = await request.put(url(routeWithId(Routes.UPDATE_CART, CART_ID)), { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated.id).toBe(CART_ID);
        expect(updated.userId).toBe(USER_ID);
        expect(updated.products[0].quantity).toBe(updatedQuantity);
    });

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const response = await request.delete(url(routeWithId(Routes.DELETE_CART, CART_ID)));
        expect(response.status()).toBe(200);
        const deleted = await response.json();
        if (deleted && typeof deleted === 'object' && 'id' in deleted) {
            expect(deleted.id).toBe(CART_ID);
        }
    });
});

test.describe('FakeStore Response Schema Validation', () => {
    const ajv = new Ajv({ allErrors: true, strict: false });

    test('GET - Product response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_PRODUCT_BY_ID, PRODUCT_ID)));
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/product_api_schema.json'));
        const validate = ajv.compile(schema);
        const isValid = validate(body);
        expect(isValid, `Product schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    test('GET - User response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_USER_BY_ID, USER_ID)));
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/user_api_schema.json'));
        const validate = ajv.compile(schema);
        const isValid = validate(body);
        expect(isValid, `User schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });

    test('GET - Cart response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(url(routeWithId(Routes.GET_CART_BY_ID, CART_ID)));
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson(path.resolve(__dirname, '../../api/schemas/cart_api_schema.json'));
        const validate = ajv.compile(schema);
        const isValid = validate(body);
        expect(isValid, `Cart schema errors: ${ajv.errorsText(validate.errors)}`).toBeTruthy();
    });
});

test.describe('FakeStore CRUD Workflows', () => {
    test('Product CRUD workflow @master @regression @api', async ({ request }) => {
        const product = RandomDataUtil.generateProductPayload();
        const create = await request.post(url(Routes.CREATE_PRODUCT), { data: product });
        expect(create.status()).toBe(201);
        const created = await create.json();
        expect(created.id).toBeTruthy();

        const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
        const update = await request.put(url(routeWithId(Routes.UPDATE_PRODUCT, created.id)), { data: updatePayload });
        expect(update.status()).toBe(200);
        const updated = await update.json();
        expect(updated.id).toBe(created.id);
        expect(updated).toMatchObject(updatePayload);

        const remove = await request.delete(url(routeWithId(Routes.DELETE_PRODUCT, created.id)));
        expect(remove.status()).toBe(200);
    });

    test('User CRUD workflow @master @regression @api', async ({ request }) => {
        const user = RandomDataUtil.generateUserPayload();
        const create = await request.post(url(Routes.CREATE_USER), { data: user });
        expect(create.status()).toBe(201);
        const created = await create.json();
        expect(created.id).toBeTruthy();

        const updatePayload = RandomDataUtil.generateUserUpdatePayload();
        const update = await request.put(url(routeWithId(Routes.UPDATE_USER, created.id)), { data: updatePayload });
        expect(update.status()).toBe(200);
        const updated = await update.json();
        expect(updated).toMatchObject(updatePayload);

        const remove = await request.delete(url(routeWithId(Routes.DELETE_USER, created.id)));
        expect(remove.status()).toBe(200);
    });

    test('Cart CRUD workflow @master @regression @api', async ({ request }) => {
        const cart = RandomDataUtil.generateCartPayload(USER_ID);
        const create = await request.post(url(Routes.CREATE_CART), { data: cart });
        expect(create.status()).toBe(201);
        const created = await create.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(USER_ID);
        expect(created.products).toEqual(cart.products);

        const updatePayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
        updatePayload.products[0].quantity = cart.products[0].quantity + 1;
        const update = await request.put(url(routeWithId(Routes.UPDATE_CART, created.id)), { data: updatePayload });
        expect(update.status()).toBe(200);
        const updated = await update.json();
        expect(updated.id).toBe(created.id);
        expect(updated.products[0].quantity).toBe(updatePayload.products[0].quantity);

        const remove = await request.delete(url(routeWithId(Routes.DELETE_CART, created.id)));
        expect(remove.status()).toBe(200);
    });
});
