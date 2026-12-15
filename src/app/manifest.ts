import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Buharkent Pazarı",
    short_name: "Buharkent Pazarı",
    description: "Buharkent'in üreticilerinden doğrudan sofrana. Aracı yok, komisyon yok.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8f6",
    theme_color: "#ffffff",
    lang: "tr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
