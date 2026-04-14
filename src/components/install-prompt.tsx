"use client";

import { useState, useEffect, useCallback } from "react";
import { css } from "styled-system/css";

/**
 * Shared install prompt state — captures the beforeinstallprompt event
 * so both the mobile banner and settings page can trigger the install flow.
 */
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Hook that provides install prompt state and actions.
 */
export function useInstallPrompt() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone
    ) {
      setIsInstalled(true);
      return;
    }

    function handlePrompt(e: Event) {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      setCanInstall(true);
      notifyListeners();
    }

    function handleInstalled() {
      deferredPrompt = null;
      setCanInstall(false);
      setIsInstalled(true);
      notifyListeners();
    }

    // If we already captured the event before this hook mounted
    if (deferredPrompt) {
      setCanInstall(true);
    }

    const update = () => {
      setCanInstall(!!deferredPrompt);
    };
    listeners.add(update);

    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      listeners.delete(update);
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      deferredPrompt = null;
      setCanInstall(false);
      setIsInstalled(true);
      notifyListeners();
      return true;
    }
    return false;
  }, []);

  return { canInstall, isInstalled, install };
}

const DISMISS_KEY = "cleaver-install-dismissed";

/**
 * Mobile banner that suggests installing the app.
 * Dismissable and remembers the dismissal in localStorage.
 */
export function InstallBanner() {
  const { canInstall, isInstalled, install } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(true); // Start hidden
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Don't show if already installed or previously dismissed
    if (isInstalled) return;
    const wasDismissed = localStorage.getItem(DISMISS_KEY);
    if (!wasDismissed) {
      setDismissed(false);
    }
  }, [isInstalled]);

  // Animate in after a short delay
  useEffect(() => {
    if (!dismissed && canInstall) {
      const timer = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [dismissed, canInstall]);

  if (dismissed || !canInstall || isInstalled) return null;

  function handleDismiss() {
    setVisible(false);
    setTimeout(() => {
      setDismissed(true);
      localStorage.setItem(DISMISS_KEY, "1");
    }, 300);
  }

  async function handleInstall() {
    await install();
  }

  return (
    <div
      className={css({
        position: "fixed",
        bottom: "72px",
        left: "8px",
        right: "8px",
        zIndex: 60,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        sm: { display: "none" },
      })}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div
        className={css({
          bg: "white",
          borderRadius: "16px",
          shadow: "0 8px 32px rgba(139,90,60,0.18), 0 2px 8px rgba(0,0,0,0.06)",
          border: "1px solid",
          borderColor: "neutral.100",
          px: "16px",
          py: "14px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          mb: "env(safe-area-inset-bottom)",
        })}
      >
        {/* App icon */}
        <div
          className={css({
            w: "40px",
            h: "40px",
            borderRadius: "10px",
            bg: "linear-gradient(135deg, #c4a08a 0%, #b8927c 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          })}
        >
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
        </div>

        {/* Text */}
        <div className={css({ flex: 1, minW: 0 })}>
          <p
            className={css({
              fontSize: "14px",
              fontWeight: "700",
              color: "neutral.900",
              lineHeight: "1.3",
            })}
          >
            Install Cleaver
          </p>
          <p
            className={css({
              fontSize: "12px",
              color: "neutral.400",
              lineHeight: "1.3",
              mt: "1px",
            })}
          >
            Add to your home screen for quick access
          </p>
        </div>

        {/* Install button */}
        <button
          onClick={handleInstall}
          className={css({
            px: "14px",
            py: "7px",
            bg: "linear-gradient(135deg, #c4a08a 0%, #b8927c 100%)",
            color: "white",
            fontSize: "13px",
            fontWeight: "700",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            flexShrink: 0,
            _hover: { opacity: 0.9 },
            transition: "opacity 0.15s",
          })}
        >
          Install
        </button>

        {/* Dismiss */}
        <button
          onClick={handleDismiss}
          className={css({
            w: "24px",
            h: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bg: "transparent",
            border: "none",
            cursor: "pointer",
            color: "neutral.300",
            flexShrink: 0,
            _hover: { color: "neutral.500" },
            transition: "color 0.15s",
          })}
          aria-label="Dismiss"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/**
 * Install button for use in settings. Shows current install state.
 */
export function InstallAppButton() {
  const { canInstall, isInstalled, install } = useInstallPrompt();

  function handleReset() {
    localStorage.removeItem(DISMISS_KEY);
    // Reload to re-show the banner if the prompt event fires again
    window.location.reload();
  }

  if (isInstalled) {
    return (
      <div className={css({ display: "flex", alignItems: "center", gap: "8px" })}>
        <div
          className={css({
            w: "8px",
            h: "8px",
            borderRadius: "50%",
            bg: "#16a34a",
            flexShrink: 0,
          })}
        />
        <span className={css({ fontSize: "13px", color: "#16a34a", fontWeight: "600" })}>
          Installed
        </span>
      </div>
    );
  }

  if (canInstall) {
    return (
      <button
        onClick={install}
        className={css({
          px: "14px",
          py: "6px",
          bg: "linear-gradient(135deg, #c4a08a 0%, #b8927c 100%)",
          color: "white",
          fontSize: "13px",
          fontWeight: "600",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          _hover: { opacity: 0.9 },
          transition: "opacity 0.15s",
        })}
      >
        Install now
      </button>
    );
  }

  // Not installable (desktop browser, or prompt was dismissed)
  // Show a reset option to re-show the banner
  const wasDismissed = typeof window !== "undefined" && localStorage.getItem(DISMISS_KEY);

  if (wasDismissed) {
    return (
      <button
        onClick={handleReset}
        className={css({
          px: "14px",
          py: "6px",
          bg: "transparent",
          color: "brand.600",
          fontSize: "13px",
          fontWeight: "600",
          borderRadius: "8px",
          border: "1px solid",
          borderColor: "brand.300",
          cursor: "pointer",
          _hover: { bg: "brand.50" },
          transition: "all 0.15s",
        })}
      >
        Show install prompt
      </button>
    );
  }

  return (
    <span className={css({ fontSize: "13px", color: "neutral.400" })}>
      Open in a mobile browser to install
    </span>
  );
}
