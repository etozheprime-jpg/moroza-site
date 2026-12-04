import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MOROZA",
    short_name: "MOROZA",
    description: "Taxi cars to rent or buy in Vilnius",
    start_url: "/lt",
    display: "standalone",
    background_color: "#0b0c0f",
    theme_color: "#1d4ed8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
