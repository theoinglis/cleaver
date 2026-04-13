"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { css } from "styled-system/css";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/recipes";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }

      router.push(from);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div
      className={css({
        minH: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bg: "linear-gradient(135deg, #c4a08a 0%, #b8927c 50%, #a07860 100%)",
        p: "20px",
      })}
    >
      <div
        className={css({
          w: "100%",
          maxW: "400px",
          bg: "white",
          borderRadius: "16px",
          shadow: "0 20px 60px rgba(0,0,0,0.15)",
          p: "40px",
        })}
      >
        {/* Logo */}
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "12px",
            mb: "32px",
            justifyContent: "center",
          })}
        >
          <div
            className={css({
              w: "44px",
              h: "44px",
              borderRadius: "12px",
              bg: "#b8927c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 1h8a4 4 0 0 1 4 4v8L6 18V1z" />
              <circle cx="10" cy="5" r="1" fill="white" stroke="none" />
              <path d="M6 20l5-2v5H6v-3z" />
            </svg>
          </div>
          <span
            className={css({
              fontSize: "24px",
              fontWeight: "700",
              letterSpacing: "-0.02em",
              color: "neutral.900",
            })}
          >
            Mealie
          </span>
        </div>

        <h1
          className={css({
            fontSize: "20px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "4px",
            textAlign: "center",
          })}
        >
          Welcome back
        </h1>
        <p
          className={css({
            fontSize: "14px",
            color: "neutral.500",
            mb: "24px",
            textAlign: "center",
          })}
        >
          Sign in to your account
        </p>

        <form onSubmit={handleSubmit}>
          <div className={css({ mb: "16px" })}>
            <label
              className={css({
                display: "block",
                fontSize: "13px",
                fontWeight: "600",
                color: "neutral.700",
                mb: "6px",
              })}
            >
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              className={css({
                w: "100%",
                px: "12px",
                py: "10px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "neutral.200",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.15s",
                _focus: { borderColor: "brand.400" },
              })}
              placeholder="you@example.com"
            />
          </div>

          <div className={css({ mb: "24px" })}>
            <label
              className={css({
                display: "block",
                fontSize: "13px",
                fontWeight: "600",
                color: "neutral.700",
                mb: "6px",
              })}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={css({
                w: "100%",
                px: "12px",
                py: "10px",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "neutral.200",
                fontSize: "14px",
                outline: "none",
                transition: "border-color 0.15s",
                _focus: { borderColor: "brand.400" },
              })}
              placeholder="Your password"
            />
          </div>

          {error && (
            <p
              className={css({
                fontSize: "13px",
                color: "#dc2626",
                mb: "16px",
                textAlign: "center",
                bg: "#fef2f2",
                p: "8px 12px",
                borderRadius: "8px",
              })}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={css({
              w: "100%",
              py: "10px",
              px: "16px",
              bg: "#b8927c",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.15s",
              _hover: { bg: "#a07860" },
              _disabled: { opacity: 0.6, cursor: "not-allowed" },
            })}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
