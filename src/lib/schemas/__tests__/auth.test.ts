import { loginSchema } from "../auth";

describe("loginSchema", () => {
  it("accepts a valid username/password", () => {
    const result = loginSchema.safeParse({
      username: "94756921275",
      password: "Password@12345",
    });
    expect(result.success).toBe(true);
  });

  it("trims the username", () => {
    const result = loginSchema.parse({ username: "  user  ", password: "x" });
    expect(result.username).toBe("user");
  });

  it("rejects an empty username", () => {
    const result = loginSchema.safeParse({ username: "", password: "x" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing password", () => {
    const result = loginSchema.safeParse({ username: "user", password: "" });
    expect(result.success).toBe(false);
  });
});
