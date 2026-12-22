import { useState, useRef } from "react";
import { toast } from "sonner";
export function useForm(schema, initial, save) {
  const [values, set] = useState(initial),
    [errors, show] = useState({}),
    [busy, pending] = useState(false);
  const lock = useRef(false);
  function field(name) {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: (e) => {
        set({ ...values, [name]: e.target.value });
        show({ ...errors, [name]: null, form: null });
      },
      onBlur: () => {
        const issue = schema
          .safeParse(values)
          .error?.issues.find((i) => i.path.join(".") === name);
        show((old) => ({ ...old, [name]: issue?.message }));
      },
    };
  }
  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      show(
        Object.fromEntries(
          parsed.error.issues.map((i) => [
            i.path.join(".") || "form",
            i.message,
          ]),
        ),
      );
      return;
    }
    lock.current = true;
    pending(true);
    show({});
    try {
      await save(parsed.data);
    } catch (error) {
      const found = { form: error.message };
      for (const part of error.message.split("; ")) {
        const [key, ...rest] = part.split(": ");
        if (Object.hasOwn(values, key) && rest.length)
          found[key] = rest.join(": ");
      }
      show(found);
      toast.error(error.message);
    } finally {
      lock.current = false;
      pending(false);
    }
  }
  return { values, field, errors, busy, submit };
}
