import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { MutationFeedbackProvider } from "@/components/feedback/mutation-feedback";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CATALOGO — Catálogos digitales multi-tienda",
  description:
    "Plataforma SaaS multi-tienda para crear, organizar y compartir catálogos digitales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <MutationFeedbackProvider>{children}</MutationFeedbackProvider>
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var m=document.cookie.match(/(?:^|; )catalogo-theme=([^;]*)/);var t=m?decodeURIComponent(m[1]):null;var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.toggle("dark",window.matchMedia("(prefers-color-scheme: dark)").matches)}})()`}
        </Script>
      </body>
    </html>
  );
}
