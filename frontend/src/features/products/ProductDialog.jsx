import { useDispatch } from "react-redux";
import { invalidate } from "../../app/store";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "../../hooks/useForm";
import { useRead } from "../../hooks/useRead";
import { Modal, Field, Form } from "../../components/ui/Controls";
import { Results } from "../../components/common/List";
import { categorySchema, productSchema, price } from "./schema";
import { createCategory, removeProduct, saveProduct } from "./productApi";
import { amount } from "../../utils/format";
export default function ProductDialog({
  action,
  row,
  categories,
  close,
  done,
  filters,
  apply,
}) {
  const dispatch = useDispatch();
  const details = useRead("product", row?.id, action === "Details");
  const deleting = action === "Delete product",
    category = action === "Add category",
    filter = action === "Price range";
  const range = z
    .object({
      minPrice: price.or(z.literal("")),
      maxPrice: price.or(z.literal("")),
    })
    .refine(
      (v) => !v.maxPrice || +v.minPrice <= +v.maxPrice,
      "Minimum exceeds maximum",
    );
  const form = useForm(
    deleting
      ? z.object({})
      : filter
        ? range
        : category
          ? categorySchema
          : productSchema,
    {
      name: row?.name || "",
      sku: row?.sku || "",
      categoryId: String(row?.category_id || ""),
      description: row?.description || "",
      price: row?.price || "",
      isActive: String(row?.is_active ?? true),
      minPrice: filters.minPrice || "",
      maxPrice: filters.maxPrice || "",
    },
    async (body) => {
      if (filter) {
        apply(body);
        close();
        return;
      }
      try {
        if (deleting) await removeProduct(row.id);
        else if (category) await createCategory(body);
        else await saveProduct(row?.id, body);
      } catch (error) {
        if (error.status === 409 && error.message === "Record already exists")
          throw new Error(
            category
              ? "name: Category already exists"
              : "sku: SKU already exists",
            { cause: error },
          );
        throw error;
      }
      toast.success(
        deleting
          ? "Product deleted"
          : category
            ? "Category added"
            : "Product saved",
      );
      dispatch(invalidate(["product", "inventory", "stock"]));
      done();
    },
  );
  const p = details.data;
  return (
    <Modal title={action} close={close} busy={form.busy}>
      {action === "Details" ? (
        <Results query={details}>
          {p && (
            <div className="space-y-3">
              <h2>{p.name}</h2>
              <p>
                {p.sku} · {p.category_name}
              </p>
              <p>
                {amount(p.price)} · {p.is_active ? "Active" : "Inactive"}
              </p>
              <p>{p.description}</p>
            </div>
          )}
        </Results>
      ) : (
        <Form
          form={form}
          label={deleting ? "Delete product" : filter ? "Apply" : "Save"}
          variant={deleting ? "danger" : ""}
        >
          {deleting ? (
            <p>Delete {row.name} and its inventory? This cannot be undone.</p>
          ) : filter ? (
            <>
              <Field label="Minimum price" {...form.field("minPrice")} />
              <Field label="Maximum price" {...form.field("maxPrice")} />
            </>
          ) : (
            <>
              <Field required label="Name" {...form.field("name")} />
              {!category && (
                <>
                  <Field required label="SKU" {...form.field("sku")} />
                  <Field
                    required
                    label="Category"
                    as="select"
                    {...form.field("categoryId")}
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Field>
                  <Field
                    required
                    label="Price"
                    inputMode="decimal"
                    {...form.field("price")}
                  />
                  <Field label="Status" as="select" {...form.field("isActive")}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </Field>
                </>
              )}
              <Field
                label="Description"
                as="textarea"
                {...form.field("description")}
              />
            </>
          )}
        </Form>
      )}
    </Modal>
  );
}
