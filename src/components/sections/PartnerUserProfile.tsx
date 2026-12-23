"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FiHome, FiLock, FiMail, FiUser } from "react-icons/fi";

import FormField from "@/components/common/FormField";
import PartnerPageHeader from "@/components/common/PartnerPageHeader";
import PartnerPanel from "@/components/common/PartnerPanel";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/Toaster";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  changePassword,
  getPartnerIdentity,
  PROFILE_UPDATED_EVENT,
  updateProfile,
} from "@/lib/api/partnerAuth";
import { ApiError } from "@/lib/api/partnerClient";

const PASSWORD_FIELDS = [
  "currentPassword",
  "newPassword",
  "confirmPassword",
] as const;

type Errors = Partial<
  Record<"name" | (typeof PASSWORD_FIELDS)[number], string>
>;

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

export default function PartnerUserProfile() {
  const t = useTranslations("Partner");
  const { data, isLoading, hasError, reload } =
    useAsyncResource(getPartnerIdentity);
  const [busy, setBusy] = useState<"name" | "password" | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [draftName, setDraftName] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);

  const clearError = (field: keyof Errors) => () =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  async function save(
    type: "name" | "password",
    action: () => Promise<unknown>,
    success: string,
  ) {
    setBusy(type);

    try {
      await action();
      toast.success(success);
      return true;
    } catch (failure) {
      const isBadRequest =
        failure instanceof ApiError && failure.status === 400;

      toast.error(isBadRequest ? failure.message : t("userProfile.generic"));
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function handleName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();

    if (!name) {
      setErrors({ name: t("userProfile.nameRequired") });
      return;
    }

    const isSaved = await save(
      "name",
      () => updateProfile(name),
      t("userProfile.saved"),
    );

    if (isSaved) {
      setSavedName(name);
      setDraftName(null);
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
    }
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const current = String(values.get("currentPassword"));
    const next = String(values.get("newPassword"));
    const found: Errors = {};

    if (!current) found.currentPassword = t("userProfile.currentRequired");
    if (next.length < 8) found.newPassword = t("userProfile.tooShort");
    if (next !== values.get("confirmPassword")) {
      found.confirmPassword = t("userProfile.mismatch");
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const isSaved = await save(
      "password",
      () => changePassword(current, next),
      t("userProfile.passwordChanged"),
    );

    if (isSaved) form.reset();
  }

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label={t("dashboard.loading")}
        className="flex flex-col gap-6"
      >
        <Skeleton className="h-36 rounded-2xl" />
        <div className="grid gap-6 xl:grid-cols-2">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (hasError || !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-danger">{t("dashboard.loadFailed")}</p>
        <Button type="button" variant="soft" size="sm" onClick={reload}>
          {t("dashboard.retry")}
        </Button>
      </div>
    );
  }

  const name = savedName ?? data.name;
  const isDirty = draftName !== null && draftName.trim() !== name;
  const role = t.has(`shell.roles.${data.role}`)
    ? t(`shell.roles.${data.role}`)
    : data.role;

  return (
    <div className="flex w-full max-w-5xl flex-col gap-6">
      <PartnerPageHeader
        icon={FiUser}
        title={t("userProfile.title")}
        description={t("userProfile.description")}
      />

      <section className="flex flex-col items-center gap-4 rounded-2xl bg-navy p-6 text-center text-background sm:flex-row sm:text-left">
        <span
          aria-hidden
          className="flex size-20 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold"
        >
          {getInitials(name)}
        </span>
        <div className="flex min-w-0 flex-col items-center gap-2 sm:items-start">
          <h2 className="max-w-full break-words text-2xl font-bold">{name}</h2>
          <p className="flex max-w-full items-center gap-2 text-sm text-background/80">
            <FiMail size={16} aria-hidden className="shrink-0" />
            <span className="min-w-0 break-all">{data.email}</span>
          </p>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <span className="rounded-full bg-teal px-3 py-1 text-xs font-semibold">
              {role}
            </span>
            {data.restaurantName && (
              <span className="flex items-center gap-1.5 rounded-full bg-background/10 px-3 py-1 text-xs font-semibold">
                <FiHome size={12} aria-hidden />
                {data.restaurantName}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <PartnerPanel title={t("userProfile.details")}>
          <form
            onSubmit={handleName}
            noValidate
            className="flex flex-col gap-4"
          >
            <FormField
              name="name"
              label={t("userProfile.name")}
              icon={<FiUser size={16} />}
              defaultValue={name}
              error={errors.name}
              onChange={() => {
                clearError("name")();
                const input =
                  document.querySelector<HTMLInputElement>("#field-name");
                setDraftName(input?.value ?? "");
              }}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="accent"
                size="md"
                disabled={!isDirty || busy !== null}
              >
                {t("userProfile.save")}
              </Button>
            </div>
          </form>
        </PartnerPanel>

        <PartnerPanel title={t("userProfile.changePassword")}>
          <form
            onSubmit={handlePassword}
            noValidate
            className="flex flex-col gap-4"
          >
            {PASSWORD_FIELDS.map((field) => (
              <FormField
                key={field}
                name={field}
                type="password"
                autoComplete={
                  field === "currentPassword"
                    ? "current-password"
                    : "new-password"
                }
                label={t(`userProfile.${field}`)}
                icon={<FiLock size={16} />}
                error={errors[field]}
                onChange={clearError(field)}
              />
            ))}
            <p className="text-xs text-muted">{t("userProfile.tooShort")}</p>
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="accent"
                size="md"
                disabled={busy !== null}
              >
                {t("userProfile.changePassword")}
              </Button>
            </div>
          </form>
        </PartnerPanel>
      </div>
    </div>
  );
}