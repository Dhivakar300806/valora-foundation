"use client";
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui/button";
export function DelegateLogin() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/delegate/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email") }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(data.error);
      setSent(true);
    } catch (err) {
      setError((err as Error).message || "Could not send the sign-in link.");
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <div className="login-form">
        <span className="login-icon">
          <Mail size={22} />
        </span>
        <span className="micro-label">CHECK YOUR EMAIL</span>
        <h1>Almost there.</h1>
        <p>
          If that email is registered with Valora, a sign-in link is on its
          way. It works for 1 hour.
        </p>
        <p>
          <strong>Nothing after a few minutes?</strong> Check your spam folder,
          and make sure you used the same email you registered with. If you
          registered through maduratravel.com, the organisers need to add your
          registration here before you can sign in.{" "}
          <Link className="text-link" href="/mun#contact">
            Contact the organisers
          </Link>
        </p>
        <Button type="button" onClick={() => setSent(false)}>
          Try again or use another email
        </Button>
      </div>
    );
  return (
    <form className="login-form" onSubmit={submit}>
      <span className="login-icon">
        <Mail size={22} />
      </span>
      <span className="micro-label">VALORA DELEGATE DASHBOARD</span>
      <h1>
        Your conferences,
        <br />
        in one place.
      </h1>
      <p>
        Enter the email you registered with. We’ll send you a secure sign-in
        link — no password needed.
      </p>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
        />
      </label>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send sign-in link"}
        <ArrowRight size={17} />
      </Button>
      <small>Used only for registered Valora delegates.</small>
    </form>
  );
}
