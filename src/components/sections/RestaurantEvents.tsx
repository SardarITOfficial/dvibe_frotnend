import { getTranslations } from "next-intl/server";

import ConfirmedEventList from "@/components/sections/ConfirmedEventList";
import { getRestaurantEvents } from "@/lib/api/events";

type RestaurantEventsProps = { restaurantId: string };

export default async function RestaurantEvents({
  restaurantId,
}: RestaurantEventsProps) {
  const [t, events] = await Promise.all([
    getTranslations("RestaurantProfile"),
    getRestaurantEvents(restaurantId),
  ]);

  if (events.length === 0) return null;

  return (
    <section
      aria-labelledby="restaurant-events-heading"
      className="py-12 font-hero"
    >
      <div className="container mx-auto flex flex-col gap-6 px-4">
        <h2
          id="restaurant-events-heading"
          className="text-3xl font-bold leading-[1.125] text-accent sm:text-4xl"
        >
          {t("eventsTitle")}
        </h2>
        <ConfirmedEventList
          events={events}
          emptyLabel=""
          labelledBy="restaurant-events-heading"
          showDate
        />
      </div>
    </section>
  );
}