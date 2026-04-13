"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { css } from "styled-system/css";
import type { User } from "@/lib/types";
import { updateProfileAction, changePasswordAction } from "./actions";

const inputStyle = css({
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
});

const labelStyle = css({
  display: "block",
  fontSize: "13px",
  fontWeight: "600",
  color: "neutral.700",
  mb: "6px",
});

const buttonStyle = css({
  py: "10px",
  px: "20px",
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
});

export function AccountForm({ user }: { user: User }) {
  const router = useRouter();

  // Profile form
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [username, setUsername] = useState(user.username);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProfileMessage("");
    setProfileError("");
    setProfileLoading(true);

    const formData = new FormData();
    formData.set("fullName", fullName);
    formData.set("email", email);
    formData.set("username", username);

    const result = await updateProfileAction(formData);
    setProfileLoading(false);

    if (result.error) {
      setProfileError(result.error);
    } else {
      setProfileMessage("Profile updated");
      router.refresh();
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    setPasswordLoading(true);

    const formData = new FormData();
    formData.set("currentPassword", currentPassword);
    formData.set("newPassword", newPassword);
    formData.set("confirmPassword", confirmPassword);

    const result = await changePasswordAction(formData);
    setPasswordLoading(false);

    if (result.error) {
      setPasswordError(result.error);
    } else {
      setPasswordMessage("Password changed");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className={css({ maxW: "600px", mx: "auto", p: "40px 24px" })}>
      {/* Header */}
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "16px",
          mb: "32px",
        })}
      >
        <div
          className={css({
            w: "56px",
            h: "56px",
            borderRadius: "14px",
            bg: "#b8927c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "20px",
            fontWeight: "700",
            flexShrink: 0,
          })}
        >
          {initials}
        </div>
        <div>
          <h1
            className={css({
              fontSize: "24px",
              fontWeight: "700",
              color: "neutral.900",
            })}
          >
            {user.fullName}
          </h1>
          <p
            className={css({
              fontSize: "14px",
              color: "neutral.500",
            })}
          >
            {user.email}
            {user.admin && (
              <span
                className={css({
                  ml: "8px",
                  px: "6px",
                  py: "2px",
                  bg: "brand.50",
                  color: "brand.700",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "600",
                })}
              >
                Admin
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Profile section */}
      <section className={css({ mb: "40px" })}>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          Profile
        </h2>
        <form onSubmit={handleProfileSubmit}>
          <div className={css({ display: "flex", flexDirection: "column", gap: "16px" })}>
            <div>
              <label className={labelStyle}>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputStyle}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputStyle}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputStyle}
                required
              />
            </div>
          </div>

          {profileError && (
            <p className={css({ fontSize: "13px", color: "#dc2626", mt: "12px" })}>
              {profileError}
            </p>
          )}
          {profileMessage && (
            <p className={css({ fontSize: "13px", color: "#16a34a", mt: "12px" })}>
              {profileMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={profileLoading}
            className={css({ mt: "16px" })}
          >
            <span className={buttonStyle}>
              {profileLoading ? "Saving..." : "Save changes"}
            </span>
          </button>
        </form>
      </section>

      {/* Password section */}
      <section className={css({ mb: "40px" })}>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          Change Password
        </h2>
        <form onSubmit={handlePasswordSubmit}>
          <div className={css({ display: "flex", flexDirection: "column", gap: "16px" })}>
            <div>
              <label className={labelStyle}>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputStyle}
                required
              />
            </div>
            <div>
              <label className={labelStyle}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputStyle}
                required
                minLength={8}
              />
            </div>
            <div>
              <label className={labelStyle}>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputStyle}
                required
                minLength={8}
              />
            </div>
          </div>

          {passwordError && (
            <p className={css({ fontSize: "13px", color: "#dc2626", mt: "12px" })}>
              {passwordError}
            </p>
          )}
          {passwordMessage && (
            <p className={css({ fontSize: "13px", color: "#16a34a", mt: "12px" })}>
              {passwordMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className={css({ mt: "16px" })}
          >
            <span className={buttonStyle}>
              {passwordLoading ? "Changing..." : "Change password"}
            </span>
          </button>
        </form>
      </section>

      {/* Account info */}
      <section className={css({ mb: "40px" })}>
        <h2
          className={css({
            fontSize: "16px",
            fontWeight: "700",
            color: "neutral.900",
            mb: "16px",
            pb: "8px",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          Account Details
        </h2>
        <div className={css({ display: "flex", flexDirection: "column", gap: "8px" })}>
          <Detail label="Group" value={user.group} />
          <Detail label="Household" value={user.household} />
          <Detail label="Auth Method" value={user.authMethod} />
        </div>
      </section>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className={css({
          py: "10px",
          px: "20px",
          bg: "transparent",
          color: "#dc2626",
          border: "1px solid #dc2626",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: "600",
          cursor: "pointer",
          transition: "all 0.15s",
          _hover: { bg: "#fef2f2" },
        })}
      >
        Sign out
      </button>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className={css({ display: "flex", gap: "8px", fontSize: "14px" })}>
      <span className={css({ color: "neutral.500", minW: "120px" })}>{label}</span>
      <span className={css({ color: "neutral.800", fontWeight: "500" })}>{value}</span>
    </div>
  );
}
