import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { config, middleware } from "@/middleware";

function requestTo(path: string, cookie?: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"), {
    headers: cookie ? { cookie } : undefined,
  });
}

describe("middleware", () => {
  it("redirects to /login when the auth cookie is missing", () => {
    const response = middleware(requestTo("/"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("redirects to /login when the auth cookie has the wrong value", () => {
    const response = middleware(requestTo("/", "habit_auth=0"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("passes the request through when the auth cookie is set", () => {
    const response = middleware(requestTo("/", "habit_auth=1"));
    expect(response.headers.get("location")).toBeNull();
  });

  it("does not guard the login page or the login route", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);

    expect(matcher.test("/login")).toBe(false);
    expect(matcher.test("/api/login")).toBe(false);
    expect(matcher.test("/")).toBe(true);
    expect(matcher.test("/stats")).toBe(true);
  });
});
