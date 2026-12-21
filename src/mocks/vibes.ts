export type VibeItem = {
  id: string;
  href: string;
  image: string;
};

export const VIBES_CONFIG = {
  href: "/vibe",
  vibes: [
    {
      id: "live-music",
      href: "/vibe?category=live-music",
      image: "/image/vibe/live-music.jpg",
    },
    {
      id: "events",
      href: "/vibe?category=events",
      image: "/image/vibe/events.png",
    },
    {
      id: "nightlife",
      href: "/vibe?category=nightlife",
      image: "/image/vibe/nightlife.jpg",
    },
  ] satisfies VibeItem[],
};