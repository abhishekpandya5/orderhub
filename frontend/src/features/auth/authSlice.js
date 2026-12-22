import { createSlice } from "@reduxjs/toolkit";
const slice = createSlice({
  name: "auth",
  initialState: { user: null },
  reducers: {
    identified(state, { payload }) {
      state.user = payload;
    },
    logout(state) {
      state.user = null;
    },
  },
});
export const { identified, logout } = slice.actions;
export const selectAdmin = (s) => s.auth.user?.role === "admin";
export default slice.reducer;
