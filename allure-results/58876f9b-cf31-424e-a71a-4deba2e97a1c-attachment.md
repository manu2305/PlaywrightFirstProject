# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\fakestore-api.spec.ts >> FakeStore Users API >> PUT - Update user @master @regression @api
- Location: tests\api\fakestore-api.spec.ts:203:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: undefined
```

# Test source

```ts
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
  155 |             expect(deleted.id).toBe(PRODUCT_ID);
  156 |         }
  157 |     });
  158 | });
  159 | 
  160 | test.describe('FakeStore Users API', () => {
  161 |     test('GET - All users @master @sanity @api', async ({ request }) => {
  162 |         const response = await request.get(url(Routes.GET_ALL_USERS));
  163 |         expect(response.status()).toBe(200);
  164 |         const users = await response.json();
  165 |         expect(Array.isArray(users)).toBeTruthy();
  166 |         expect(users.length).toBeGreaterThan(0);
  167 |     });
  168 | 
  169 |     test('GET - User by ID @master @sanity @api', async ({ request }) => {
  170 |         const response = await request.get(url(routeWithId(Routes.GET_USER_BY_ID, USER_ID)));
  171 |         expect(response.status()).toBe(200);
  172 |         const user = await response.json();
  173 |         expect(user.id).toBe(USER_ID);
  174 |     });
  175 | 
  176 |     test('GET - Users with limit @master @regression @api', async ({ request }) => {
  177 |         const response = await request.get(url(Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
  178 |         expect(response.status()).toBe(200);
  179 |         const users = await response.json();
  180 |         expect(Array.isArray(users)).toBeTruthy();
  181 |         expect(users).toHaveLength(LIMIT);
  182 |     });
  183 | 
  184 |     test('GET - Users sorted ascending and descending @master @regression @api', async ({ request }) => {
  185 |         for (const order of ['asc', 'desc'] as const) {
  186 |             const response = await request.get(url(Routes.GET_USERS_SORTED.replace('{order}', order)));
  187 |             expect(response.status(), `User sort ${order} should return 200`).toBe(200);
  188 |             const users = await response.json();
  189 |             expect(Array.isArray(users)).toBeTruthy();
  190 |             expectSortedIds(users.map((user: { id: number }) => user.id), order);
  191 |         }
  192 |     });
  193 | 
  194 |     test('POST - Create user @master @regression @api', async ({ request }) => {
  195 |         const payload = RandomDataUtil.generateUserPayload();
  196 |         const response = await request.post(url(Routes.CREATE_USER), { data: payload });
  197 |         expect(response.status()).toBe(201);
  198 |         const created = await response.json();
  199 |         expect(created.id).toBeTruthy();
  200 |         expect(created).toMatchObject(payload);
  201 |     });
  202 | 
  203 |     test('PUT - Update user @master @regression @api', async ({ request }) => {
  204 |         const payload = RandomDataUtil.generateUserUpdatePayload();
  205 |         const response = await request.put(url(routeWithId(Routes.UPDATE_USER, USER_ID)), { data: payload });
  206 |         expect(response.status()).toBe(200);
  207 |         const updated = await response.json();
> 208 |         expect(updated.id).toBe(USER_ID);
      |                            ^ Error: expect(received).toBe(expected) // Object.is equality
  209 |         expect(updated).toMatchObject(payload);
  210 |     });
  211 | 
  212 |     test('DELETE - User @master @regression @api', async ({ request }) => {
  213 |         const response = await request.delete(url(routeWithId(Routes.DELETE_USER, USER_ID)));
  214 |         expect(response.status()).toBe(200);
  215 |         const deleted = await response.json();
  216 |         if (deleted && typeof deleted === 'object' && 'id' in deleted) {
  217 |             expect(deleted.id).toBe(USER_ID);
  218 |         }
  219 |     });
  220 | });
  221 | 
  222 | test.describe('FakeStore Carts API', () => {
  223 |     test('GET - All carts @master @sanity @api', async ({ request }) => {
  224 |         const response = await request.get(url(Routes.GET_ALL_CARTS));
  225 |         expect(response.status()).toBe(200);
  226 |         const carts = await response.json();
  227 |         expect(Array.isArray(carts)).toBeTruthy();
  228 |         expect(carts.length).toBeGreaterThan(0);
  229 |     });
  230 | 
  231 |     test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
  232 |         const response = await request.get(url(routeWithId(Routes.GET_CART_BY_ID, CART_ID)));
  233 |         expect(response.status()).toBe(200);
  234 |         const cart = await response.json();
  235 |         expect(cart.id).toBe(CART_ID);
  236 |     });
  237 | 
  238 |     test('GET - Carts by date range @master @regression @api', async ({ request }) => {
  239 |         const route = Routes.GET_CARTS_BY_DATE_RANGE
  240 |             .replace('{startdate}', encodeURIComponent(START_DATE))
  241 |             .replace('{enddate}', encodeURIComponent(END_DATE));
  242 |         const response = await request.get(url(route));
  243 |         expect(response.status()).toBe(200);
  244 |         const carts = await response.json();
  245 |         expect(Array.isArray(carts)).toBeTruthy();
  246 |         const start = new Date(START_DATE).getTime();
  247 |         const end = new Date(END_DATE).getTime() + 24 * 60 * 60 * 1000;
  248 |         for (const cart of carts) {
  249 |             const date = new Date(cart.date).getTime();
  250 |             expect(date).toBeGreaterThanOrEqual(start);
  251 |             expect(date).toBeLessThan(end);
  252 |         }
  253 |     });
  254 | 
  255 |     test('GET - Carts by user @master @regression @api', async ({ request }) => {
  256 |         const response = await request.get(url(Routes.GET_USER_CART.replace('{userId}', String(USER_ID))));
  257 |         expect(response.status()).toBe(200);
  258 |         const carts = await response.json();
  259 |         expect(Array.isArray(carts)).toBeTruthy();
  260 |         for (const cart of carts) {
  261 |             expect(cart.userId).toBe(USER_ID);
  262 |         }
  263 |     });
  264 | 
  265 |     test('GET - Carts with limit @master @regression @api', async ({ request }) => {
  266 |         const response = await request.get(url(Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT))));
  267 |         expect(response.status()).toBe(200);
  268 |         const carts = await response.json();
  269 |         expect(Array.isArray(carts)).toBeTruthy();
  270 |         expect(carts).toHaveLength(LIMIT);
  271 |     });
  272 | 
  273 |     test('GET - Carts sorted ascending and descending @master @regression @api', async ({ request }) => {
  274 |         for (const order of ['asc', 'desc'] as const) {
  275 |             const response = await request.get(url(Routes.GET_CARTS_SORTED.replace('{order}', order)));
  276 |             expect(response.status(), `Cart sort ${order} should return 200`).toBe(200);
  277 |             const carts = await response.json();
  278 |             expect(Array.isArray(carts)).toBeTruthy();
  279 |             expectSortedIds(carts.map((cart: { id: number }) => cart.id), order);
  280 |         }
  281 |     });
  282 | 
  283 |     test('POST - Create cart @master @regression @api', async ({ request }) => {
  284 |         const payload = RandomDataUtil.generateCartPayload(USER_ID);
  285 |         const response = await request.post(url(Routes.CREATE_CART), { data: payload });
  286 |         expect(response.status()).toBe(201);
  287 |         const created = await response.json();
  288 |         expect(created.id).toBeTruthy();
  289 |         expect(created.userId).toBe(payload.userId);
  290 |         expect(created.products).toEqual(payload.products);
  291 |     });
  292 | 
  293 |     test('PUT - Update cart @master @regression @api', async ({ request }) => {
  294 |         const payload = RandomDataUtil.generateCartPayload(USER_ID);
  295 |         const updatedQuantity = payload.products[0].quantity + 1;
  296 |         payload.products[0].quantity = updatedQuantity;
  297 |         const response = await request.put(url(routeWithId(Routes.UPDATE_CART, CART_ID)), { data: payload });
  298 |         expect(response.status()).toBe(200);
  299 |         const updated = await response.json();
  300 |         expect(updated.id).toBe(CART_ID);
  301 |         expect(updated.userId).toBe(USER_ID);
  302 |         expect(updated.products[0].quantity).toBe(updatedQuantity);
  303 |     });
  304 | 
  305 |     test('DELETE - Cart @master @regression @api', async ({ request }) => {
  306 |         const response = await request.delete(url(routeWithId(Routes.DELETE_CART, CART_ID)));
  307 |         expect(response.status()).toBe(200);
  308 |         const deleted = await response.json();
```