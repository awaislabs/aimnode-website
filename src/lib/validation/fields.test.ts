import { emailField, multiLineText, singleLineText, stripControlCharacters } from "./fields";

describe("stripControlCharacters", () => {
  it("removes control characters but keeps tabs and newlines", () => {
    expect(stripControlCharacters("a\u0000b\u0007c\td\ne")).toBe("abc\td\ne");
  });
});

describe("singleLineText", () => {
  const schema = singleLineText({ min: 2, max: 20 });

  it("trims and collapses line breaks", () => {
    expect(schema.parse("  hello\r\nworld ")).toBe("hello world");
  });

  it("enforces length after normalisation", () => {
    expect(schema.safeParse("  a  ").success).toBe(false);
    expect(schema.safeParse("x".repeat(21)).success).toBe(false);
  });
});

describe("multiLineText", () => {
  it("normalises line endings", () => {
    expect(multiLineText({ max: 50 }).parse("one\r\ntwo\rthree")).toBe("one\ntwo\nthree");
  });
});

describe("emailField", () => {
  it("normalises valid emails", () => {
    expect(emailField.parse("  Person@Example.COM ")).toBe("person@example.com");
  });

  it("rejects invalid and oversized emails", () => {
    expect(emailField.safeParse("not-an-email").success).toBe(false);
    expect(emailField.safeParse(`${"a".repeat(250)}@x.io`).success).toBe(false);
  });
});
