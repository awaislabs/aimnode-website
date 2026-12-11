import { z } from "zod";

import { emailField, singleLineText } from "./fields";
import { parseFormData } from "./form-data";

const schema = z.object({
  name: singleLineText({ max: 50 }),
  email: emailField,
});

function formData(entries: Record<string, string | Blob>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

describe("parseFormData", () => {
  it("returns typed, normalised data for valid input", () => {
    const result = parseFormData(schema, formData({ name: " Ada ", email: "ADA@example.com" }));

    expect(result).toEqual({ success: true, data: { name: "Ada", email: "ada@example.com" } });
  });

  it("ignores fields that are not in the schema", () => {
    const result = parseFormData(
      schema,
      formData({ name: "Ada", email: "a@b.co", isAdmin: "true" }),
    );

    expect(result.success && result.data).toEqual({ name: "Ada", email: "a@b.co" });
  });

  it("returns field-level errors for invalid input", () => {
    const result = parseFormData(schema, formData({ name: "", email: "nope" }));

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(Object.keys(result.error).sort()).toEqual(["email", "name"]);
    }
  });

  it("treats file uploads as missing values", () => {
    const result = parseFormData(schema, formData({ name: new Blob(["x"]), email: "a@b.co" }));

    expect(result.success).toBe(false);
  });
});
