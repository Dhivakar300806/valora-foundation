import { test } from "node:test";
import assert from "node:assert/strict";
import { issueSignedToken } from "../src/lib/security";
import { GET } from "../src/app/api/delegate/verify/route";
const secret = "x".repeat(40);
const open = (token: string) =>
  GET(new Request("https://valora.example/api/delegate/verify?token=" + encodeURIComponent(token)));
test("emailed sign-in links open the dashboard with a cookie browsers send after a cross-site click", async () => {
  process.env.SESSION_SECRET = secret;
  const response = await open(issueSignedToken({ email: "a@example.org" }, secret, 60000));
  assert.equal(response.headers.get("location"), "https://valora.example/delegate");
  // SameSite=Strict would be withheld here, sending students back to the login page.
  assert.match(response.headers.get("set-cookie")!, /SameSite=lax/i);
});
test("expired sign-in links are rejected without a session", async () => {
  process.env.SESSION_SECRET = secret;
  const response = await open(issueSignedToken({ email: "a@example.org" }, secret, -1));
  assert.match(response.headers.get("location")!, /invalid=1/);
  assert.equal(response.headers.get("set-cookie"), null);
});
