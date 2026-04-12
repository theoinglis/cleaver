"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { css } from "styled-system/css";

const NAV_ITEMS = [
  { href: "/recipes", label: "Recipes", icon: BookIcon },
  { href: "/cookbooks", label: "Cookbooks", icon: ShelfIcon },
  { href: "/planner", label: "Planner", icon: CalendarIcon },
  { href: "/shopping", label: "Shopping", icon: CartIcon },
];

export function Sidebar({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div
      className={css({
        display: "flex",
        minH: "100vh",
      })}
    >
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className={css({
            position: "fixed",
            inset: 0,
            bg: "rgba(0,0,0,0.3)",
            zIndex: 40,
            md: { display: "none" },
          })}
        />
      )}

      {/* Sidebar */}
      <aside
        className={css({
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
          bg: "white",
          borderRight: "1px solid",
          borderColor: "neutral.200",
          display: "flex",
          flexDirection: "column",
          transition: "all 0.2s ease",
          transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          md: { transform: "translateX(0)", position: "sticky" },
        })}
        style={{ width: collapsed ? 68 : 220 }}
      >
        {/* Logo */}
        <div
          className={css({
            px: "16px",
            py: "18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "neutral.100",
          })}
        >
          {!collapsed && (
            <Link
              href="/recipes"
              className={css({
                fontSize: "18px",
                fontWeight: "700",
                letterSpacing: "-0.02em",
                color: "neutral.900",
              })}
            >
              Mealie
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={css({
              bg: "transparent",
              border: "none",
              cursor: "pointer",
              p: "4px",
              color: "neutral.400",
              _hover: { color: "neutral.600" },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: collapsed ? "auto" : undefined,
            })}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon flipped={collapsed} />
          </button>
        </div>

        {/* Nav links */}
        <nav
          className={css({
            flex: 1,
            py: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            px: "8px",
          })}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={css({
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  px: "12px",
                  py: "10px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                  color: isActive ? "brand.700" : "neutral.600",
                  bg: isActive ? "brand.50" : "transparent",
                  _hover: { bg: isActive ? "brand.50" : "neutral.50" },
                  transition: "all 0.15s ease",
                  justifyContent: collapsed ? "center" : undefined,
                })}
                title={collapsed ? item.label : undefined}
              >
                <item.icon />
                {!collapsed && item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className={css({ flex: 1, minW: 0 })}>
        {/* Mobile header */}
        <div
          className={css({
            position: "sticky",
            top: 0,
            zIndex: 30,
            bg: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid",
            borderColor: "neutral.200",
            px: "16px",
            py: "12px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            md: { display: "none" },
          })}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className={css({
              bg: "transparent",
              border: "none",
              cursor: "pointer",
              p: "4px",
              color: "neutral.600",
              display: "flex",
              alignItems: "center",
            })}
          >
            <MenuIcon />
          </button>
          <Link
            href="/recipes"
            className={css({
              fontSize: "18px",
              fontWeight: "700",
              letterSpacing: "-0.02em",
              color: "neutral.900",
            })}
          >
            Mealie
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

function CollapseIcon({ flipped }: { flipped: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: flipped ? "rotate(180deg)" : undefined }}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

function ShelfIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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

function CartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}
