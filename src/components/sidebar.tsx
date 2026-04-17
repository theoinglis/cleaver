"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { css } from "styled-system/css";
import type { User } from "@/lib/types";
import { UserMenu } from "./user-menu";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/recipes", label: "Recipes", icon: BookIcon },
  { href: "/cookbooks", label: "Cookbooks", icon: ShelfIcon },
  { href: "/planner", label: "Planner", icon: CalendarIcon },
  { href: "/shopping", label: "Shopping", icon: CartIcon },
];

// Mobile nav uses the same 4 items — profile replaces Settings

export function Sidebar({ children, user }: { children: React.ReactNode; user?: User | null }) {
  const [collapsed, setCollapsed] = useState(true);
  const pathname = usePathname();

  // Don't show sidebar on login page
  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div
      className={css({
        display: "flex",
        minH: "100vh",
      })}
    >
      {/* Desktop sidebar */}
      <aside
        style={{ width: collapsed ? 72 : 230 }}
        className={css({
          position: "sticky",
          top: 0,
          h: "100vh",
          zIndex: 50,
          bg: "linear-gradient(180deg, #c4a08a 0%, #b8927c 100%)",
          display: "none",
          flexDirection: "column",
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          overflow: "hidden",
          sm: { display: "flex" },
        })}
      >
        {/* Logo */}
        <div
          className={css({
            px: "16px",
            py: "20px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: collapsed ? "center" : "flex-start",
          })}
        >
          <Link
            href="/"
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexShrink: 0,
            })}
          >
            <div
              className={css({
                w: "36px",
                h: "36px",
                borderRadius: "10px",
                bg: "rgba(255,255,255,0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                shadow: "0 2px 8px rgba(0,0,0,0.08)",
                flexShrink: 0,
              })}
            >
              <LogoIcon />
            </div>
            {!collapsed && (
              <span
                className={css({
                  fontSize: "18px",
                  fontWeight: "700",
                  letterSpacing: "-0.02em",
                  color: "white",
                  whiteSpace: "nowrap",
                  textShadow: "0 1px 2px rgba(0,0,0,0.1)",
                })}
              >
                Cleaver
              </span>
            )}
          </Link>
        </div>

        {/* Divider */}
        <div
          className={css({
            h: "1px",
            mx: collapsed ? "16px" : "20px",
            bg: "rgba(255,255,255,0.2)",
          })}
        />

        {/* Main nav */}
        <nav
          className={css({
            flex: 1,
            py: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            px: "12px",
          })}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={css({
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  px: "12px",
                  py: "10px",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: isActive ? "700" : "600",
                  color: isActive
                    ? "white"
                    : "rgba(58,40,32,0.6)",
                  bg: isActive
                    ? "rgba(255,255,255,0.22)"
                    : "transparent",
                  _hover: {
                    bg: isActive
                      ? "rgba(255,255,255,0.22)"
                      : "rgba(255,255,255,0.12)",
                    color: isActive ? "white" : "rgba(58,40,32,0.8)",
                  },
                  transition: "all 0.15s ease",
                  justifyContent: collapsed ? "center" : "flex-start",
                  whiteSpace: "nowrap",
                })}
                title={item.label}
              >
                {isActive && (
                  <div
                    className={css({
                      position: "absolute",
                      left: 0,
                      top: "50%",
                      transform: "translateY(-50%)",
                      w: "3px",
                      h: "20px",
                      borderRadius: "0 3px 3px 0",
                      bg: "white",
                      shadow: "0 0 6px rgba(255,255,255,0.3)",
                    })}
                    style={{ left: collapsed ? -12 : -12 }}
                  />
                )}
                <item.icon active={isActive} />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div
          className={css({
            px: "12px",
            pt: "4px",
          })}
        >
          <div
            className={css({
              h: "1px",
              mx: "4px",
              mb: "8px",
              bg: "rgba(255,255,255,0.2)",
            })}
          />
          <button
            onClick={() => setCollapsed(!collapsed)}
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
              fontSize: "13px",
              fontWeight: "600",
              color: "rgba(58,40,32,0.5)",
              _hover: {
                color: "rgba(58,40,32,0.8)",
                bg: "rgba(255,255,255,0.12)",
              },
              transition: "all 0.15s ease",
              justifyContent: collapsed ? "center" : "flex-start",
            })}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon flipped={collapsed} />
            {!collapsed && (collapsed ? "Expand" : "Collapse")}
          </button>
        </div>

        {/* User menu */}
        {user && (
          <div
            className={css({
              px: "12px",
              pb: "12px",
              pt: "4px",
            })}
          >
            <UserMenu user={user} collapsed={collapsed} />
          </div>
        )}
      </aside>

      {/* Main content */}
      <div
        className={css({
          flex: 1,
          minW: 0,
          pb: "72px",
          sm: { pb: "0" },
        })}
      >
        {children}
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        className={css({
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          bg: "linear-gradient(180deg, #c4a08a 0%, #b8927c 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          h: "64px",
          pb: "env(safe-area-inset-bottom)",
          sm: { display: "none" },
        })}
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={css({
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "2px",
                py: "6px",
                px: "8px",
                color: isActive ? "white" : "rgba(58,40,32,0.4)",
                transition: "color 0.15s ease",
              })}
            >
              <div
                className={css({
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  w: "40px",
                  h: "28px",
                  borderRadius: "14px",
                  bg: isActive ? "rgba(255,255,255,0.22)" : "transparent",
                  transition: "background 0.15s ease",
                })}
              >
                <item.icon active={isActive} />
              </div>
              <span
                className={css({
                  fontSize: "10px",
                  fontWeight: isActive ? "700" : "500",
                  letterSpacing: "0.01em",
                })}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
        {user && <MobileProfileButton user={user} />}
      </nav>
    </div>
  );
}

function MobileProfileButton({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const initials = user.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const menuItemStyle = css({
    display: "flex",
    alignItems: "center",
    gap: "8px",
    px: "14px",
    py: "10px",
    fontSize: "14px",
    color: "neutral.700",
    _hover: { bg: "neutral.50" },
    transition: "background 0.1s",
    w: "100%",
  });

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        className={css({
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "2px",
          py: "6px",
          px: "8px",
          bg: "transparent",
          border: "none",
          cursor: "pointer",
          color: open ? "white" : "rgba(58,40,32,0.4)",
          transition: "color 0.15s ease",
        })}
      >
        <div
          className={css({
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            w: "28px",
            h: "28px",
            borderRadius: "50%",
            bg: open ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.15)",
            color: open ? "white" : "rgba(58,40,32,0.6)",
            fontSize: "10px",
            fontWeight: "700",
            transition: "all 0.15s ease",
          })}
        >
          {initials}
        </div>
        <span
          className={css({
            fontSize: "10px",
            fontWeight: open ? "700" : "500",
            letterSpacing: "0.01em",
          })}
        >
          Profile
        </span>
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          className={css({
            position: "fixed",
            bottom: "72px",
            right: "8px",
            w: "220px",
            bg: "white",
            borderRadius: "12px",
            shadow: "0 10px 40px rgba(139,90,60,0.15), 0 2px 10px rgba(0,0,0,0.06)",
            border: "1px solid",
            borderColor: "neutral.150",
            overflow: "hidden",
            zIndex: 1000,
            mb: "env(safe-area-inset-bottom)",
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
            <div className={css({ fontSize: "14px", fontWeight: "700", color: "neutral.900" })}>
              {user.fullName}
            </div>
            <div className={css({ fontSize: "12px", color: "neutral.400" })}>
              {user.household}
            </div>
          </div>
          <div className={css({ py: "4px" })}>
            <Link href="/account" onClick={() => setOpen(false)} className={menuItemStyle}>
              <MobileUserIcon /> Account
            </Link>
          </div>
          <div className={css({ borderTop: "1px solid", borderColor: "neutral.100", py: "4px" })}>
            <div className={css({ px: "14px", py: "6px", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em", color: "neutral.400" })}>
              Settings
            </div>
            <Link href="/settings?tab=general" onClick={() => setOpen(false)} className={menuItemStyle}>
              <MobileSettingsIcon /> General
            </Link>
            <Link href="/settings?tab=members" onClick={() => setOpen(false)} className={menuItemStyle}>
              <MobilePeopleIcon /> Members
            </Link>
            <Link href="/settings?tab=organise" onClick={() => setOpen(false)} className={menuItemStyle}>
              <MobileTagIcon /> Categories & Tags
            </Link>
          </div>
          <div className={css({ borderTop: "1px solid", borderColor: "neutral.100", py: "4px" })}>
            <button
              onClick={handleLogout}
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "8px",
                w: "100%",
                px: "14px",
                py: "10px",
                fontSize: "14px",
                color: "#dc2626",
                bg: "transparent",
                border: "none",
                cursor: "pointer",
                _hover: { bg: "#fef2f2" },
                transition: "background 0.1s",
                textAlign: "left",
              })}
            >
              <MobileLogoutIcon /> Sign out
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function MobileUserIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
}
function MobileLogoutIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>;
}
function MobileSettingsIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
}
function MobilePeopleIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
}
function MobileTagIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>;
}

function CollapseIcon({ flipped }: { flipped: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transform: flipped ? "rotate(180deg)" : undefined,
        transition: "transform 0.25s ease",
      }}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function LogoIcon() {
  return (
    <svg
      width="20"
      height="20"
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
  );
}

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function BookIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function ShelfIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function CalendarIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function CartIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

function SettingsIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function PeopleIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function TagIcon({ active }: { active?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? "2.2" : "1.8"}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}
