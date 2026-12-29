"use client";
import { signIn, signOut, getSession } from "next-auth/react";
import { useState } from "react";
export function Logout() {
  return (
    <button
      className="outlineBtn"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Sign out
    </button>
  );
}
export function Login() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="panel max-w-md mx-auto"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        const data = new FormData(e.currentTarget);
        try {
          const res = await signIn("credentials", {
            username: data.get("username"),
            password: data.get("password"),
            redirect: false,
          });
          if (!res?.ok) {
            setError("Sign-in failed. Check your username and password.");
            return;
          }
          location.assign(
            (await getSession())?.user.role === "staff"
              ? "/staff"
              : "/dashboard" + location.search,
          );
        } catch {
          setError("Login service unavailable.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <small>Campus account</small>
      <h1>Sign in</h1>
      <label>
        Username
        <input name="username" required autoComplete="username" />
      </label>
      <label>
        Password
        <input
          type="password"
          required
          name="password"
          autoComplete="current-password"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
