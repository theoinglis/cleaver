"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { css } from "styled-system/css";
import type { HouseholdMember, InviteToken } from "@/lib/types";
import {
  createInviteAction,
  updatePermissionsAction,
} from "@/app/members/actions";

const MEALIE_URL = process.env.NEXT_PUBLIC_MEALIE_URL || "";

const sectionHeading = css({
  fontSize: "16px",
  fontWeight: "700",
  color: "neutral.900",
  mb: "16px",
  pb: "8px",
  borderBottom: "1px solid",
  borderColor: "neutral.100",
});

const badgeStyle = css({
  px: "6px",
  py: "2px",
  borderRadius: "4px",
  fontSize: "11px",
  fontWeight: "600",
});

export function MembersList({
  members,
  invitations,
  currentUserId,
  canManage,
}: {
  members: HouseholdMember[];
  invitations: InviteToken[];
  currentUserId: string;
  canManage: boolean;
}) {
  return (
    <div className={css({ display: "flex", flexDirection: "column", gap: "40px" })}>
      {/* Members */}
      <section>
        <h2 className={sectionHeading}>
          Household Members ({members.length})
        </h2>
        <div
          className={css({
            bg: "white",
            borderRadius: "12px",
            shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            overflow: "hidden",
          })}
        >
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isSelf={member.id === currentUserId}
              canManage={canManage}
            />
          ))}
        </div>
      </section>

      {/* Invitations */}
      {canManage && (
        <section>
          <h2 className={sectionHeading}>Invitations</h2>
          <InvitationsPanel invitations={invitations} />
        </section>
      )}
    </div>
  );
}

function MemberRow({
  member,
  isSelf,
  canManage,
}: {
  member: HouseholdMember;
  isSelf: boolean;
  canManage: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();

  const [canInvite, setCanInvite] = useState(member.canInvite);
  const [canOrganize, setCanOrganize] = useState(member.canOrganize);
  const [canManagePerm, setCanManagePerm] = useState(member.canManage);

  const initials = member.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  function handleSave() {
    setError("");
    startTransition(async () => {
      const result = await updatePermissionsAction(member.id, {
        canInvite,
        canManage: canManagePerm,
        canOrganize,
      });
      if (result.error) {
        setError(result.error);
      } else {
        setEditing(false);
        router.refresh();
      }
    });
  }

  function handleCancel() {
    setCanInvite(member.canInvite);
    setCanOrganize(member.canOrganize);
    setCanManagePerm(member.canManage);
    setEditing(false);
    setError("");
  }

  return (
    <div
      className={css({
        px: "16px",
        py: "14px",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "neutral.100",
        _last: { borderBottom: "none" },
      })}
    >
      <div
        className={css({
          display: "flex",
          alignItems: "center",
          gap: "12px",
        })}
      >
        {/* Avatar */}
        <div
          className={css({
            w: "40px",
            h: "40px",
            borderRadius: "10px",
            bg: "#b8927c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: "14px",
            fontWeight: "700",
            flexShrink: 0,
          })}
        >
          {initials}
        </div>

        {/* Info */}
        <div className={css({ flex: 1, minW: 0 })}>
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
            })}
          >
            <span
              className={css({
                fontSize: "15px",
                fontWeight: "600",
                color: "neutral.800",
              })}
            >
              {member.fullName}
            </span>
            {isSelf && (
              <span
                className={badgeStyle}
                style={{ backgroundColor: "#f0f0f0", color: "#666" }}
              >
                You
              </span>
            )}
            {member.admin && (
              <span
                className={badgeStyle}
                style={{ backgroundColor: "#fef3c7", color: "#92400e" }}
              >
                Admin
              </span>
            )}
          </div>
          <span
            className={css({
              fontSize: "13px",
              color: "neutral.500",
            })}
          >
            {member.email}
          </span>
        </div>

        {/* Permissions summary or edit button */}
        {canManage && !isSelf && !editing && (
          <button
            onClick={() => setEditing(true)}
            className={css({
              px: "12px",
              py: "6px",
              bg: "transparent",
              border: "1px solid",
              borderColor: "neutral.200",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: "500",
              color: "neutral.600",
              cursor: "pointer",
              _hover: { bg: "neutral.50", borderColor: "neutral.300" },
              transition: "all 0.15s",
            })}
          >
            Permissions
          </button>
        )}
      </div>

      {/* Permission pills (read-only summary) */}
      {!editing && (
        <div
          className={css({
            display: "flex",
            gap: "6px",
            mt: "8px",
            pl: "52px",
            flexWrap: "wrap",
          })}
        >
          <PermissionBadge label="Invite" active={member.canInvite} />
          <PermissionBadge label="Manage" active={member.canManage} />
          <PermissionBadge label="Organise" active={member.canOrganize} />
        </div>
      )}

      {/* Editing permissions */}
      {editing && (
        <div
          className={css({
            mt: "12px",
            pl: "52px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          })}
        >
          <div className={css({ display: "flex", flexDirection: "column", gap: "8px" })}>
            <PermissionToggle
              label="Can invite members"
              checked={canInvite}
              onChange={setCanInvite}
            />
            <PermissionToggle
              label="Can manage household"
              checked={canManagePerm}
              onChange={setCanManagePerm}
            />
            <PermissionToggle
              label="Can organise recipes"
              checked={canOrganize}
              onChange={setCanOrganize}
            />
          </div>

          {error && (
            <p className={css({ fontSize: "13px", color: "#dc2626" })}>
              {error}
            </p>
          )}

          <div className={css({ display: "flex", gap: "8px", mt: "4px" })}>
            <button
              onClick={handleSave}
              disabled={isPending}
              className={css({
                px: "14px",
                py: "7px",
                bg: "#b8927c",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                _hover: { bg: "#a07860" },
                _disabled: { opacity: 0.6, cursor: "not-allowed" },
                transition: "all 0.15s",
              })}
            >
              {isPending ? "Saving..." : "Save"}
            </button>
            <button
              onClick={handleCancel}
              disabled={isPending}
              className={css({
                px: "14px",
                py: "7px",
                bg: "transparent",
                color: "neutral.600",
                border: "1px solid",
                borderColor: "neutral.200",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "500",
                cursor: "pointer",
                _hover: { bg: "neutral.50" },
                transition: "all 0.15s",
              })}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PermissionBadge({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={css({
        px: "8px",
        py: "3px",
        borderRadius: "6px",
        fontSize: "12px",
        fontWeight: "500",
      })}
      style={{
        backgroundColor: active ? "#ecfdf5" : "#f5f5f5",
        color: active ? "#065f46" : "#a3a3a3",
      }}
    >
      {label}
    </span>
  );
}

function PermissionToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      className={css({
        display: "flex",
        alignItems: "center",
        gap: "10px",
        cursor: "pointer",
        fontSize: "14px",
        color: "neutral.700",
      })}
    >
      <div
        onClick={() => onChange(!checked)}
        className={css({
          w: "36px",
          h: "20px",
          borderRadius: "10px",
          position: "relative",
          cursor: "pointer",
          transition: "background 0.2s",
          flexShrink: 0,
        })}
        style={{
          backgroundColor: checked ? "#b8927c" : "#d4d4d4",
        }}
      >
        <div
          className={css({
            w: "16px",
            h: "16px",
            borderRadius: "50%",
            bg: "white",
            position: "absolute",
            top: "2px",
            transition: "left 0.2s",
            shadow: "0 1px 3px rgba(0,0,0,0.15)",
          })}
          style={{ left: checked ? "18px" : "2px" }}
        />
      </div>
      {label}
    </label>
  );
}

function InvitationsPanel({ invitations }: { invitations: InviteToken[] }) {
  const [isPending, startTransition] = useTransition();
  const [newToken, setNewToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  function handleCreate() {
    setError("");
    setNewToken(null);
    startTransition(async () => {
      const result = await createInviteAction(1);
      if (result.error) {
        setError(result.error);
      } else if (result.token) {
        setNewToken(result.token);
        router.refresh();
      }
    });
  }

  function handleCopy(token: string) {
    const signupUrl = `${window.location.origin}/register?token=${token}`;
    navigator.clipboard.writeText(signupUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div>
      {/* Existing tokens */}
      {invitations.length > 0 && (
        <div
          className={css({
            bg: "white",
            borderRadius: "12px",
            shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
            mb: "16px",
            overflow: "hidden",
          })}
        >
          {invitations.map((inv) => (
            <div
              key={inv.token}
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "12px",
                px: "16px",
                py: "12px",
                borderBottomWidth: "1px",
                borderBottomStyle: "solid",
                borderBottomColor: "neutral.100",
                _last: { borderBottom: "none" },
              })}
            >
              <div
                className={css({
                  w: "32px",
                  h: "32px",
                  borderRadius: "8px",
                  bg: "neutral.100",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                })}
              >
                <LinkIcon />
              </div>
              <div className={css({ flex: 1, minW: 0 })}>
                <code
                  className={css({
                    fontSize: "13px",
                    color: "neutral.600",
                    fontFamily: "monospace",
                  })}
                >
                  {inv.token.slice(0, 12)}...
                </code>
                <span
                  className={css({
                    ml: "8px",
                    fontSize: "12px",
                    color: "neutral.400",
                  })}
                >
                  {inv.usesLeft} use{inv.usesLeft !== 1 ? "s" : ""} left
                </span>
              </div>
              <button
                onClick={() => handleCopy(inv.token)}
                className={css({
                  px: "10px",
                  py: "5px",
                  bg: "transparent",
                  border: "1px solid",
                  borderColor: "neutral.200",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: "500",
                  color: "neutral.600",
                  cursor: "pointer",
                  _hover: { bg: "neutral.50" },
                  transition: "all 0.15s",
                })}
              >
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Newly created token */}
      {newToken && (
        <div
          className={css({
            bg: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "10px",
            p: "16px",
            mb: "16px",
          })}
        >
          <p
            className={css({
              fontSize: "14px",
              fontWeight: "600",
              color: "#166534",
              mb: "8px",
            })}
          >
            Invitation link created
          </p>
          <p
            className={css({
              fontSize: "13px",
              color: "#15803d",
              mb: "12px",
            })}
          >
            Share this link with the person you want to invite:
          </p>
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "8px",
            })}
          >
            <code
              className={css({
                flex: 1,
                fontSize: "12px",
                bg: "white",
                px: "10px",
                py: "8px",
                borderRadius: "6px",
                border: "1px solid #bbf7d0",
                color: "neutral.700",
                fontFamily: "monospace",
                wordBreak: "break-all",
              })}
            >
              {typeof window !== "undefined"
                ? `${window.location.origin}/register?token=${newToken}`
                : newToken}
            </code>
            <button
              onClick={() => handleCopy(newToken)}
              className={css({
                px: "12px",
                py: "8px",
                bg: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                flexShrink: 0,
                _hover: { bg: "#15803d" },
                transition: "all 0.15s",
              })}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {/* Create button */}
      <button
        onClick={handleCreate}
        disabled={isPending}
        className={css({
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          px: "16px",
          py: "10px",
          bg: "#b8927c",
          color: "white",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: "600",
          cursor: "pointer",
          _hover: { bg: "#a07860" },
          _disabled: { opacity: 0.6, cursor: "not-allowed" },
          transition: "all 0.15s",
        })}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        {isPending ? "Creating..." : "Create invitation"}
      </button>

      {error && (
        <p className={css({ fontSize: "13px", color: "#dc2626", mt: "8px" })}>
          {error}
        </p>
      )}
    </div>
  );
}

function LinkIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#a3a3a3"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}
