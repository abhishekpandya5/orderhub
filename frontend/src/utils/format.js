export const date = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Never";
export function amount(value) {
  const [whole, decimal = "00"] = String(value).split(".");
  return BigInt(whole).toLocaleString("en-US") + "." + decimal.padEnd(2, "0");
}
