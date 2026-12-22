import {
  configureStore,
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";
import auth, { logout } from "../features/auth/authSlice.js";
import {
  products,
  categories,
  product,
} from "../features/products/productApi.js";
import { inventory, stock } from "../features/inventory/inventoryApi.js";
import { orders, order } from "../features/orders/orderApi.js";
import { setSession } from "../api/axios.js";
const readers = {
  products,
  categories,
  product,
  inventory,
  stock,
  orders,
  order,
};
export const read = createAsyncThunk(
  "records/read",
  ({ name, params }, { signal }) => readers[name](params, signal),
);
const records = createSlice({
  name: "records",
  initialState: {},
  reducers: {
    invalidate(state, { payload }) {
      for (const name of payload) delete state[name];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => ({}))
      .addCase(read.pending, (state, { meta }) => {
        const { name, key } = meta.arg;
        const previous = state[name];
        state[name] = {
          key,
          id: meta.requestId,
          loading: true,
          result: previous?.key === key ? previous.result : null,
        };
      })
      .addCase(read.fulfilled, (state, { meta, payload }) => {
        const row = state[meta.arg.name];
        if (row?.id === meta.requestId) {
          row.result = payload;
          row.loading = false;
        }
      })
      .addCase(read.rejected, (state, { meta, error }) => {
        const row = state[meta.arg.name];
        if (row?.id === meta.requestId) {
          row.loading = false;
          if (!meta.aborted) row.error = error.message;
        }
      });
  },
});
export const { invalidate } = records.actions;
export const store = configureStore({
  reducer: { auth, records: records.reducer },
});
store.subscribe(() => {
  if (!store.getState().auth.user) setSession(null);
});
