import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/Button";

type PartnerPagerProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function PartnerPager({
  page,
  totalPages,
  onChange,
}: PartnerPagerProps) {
  const t = useTranslations("Partner");

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3">
      <Button
        type="button"
        variant="soft"
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        {t("list.previous")}
      </Button>
      <span className="text-sm text-muted">
        {t("list.page", { page, totalPages })}
      </span>
      <Button
        type="button"
        variant="soft"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        {t("list.next")}
      </Button>
    </div>
  );
}