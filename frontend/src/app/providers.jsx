import { Provider, useSelector, useDispatch } from "react-redux";
import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { store } from "./store";
import { me } from "../features/auth/authApi";
import { identified, logout } from "../features/auth/authSlice";
function Session() {
  const user = useSelector((s) => s.auth.user),
    dispatch = useDispatch();
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const check = async () => {
      try {
        const { data } = await me(controller.signal);
        if (controller.signal.aborted) return;
        if (data.role !== user.role) {
          dispatch(logout());
          toast.info("Your permissions changed. Sign in again.");
        } else if (data.name !== user.name) dispatch(identified(data));
      } catch (error) {
        if (!controller.signal.aborted && error.status !== 401)
          toast.error(error.message);
      }
    };
    const timer = setInterval(check, 60000);
    window.addEventListener("focus", check);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", check);
    };
  }, [user, dispatch]);
  return null;
}
export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <Session />
      {children}
      <Toaster richColors />
    </Provider>
  );
}
