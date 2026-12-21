"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiImage, FiUpload } from "react-icons/fi";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { IMAGE_ACCEPT } from "@/constants/admin";
import { uploadAdminImage } from "@/lib/api/adminUploads";
import { ApiError } from "@/lib/api/partnerClient";
import { isImageReference } from "@/utils/admin";

type ImageFieldLabels = {
  label: string;
  upload: string;
  uploading: string;
  tooLarge: string;
  uploadFailed: string;
};

type AdminImageFieldProps = {
  name?: string;
  defaultValue?: string | null;
  error?: string;
  onChange: () => void;
  upload?: (file: File) => Promise<{ url: string }>;
  labels?: ImageFieldLabels;
};

export default function AdminImageField({
  name = "image",
  defaultValue,
  error,
  onChange,
  upload = uploadAdminImage,
  labels,
}: AdminImageFieldProps) {
  const t = useTranslations("Admin");
  const fileInput = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const text: ImageFieldLabels = labels ?? {
    label: t("fields.image"),
    upload: t("image.upload"),
    uploading: t("image.uploading"),
    tooLarge: t("image.tooLarge"),
    uploadFailed: t("image.uploadFailed"),
  };

  const message = error ?? uploadError;

  function updateValue(next: string) {
    setValue(next);
    setUploadError("");
    onChange();
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setIsUploading(true);
    setUploadError("");

    try {
      const { url } = await upload(file);
      updateValue(url);
    } catch (failure) {
      const isTooLarge = failure instanceof ApiError && failure.status === 413;

      setUploadError(isTooLarge ? text.tooLarge : text.uploadFailed);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={`field-${name}`}
        className="text-sm font-medium text-charcoal"
      >
        {text.label}
      </label>
      <Input
        id={`field-${name}`}
        name={name}
        variant="bare"
        icon={<FiImage size={16} strokeWidth={1.5} />}
        wrapperClassName={[
          "h-12 rounded-xl border bg-background px-4 transition-colors focus-within:border-accent",
          message ? "border-danger" : "border-border",
        ].join(" ")}
        value={value}
        aria-invalid={Boolean(message)}
        onChange={(event) => updateValue(event.target.value)}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="soft"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInput.current?.click()}
        >
          <FiUpload size={14} aria-hidden />
          {isUploading ? text.uploading : text.upload}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_ACCEPT}
          hidden
          aria-label={text.upload}
          onChange={handleFile}
        />
        {isImageReference(value) && (
          <Image
            src={value}
            alt=""
            width={96}
            height={54}
            unoptimized
            className="h-14 w-24 rounded-lg object-cover"
          />
        )}
      </div>

      {message && (
        <p role="alert" className="text-sm font-medium text-danger">
          {message}
        </p>
      )}
    </div>
  );
}
