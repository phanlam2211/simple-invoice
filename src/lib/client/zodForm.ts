import type { ZodType } from "zod";
import type { FormInstance } from "antd";

// Validate form values against a Zod schema and, on failure, push the messages
// onto the matching Antd fields. Returns the parsed data or null. This keeps a
// single source of truth (the Zod schema) for both client and server checks.
export function validateWithZod<T>(
  schema: ZodType<T>,
  values: unknown,
  form: FormInstance
): T | null {
  const result = schema.safeParse(values);
  if (result.success) return result.data;

  const fields = result.error.issues.map((issue) => ({
    name: issue.path as (string | number)[],
    errors: [issue.message],
  }));
  form.setFields(fields);
  return null;
}
