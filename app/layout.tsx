import type { Metadata } from "next";
import Script from "next/script";
import "@fontsource/cascadia-code/400.css";
import "./globals.css";
import "./site.css";

export const metadata: Metadata = {
  title: "Inkfolk — Open Source Avatar Generator & API",
  description:
    "Generate consistent avatars from a name or ID. Explore styles, use the HTTP API, install the JavaScript library or connect your MCP client.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://coolanalytics.dev/hb.js"
          data-site="fe35166cb85a6de409c1bd46"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
