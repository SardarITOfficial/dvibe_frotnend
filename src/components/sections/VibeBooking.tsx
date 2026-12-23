import { useFormatter, useTranslations } from "next-intl";
import { FaWhatsapp } from "react-icons/fa";
import { convertCveToEur, parseCvePrice } from "@/utils/currency";
import { Button } from "@/components/ui/Button";
import type {
  VibeBooking as VibeBookingData,
  VibeEvent,
} from "@/mocks/vibeEvents";
import {
  VIBE_DATE_FORMAT,
  formatVibeSchedule,
  getTicketLabelKey,
  getVibeLocation,
  parseVibeDate,
} from "@/utils/vibe";
import { buildWhatsAppHref } from "@/utils/whatsapp";

type VibeBookingProps = {
  event: VibeEvent;
  booking: VibeBookingData;
};

export default function VibeBooking({
  event,
  booking: { whatsapp },
}: VibeBookingProps) {
  const t = useTranslations("Vibe.details.booking");
  const format = useFormatter();
  const { title, date, time, tickets } = event;
  const location = getVibeLocation(event);
  const schedule = formatVibeSchedule(event, (value) =>
    format.dateTime(parseVibeDate(value), VIBE_DATE_FORMAT),
  );

  const message = `${t("message", {
    title,
    date: format.dateTime(parseVibeDate(date), VIBE_DATE_FORMAT),
    time,
  })}\n${schedule}\n${location}`;
  const formatEur = (price: string, priceEur?: number) => {
    const formatPrice = (value: number) =>
      format.number(value, { style: "currency", currency: "EUR" });

    if (priceEur != null) return formatPrice(priceEur);

    const cve = parseCvePrice(price);

    return cve === null ? "—" : `≈ ${formatPrice(convertCveToEur(cve))}`;
  };

  const getTicketName = (name: string) => {
    const key = getTicketLabelKey(name);

    return key ? t(`ticketTypes.${key}`) : name;
  };
  return (
    <section
      aria-labelledby="vibe-booking-heading"
      className="flex flex-col gap-4 rounded-xl bg-background p-5 shadow-md"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="vibe-booking-heading"
          className="font-hero text-xl font-bold text-accent"
        >
          {t("title")}
        </h2>
        <p className="text-sm font-semibold text-charcoal">{schedule}</p>
        <p className="text-sm text-muted">{location}</p>
      </div>

      {tickets && tickets.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <h3 className="text-xs font-medium text-muted">
            {t("ticketsLabel")}
          </h3>
          {(["CVE", "EUR"] as const).map((currency) => (
            <div key={currency} className="flex flex-col gap-3">
              <h4 className="text-sm font-bold text-accent">
                {t(`currency.${currency}`)}
              </h4>
              <ul className="flex flex-col gap-3">
                {tickets.map(({ name, price, priceEur, description }) => (
                  <li
                    key={name}
                    className="flex items-start justify-between gap-4"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-charcoal">
                        {getTicketName(name)}
                      </span>
                      {description && (
                        <span className="text-xs text-muted">
                          {description}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-accent">
                      {currency === "CVE" ? price : formatEur(price, priceEur)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-xs text-muted">{t("eurNote")}</p>
        </div>
      )}

      <Button
        variant="accent"
        href={buildWhatsAppHref(whatsapp, message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <FaWhatsapp size={18} aria-hidden />
        {t("cta")}
      </Button>
    </section>
  );
}
