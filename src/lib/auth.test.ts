import { loginWithPassword } from "./auth";

const original = global.fetch;
afterEach(() => { global.fetch = original; });

test("sign-in uses the same origin and distinguishes a wrong password", async () => {
  const request = jest.fn().mockResolvedValue(new Response(
    JSON.stringify({ detail: "Unknown email or wrong password" }), { status: 401 }));
  global.fetch = request;
  await expect(loginWithPassword("demo@example.org","wrong")).rejects.toThrow("Unknown email or wrong password");
  expect(request).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({method:"POST"}));
});

test("sign-in reports a stopped backend behind the Next proxy", async () => {
  global.fetch = jest.fn().mockResolvedValue(new Response("Internal Server Error", { status: 500 }));
  await expect(loginWithPassword("demo@example.org","test")).rejects.toThrow("npm run local");
});
