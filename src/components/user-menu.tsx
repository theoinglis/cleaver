"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { css } from "styled-system/css";
import type { User } from "@/lib/types";

const menuItemStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "8px",
  px: "14px",
  py: "8px",
  fontSize: "13px",
  color: "neutral.700",
  _hover: { bg: "neutral.50" },
  transition: "background 0.1s",
  w: "100%",
});

export function UserMenu({
  user,
  collapsed,
}: {
  user: User;
  collapsed: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (collapsed) {
      // Show to the right of the button, aligned to bottom
      setMenuStyle({ bottom: window.innerHeight - rect.bottom, left: rect.right + 8 });
    } else {
      // Show above the button
      setMenuStyle({ bottom: window.innerHeight - rect.top + 8, left: rect.left });
    }
  }, [collapsed]);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    function handleClick(e: MouseEvent) {
      if (
        menuRef.current && !menuRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, updatePosition]);

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "10px",
          w: "100%",
          px: "12px",
          py: "8px",
          bg: "transparent",
          border: "none",
          borderRadius: "10px",
          cursor: "pointer",
          transition: "all 0.15s",
          _hover: { bg: "rgba(255,255,255,0.12)" },
          justifyContent: collapsed ? "center" : "flex-start",
        })}
        title={user.fullName}
      >
        <div
          className={css({
            w: "32px",
            h: "32px",
            borderRadius: "8px",
            bg: "rgba(255,255,255,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "12px",
            fontWeight: "700",
            flexShrink: 0,
          })}
        >
          {initials}
        </div>
        {!collapsed && (
          <>
            <div
              className={css({
                flex: 1,
                textAlign: "left",
                overflow: "hidden",
                whiteSpace: "nowrap",
              })}
            >
              <div
                className={css({
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "white",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                })}
              >
                {user.fullName}
              </div>
            </div>
            <ChevronUpDownIcon />
          </>
        )}
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          className={css({
            position: "fixed",
            w: "220px",
            bg: "white",
            borderRadius: "12px",
            shadow: "0 10px 40px rgba(139,90,60,0.15), 0 2px 10px rgba(0,0,0,0.06)",
            border: "1px solid",
            borderColor: "neutral.150",
            overflow: "hidden",
            zIndex: 1000,
          })}
        >
          <div
            className={css({
              px: "14px",
              py: "12px",
              bg: "linear-gradient(135deg, rgba(196,160,138,0.08) 0%, rgba(184,146,124,0.04) 100%)",
              borderBottom: "1px solid",
              borderColor: "neutral.100",
            })}
          >
            <div
              className={css({
                fontSize: "13px",
                fontWeight: "700",
                color: "neutral.900",
              })}
            >
              {user.fullName}
            </div>
            <div className={css({ fontSize: "12px", color: "neutral.400" })}>
              {user.household}
            </div>
          </div>
          <div className={css({ py: "4px" })}>
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className={menuItemStyle}
            >
              <UserIcon />
              Account
            </Link>
          </div>
          <div
            className={css({
              borderTop: "1px solid",
              borderColor: "neutral.100",
              py: "4px",
            })}
          >
            <div
              className={css({
                px: "14px",
                py: "6px",
                fontSize: "11px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "neutral.400",
              })}
            >
              Settings
            </div>
            <Link
              href="/settings?tab=general"
              onClick={() => setOpen(false)}
              className={menuItemStyle}
            >
              <SettingsIcon />
              General
            </Link>
            <Link
              href="/settings?tab=members"
              onClick={() => setOpen(false)}
              className={menuItemStyle}
            >
              <PeopleIcon />
              Members
            </Link>
            <Link
              href="/settings?tab=organise"
              onClick={() => setOpen(false)}
              className={menuItemStyle}
            >
              <TagIcon />
              Categories & Tags
            </Link>
          </div>
          <div
            className={css({
              borderTop: "1px solid",
              borderColor: "neutral.100",
              py: "4px",
            })}
          >
            <button
              onClick={handleLogout}
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "8px",
                w: "100%",
                px: "14px",
                py: "8px",
                fontSize: "13px",
                color: "#dc2626",
                bg: "transparent",
                border: "none",
                cursor: "pointer",
                _hover: { bg: "#fef2f2" },
                transition: "background 0.1s",
                textAlign: "left",
              })}
            >
              <LogoutIcon />
              Sign out
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function UserIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}

function ChevronUpDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="7 15 12 20 17 15" />
      <polyline points="7 9 12 4 17 9" />
    </svg>
  );
}
