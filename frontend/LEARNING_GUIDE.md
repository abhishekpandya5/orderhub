# Learning OrderHub through a request

## From navigation to a table

Start at [main.jsx](src/main.jsx). Strict Mode exercises effect cleanup during development. [App.jsx](src/App.jsx) puts the router under the Redux provider. [router.jsx](src/app/router.jsx) loads each page on demand. DashboardLayout redirects anonymous visitors to login and renders nested pages through Outlet. Gate checks the user role before rendering Inventory or NewOrder. Server middleware independently loads the active user and enforces roles.

Follow [Products](src/features/products/Products.jsx) into [useList](src/hooks/useList.js). URL search parameters preserve page, sort and filter choices during navigation. Changing a filter resets the page. SearchBox in [List.jsx](src/components/common/List.jsx) waits 300 ms and clears its timer when input changes. Products sends filters to PostgreSQL through Express. The product count on the dashboard comes from pagination.total even when limit is one. Inventory and Orders receive complete authorized lists, so useList.local filters first and slices second. If these lists grow, the API will need pagination and separate totals.

## Redux reads and races

[useRead](src/hooks/useRead.js) serializes plain request parameters into a stable key. The effect dispatches read and returns a cleanup that aborts the task. In [store.js](src/app/store.js), createAsyncThunk forwards its signal to a feature reader such as [productApi.js](src/features/products/productApi.js). Axios listens to that signal.

1. Pending stores a unique request ID. Matching cached data can remain visible during refresh.
2. Fulfilled replaces the corresponding result only if its ID still matches.
3. Rejected records an error for the current request and suppresses cancellation errors. Retry starts a new read.

Imagine searching for “pen” and then “pencil”. The first response could arrive last. Cancellation saves work and the ID check prevents stale updates even if cancellation arrives too late. There is one slot per resource. Two simultaneous views of different product pages would require separate keyed slots. The current routes display one at a time.

## Authentication and Axios

[AuthPage](src/features/auth/AuthPage.jsx) submits credentials through authApi, keeps the returned token in memory and dispatches identified with the user alone. [axios.js](src/api/axios.js) sets the Authorization header, unwraps successful JSON, accepts empty deletes and normalizes errors. A 401 for the current token expires that session. A rejected login stays on the form. A 403 reports denial. [providers.jsx](src/app/providers.jsx) rechecks /auth/me every minute and on focus, aborting work on cleanup. A reload loses the token. A durable session would require an agreed secure restoration mechanism.

## Controlled forms

[useForm](src/hooks/useForm.js) connects value, onChange and onBlur to local state. Zod safeParse returns either validated data or issues with field paths. Compare [the product schema](src/features/products/schema.js) to [ProductDialog](src/features/products/ProductDialog.jsx). The category select supplies a string that becomes a number. The status string “false” becomes boolean false. Blank descriptions become null. A duplicate SKU triggers an inline error. Submission uses a synchronous ref lock before awaiting the API and a busy flag for visual feedback.

## Checkout and inventory

[NewOrder](src/features/orders/NewOrder.jsx) keeps draft lines locally across catalog searches. [model.js](src/features/orders/model.js) adds lines immutably, checks uniqueness and limits, and calculates estimates in integer cents. For two units of product 7 the entire POST body is

```json
{"items":[{"productId":7,"quantity":2}]}
```

Express takes identity from the token. Read [order.service.js](../backend/src/modules/order/order.service.js) alongside the client. It sorts IDs, locks rows, checks availability, snapshots actual prices, deducts quantities and computes the total in one transaction. A conflict rolls back all lines. The UI keeps the draft on failure and refreshes products. Customers cannot read stock directly. Success clears the draft, invalidates list data and opens [Details](src/features/orders/Details.jsx) using a fresh GET. The next authorized inventory visit fetches stock. An admin in another tab can use Refresh. There is no push feed.

## Interview questions

**Why use both a ref and disabled button?** Two submit events can run before React renders the disabled state. The ref changes immediately. It cannot protect against separate tabs or replay after a timeout. That requires server-side idempotency.

**Why never subtract stock in Redux at checkout?** Other orders can change stock and the transaction can roll back. The database serializes conflicting writes and owns the final number.

**Can a client-side role check protect data?** Anyone can make an HTTP request outside React. Express authenticates and authorizes each protected operation. The UI check helps users navigate.

**What belongs in Redux?** Shared identity and reusable server reads. Draft quantities, modal visibility and touched fields have a single local owner. URL filters belong in browser history.

**How would you test stale responses?** Dispatch two pending actions, fulfill the older one first and verify that the newer request remains pending. See [test.js](test.js) for an executable example.
