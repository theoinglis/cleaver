"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { css } from "styled-system/css";
import type { User } from "@/lib/types";
import { UserMenu } from "./user-menu";

const NAV_ITEMS = [
  { href: "/recipes", label: "Recipes", icon: BookIcon },
  { href: "/cookbooks", label: "Cookbooks", icon: ShelfIcon },
  { href: "/planner", label: "Planner", icon: CalendarIcon },
  { href: "/shopping", label: "Shopping", icon: CartIcon },
];

const BOTTOM_ITEMS = [
  { href: "/organizers", label: "Organise", icon: TagIcon },
];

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
      <aside
        style={{ width: collapsed ? 72 : 230 }}
        className={css({
          position: "sticky",
          top: 0,
          h: "100vh",
          zIndex: 50,
          bg: "linear-gradient(180deg, #c4a08a 0%, #b8927c 100%)",
          display: "flex",
          flexDirection: "column",
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          overflow: "hidden",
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
            href="/recipes"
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
                Mealie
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
              pathname === item.href || pathname.startsWith(item.href + "/");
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

        {/* Bottom section */}
        <div
          className={css({
            py: "8px",
            px: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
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
          {BOTTOM_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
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
                <item.icon active={isActive} />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </div>

        {/* User menu */}
        {user && (
          <div
            className={css({
              px: "12px",
              pb: "4px",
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
            <UserMenu user={user} collapsed={collapsed} />
          </div>
        )}

        {/* Collapse toggle */}
        <div
          className={css({
            px: "12px",
            py: "16px",
            display: "flex",
            justifyContent: collapsed ? "center" : "flex-end",
          })}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={css({
              bg: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
              cursor: "pointer",
              p: "6px",
              color: "rgba(58,40,32,0.5)",
              _hover: {
                color: "rgba(58,40,32,0.8)",
                bg: "rgba(255,255,255,0.2)",
              },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.15s ease",
            })}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon flipped={collapsed} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={css({ flex: 1, minW: 0 })}>
        {children}
      </div>
    </div>
  );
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
