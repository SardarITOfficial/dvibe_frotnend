import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/Button";
import { NEGATIVE_STATUSES } from "@/constants/partnerBookings";
import type { PartnerBookingStatus } from "@/types";

type PartnerStatusActionsProps<S extends PartnerBookingStatus> = {
  statuses: readonly S[];
  disabled?: boolean;
  onSelect: (status: S) => void;
};

export default function PartnerStatusActions<S extends PartnerBookingStatus>({
  statuses,
  disabled = false,
  onSelect,
}: PartnerStatusActionsProps<S>) {
  const t = useTranslations("Partner");

  const getLabel = (status: PartnerBookingStatus) => t(`actions.${status}`);

  return (
    <>
      {statuses.map((status) => (
        <Button
          key={status}
          type="button"
          variant={NEGATIVE_STATUSES.includes(status) ? "danger" : "accent"}
          size="sm"
          disabled={disabled}
          onClick={() => onSelect(status)}
        >
          {getLabel(status)}
        </Button>
      ))}
    </>
  );
}