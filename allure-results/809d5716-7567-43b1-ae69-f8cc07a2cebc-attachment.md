# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\fakestore-api.spec.ts >> FakeStore Authentication API >> POST - Invalid login returns the authentication error @master @regression @api
- Location: tests\api\fakestore-api.spec.ts:49:5

# Error details

```
SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
```

# Test source

```ts
  1   | import * as dotenv from 'dotenv';
  2   | import path from 'path';
  3   | import Ajv from 'ajv';
  4   | import { test, expect } from '@playwright/test';
  5   | import { Routes } from '../../api/endpoints/routes';
  6   | import { DataProvider } from '../../utils/DataReader';
  7   | import { RandomDataUtil } from '../../utils/dataGenerator';
  8   | 
  9   | dotenv.config();
  10  | 
  11  | const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  12  | const USERNAME = process.env.USERNAME;
  13  | const PASSWORD = process.env.PASSWORD;
  14  | const USER_ID = Number(process.env.USER_ID || 1);
  15  | const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
  16  | const CART_ID = Number(process.env.CART_ID || 1);
  17  | const LIMIT = Number(process.env.LIMIT || 3);
  18  | const START_DATE = process.env.START_DATE || '2019-12-10';
  19  | const END_DATE = process.env.END_DATE || '2020-10-10';
  20  | 
  21  | function url(route: string): string {
  22  |     return `${BASE_URL}${route}`;
  23  | }
  24  | 
  25  | function routeWithId(route: string, id: number | string): string {
  26  |     return route.replace('{id}', encodeURIComponent(String(id)));
  27  | }
  28  | 
  29  | function expectSortedIds(ids: number[], order: 'asc' | 'desc'): void {
  30  |     const sortedIds = [...ids].sort((a, b) => order === 'asc' ? a - b : b - a);
  31  |     expect(ids, `IDs should be sorted ${order}`).toEqual(sortedIds);
  32  | }
  33  | 
  34  | test.describe('FakeStore Authentication API', () => {
  35  |     test('POST - Successful login returns a token @master @sanity @api', async ({ request }) => {
  36  |         expect(USERNAME, 'USERNAME must be configured in .env').toBeTruthy();
  37  |         expect(PASSWORD, 'PASSWORD must be configured in .env').toBeTruthy();
  38  | 
  39  |         const response = await request.post(url(Routes.AUTH_LOGIN), {
  40  |             data: { username: USERNAME, password: PASSWORD }
  41  |         });
  42  | 
  43  |         expect(response.status(), 'Successful authentication should return 201').toBe(201);
  44  |         const body = await response.json();
  45  |         expect(typeof body.token, 'Response token should be a string').toBe('string');
  46  |         expect(body.token.length, 'Response token should not be empty').toBeGreaterThan(0);
  47  |     });
  48  | 
  49  |     test('POST - Invalid login returns the authentication error @master @regression @api', async ({ request }) => {
  50  |         const credentials = RandomDataUtil.generateInvalidLoginPayload();
  51  |         const response = await request.post(url(Routes.AUTH_LOGIN), { data: credentials });
  52  | 
  53  |         expect(response.status(), 'Invalid credentials should return 401').toBe(401);
> 54  |         const body = await response.json();
      |                      ^ SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
  55  |         expect(body.message).toBe('username or password is incorrect');
  56  |     });
  57  | });
  58  | 
  59  | test.describe('FakeStore Products API', () => {
  60  |     test('GET - All products @master @sanity @api', async ({ request }) => {
  61  |         const response = await request.get(url(Routes.GET_ALL_PRODUCTS));
  62  |         expect(response.status()).toBe(200);
  63  |         const products = await response.json();
  64  |         expect(Array.isArray(products)).toBeTruthy();
  65  |         expect(products.length).toBeGreaterThan(0);
  66  |         for (const product of products) {
  67  |             expect(product).toMatchObject({
  68  |                 id: expect.any(Number),
  69  |                 title: expect.any(String),
  70  |                 price: expect.any(Number),
  71  |                 category: expect.any(String),
  72  |                 image: expect.any(String)
  73  |             });
  74  |         }
  75  |     });
  76  | 
  77  |     test('GET - Product by ID @master @sanity @api', async ({ request }) => {
  78  |         const response = await request.get(url(routeWithId(Routes.GET_PRODUCT_BY_ID, PRODUCT_ID)));
  79  |         expect(response.status()).toBe(200);
  80  |         const product = await response.json();
  81  |         expect(product.id).toBe(PRODUCT_ID);
  82  |         expect(product.title).toEqual(expect.any(String));
  83  |         expect(product.price).toEqual(expect.any(Number));
  84  |         expect(product.category).toEqual(expect.any(String));
  85  |         expect(product.image).toEqual(expect.any(String));
  86  |     });
  87  | 
  88  |     test('GET - Products with limit @master @regression @api', async ({ request }) => {
  89  |         const response = await request.get(url(Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
  90  |         expect(response.status()).toBe(200);
  91  |         const products = await response.json();
  92  |         expect(Array.isArray(products)).toBeTruthy();
  93  |         expect(products).toHaveLength(LIMIT);
  94  |     });
  95  | 
  96  |     test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
  97  |         const response = await request.get(url(Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc')));
  98  |         expect(response.status()).toBe(200);
  99  |         const products = await response.json();
  100 |         expect(Array.isArray(products)).toBeTruthy();
  101 |         expectSortedIds(products.map((product: { id: number }) => product.id), 'asc');
  102 |     });
  103 | 
  104 |     test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
  105 |         const response = await request.get(url(Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc')));
  106 |         expect(response.status()).toBe(200);
  107 |         const products = await response.json();
  108 |         expect(Array.isArray(products)).toBeTruthy();
  109 |         expectSortedIds(products.map((product: { id: number }) => product.id), 'desc');
  110 |     });
  111 | 
  112 |     test('GET - All product categories @master @sanity @api', async ({ request }) => {
  113 |         const response = await request.get(url(Routes.GET_ALL_CATEGORIES));
  114 |         expect(response.status()).toBe(200);
  115 |         const categories = await response.json();
  116 |         expect(Array.isArray(categories)).toBeTruthy();
  117 |         expect(categories.length).toBeGreaterThan(0);
  118 |     });
  119 | 
  120 |     test('GET - Products by category @master @regression @api', async ({ request }) => {
  121 |         const category = 'electronics';
  122 |         const response = await request.get(url(Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category)));
  123 |         expect(response.status()).toBe(200);
  124 |         const products = await response.json();
  125 |         expect(Array.isArray(products)).toBeTruthy();
  126 |         expect(products.length).toBeGreaterThan(0);
  127 |         for (const product of products) {
  128 |             expect(product.category).toBe(category);
  129 |         }
  130 |     });
  131 | 
  132 |     test('POST - Create product @master @regression @api', async ({ request }) => {
  133 |         const payload = RandomDataUtil.generateProductPayload();
  134 |         const response = await request.post(url(Routes.CREATE_PRODUCT), { data: payload });
  135 |         expect(response.status()).toBe(201);
  136 |         const created = await response.json();
  137 |         expect(created.id).toBeTruthy();
  138 |         expect(created).toMatchObject(payload);
  139 |     });
  140 | 
  141 |     test('PUT - Update product @master @regression @api', async ({ request }) => {
  142 |         const payload = RandomDataUtil.generateUpdatedProductPayload();
  143 |         const response = await request.put(url(routeWithId(Routes.UPDATE_PRODUCT, PRODUCT_ID)), { data: payload });
  144 |         expect(response.status()).toBe(200);
  145 |         const updated = await response.json();
  146 |         expect(updated.id).toBe(PRODUCT_ID);
  147 |         expect(updated).toMatchObject(payload);
  148 |     });
  149 | 
  150 |     test('DELETE - Product @master @regression @api', async ({ request }) => {
  151 |         const response = await request.delete(url(routeWithId(Routes.DELETE_PRODUCT, PRODUCT_ID)));
  152 |         expect(response.status()).toBe(200);
  153 |         const deleted = await response.json();
  154 |         if (deleted && typeof deleted === 'object' && 'id' in deleted) {
```