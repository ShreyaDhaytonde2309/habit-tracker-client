import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/login/route";

function loginRequest(body: string) {
  return new Request("http://localhost:3000/api/login", { method: "POST", body });
}

function credentials(name: string, password: string) {
  return loginRequest(JSON.stringify({ name, password }));
}

describe("POST /api/login", () => {
  beforeEach(() => {
    vi.stubEnv("LOGIN_NAME", "test-user");
    vi.stubEnv("LOGIN_PASSWORD", "test-password");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sets the auth cookie for the configured credentials", async () => {
    const response = await POST(credentials("test-user", "test-password"));

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("habit_auth=1");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=604800");
  });

  it.each([
    ["a wrong password", credentials("test-user", "nope")],
    ["a wrong name", credentials("nobody", "test-password")],
    ["a body that is not JSON", loginRequest("not json")],
  ])("refuses %s without setting a cookie", async (_, request) => {
    const response = await POST(request);

    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each(["LOGIN_NAME", "LOGIN_PASSWORD"])("refuses everyone when %s is not set", async (variable) => {
    vi.stubEnv(variable, "");

    const response = await POST(credentials("", ""));

    expect(response.status).toBe(503);
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
