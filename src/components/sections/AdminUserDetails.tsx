"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "@/components/ui/Toaster";
import {
  getAdminUser,
  updateAdminUserBlock,
  updateAdminUserRole,
} from "@/lib/api/adminUsers";
import { ApiError } from "@/lib/api/partnerClient";
import type { AdminAssignableRole, AdminUserDetail } from "@/types";

type Action =
  | { kind: "role"; role: AdminAssignableRole }
  | { kind: "block"; isBlocked: boolean };

export default function AdminUserDetails({
  id,
  onUpdated,
}: {
  id: string;
  onUpdated: () => void;
}) {
  const t = useTranslations("Admin");
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [hasError, setHasError] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let isActive = true;

    getAdminUser(id)
      .then((data) => isActive && setUser(data))
      .catch(() => isActive && setHasError(true));

    return () => {
      isActive = false;
    };
  }, [id]);

  if (hasError) return <p className="text-danger">{t("loadFailed")}</p>;
  if (!user) return <p className="text-muted">{t("loading")}</p>;

  async function handleConfirm() {
    if (!action) return;

    setIsBusy(true);

    try {
      const updated =
        action.kind === "role"
          ? await updateAdminUserRole(id, action.role)
          : await updateAdminUserBlock(id, action.isBlocked);

      setUser(updated);
      onUpdated();
      toast.success(t("users.updated"));
    } catch (failure) {
      const ownsRestaurant =
        failure instanceof ApiError && failure.status === 409;

      toast.error(
        t(ownsRestaurant ? "users.ownsRestaurant" : "errors.generic"),
      );
    } finally {
      setIsBusy(false);
      setAction(null);
    }
  }

  const details = [
    [t("fields.email"), user.email],
    [t("users.columns.role"), t(`users.roles.${user.role}`)],
    [
      t("fields.status"),
      t(user.isBlocked ? "users.blocked" : "users.active"),
    ],
    [t("users.restaurant"), user.restaurant?.name ?? "—"],
    [t("users.columns.orders"), user.orders],
    [t("users.columns.reservations"), user.reservations],
    [t("users.columns.taxiRequests"), user.taxiRequests],
  ];

  let confirmMessage = "";
  if (action?.kind === "role") {
    confirmMessage = t("users.confirm.role", {
      role: t(`users.roles.${action.role}`),
    });
  } else if (action) {
    confirmMessage = t(
      action.isBlocked ? "users.confirm.block" : "users.confirm.unblock",
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-card p-4">
            <dt className="text-xs uppercase tracking-wider text-subtle">
              {label}
            </dt>
            <dd className="mt-1 break-words text-sm font-medium text-ink">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {user.role !== "ADMIN" && (
        <div className="flex flex-wrap justify-end gap-2">
          {user.role !== "user" && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => setAction({ kind: "role", role: "user" })}
            >
              {t("users.makeCustomer")}
            </Button>
          )}
          {user.role !== "RESTAURANT_OWNER" && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() =>
                setAction({ kind: "role", role: "RESTAURANT_OWNER" })
              }
            >
              {t("users.makePartner")}
            </Button>
          )}
          <Button
            type="button"
            variant="brand"
            size="sm"
            onClick={() =>
              setAction({ kind: "block", isBlocked: !user.isBlocked })
            }
          >
            {t(user.isBlocked ? "users.unblock" : "users.block")}
          </Button>
        </div>
      )}

      <ConfirmModal
        isOpen={action !== null}
        title={t("users.confirm.title")}
        message={confirmMessage}
        confirmLabel={t("users.confirm.submit")}
        cancelLabel={t("cancel")}
        isBusy={isBusy}
        onConfirm={handleConfirm}
        onClose={() => setAction(null)}
      />
    </div>
  );
}