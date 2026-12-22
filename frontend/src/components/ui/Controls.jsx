import { useEffect, useRef } from "react";
import { LoaderCircle, X } from "lucide-react";
export function Button({ busy, children, variant = "", disabled, ...props }) {
  return (
    <button
      type="button"
      className={"btn " + variant}
      disabled={disabled || busy}
      {...props}
    >
      {busy && <LoaderCircle className="animate-spin" size={16} />}
      {children}
    </button>
  );
}
export function Field({ label, error, as: Control = "input", ...props }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <Control aria-invalid={!!error} {...props} />
      {error && (
        <span role="alert" className="text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}
export function Modal({ title, close, busy, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="flex justify-between items-center mb-5">
        <h2>{title}</h2>
        <button aria-label="Close" disabled={busy} onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Form({ form, label, children, disabled, variant }) {
  return (
    <form noValidate onSubmit={form.submit} className="grid gap-4">
      <fieldset disabled={form.busy} className="grid gap-4">
        {children}
      </fieldset>
      {form.errors.form && (
        <p role="alert" className="text-red-700">
          {form.errors.form}
        </p>
      )}
      <Button
        type="submit"
        variant={variant}
        busy={form.busy}
        disabled={disabled}
      >
        {label}
      </Button>
    </form>
  );
}
