import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import {
  Geist,
  Geist_Mono,
  Inter,
  Schibsted_Grotesk,
  Montserrat,
  Playfair_Display,
  Playwrite_FR_Trad,
  Cause,
  Roboto_Condensed,
  Supermercado_One,
} from "next/font/google";
import "./globals.css";
import Provider from "@/components/provider";
import Scroller from "@/components/scroller";
import NavBar from "@/components/navBar";
import SessProvide from "@/components/sessionProvide";
import Footer from "@/components/footer";

const schibsted_grotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const roboto_condensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  display: "swap",
});

const cause = Cause({
  variable: "--font-cause",
  subsets: ["latin"],
  display: "swap",
});

const playwrite_Fr_Trad = Playwrite_FR_Trad({
  variable: "--font-playwrite-fr-trad",
  weight: ["400"],
  display: "swap",
});

const playfair_display = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const supermercado_one = Supermercado_One({
  variable: "--font-supermercado-one",
  display: "swap",
  weight: ["400"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Discover Games",
  description: "Discover and look up new and trending games",
  metadataBase: new URL("https://keakstein.vercel.app"),
  icons: {
    icon: [
      { url: "/faviconsvg.svg", type: "image/svg+xml"},
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Discover new and trending Games",
    description: "Discover and look up games from pool of games",
    url: "https://keakstein.vercel.app",
    type: "website",
    siteName: "Keakstein",
    images: [
      {
        url: "/page-for-meta.png",
        width: 1600,
        height: 900,
        alt: "Find your favourite games and more",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Keakstein - GameGrid",
    description: "Discover and look up games from pool of games",
    images: [
      {
        url: "/page-for-meta.png",
        width: 1600,
        height: 900,
        alt: "Find your favourite games and more",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`scrollbar-thin scrollbar-gutter-stable ${geistSans.variable} ${playwrite_Fr_Trad.variable} ${supermercado_one.variable} ${roboto_condensed.variable} ${cause.variable} ${geistMono.variable} ${playfair_display.variable} ${montserrat.variable}  ${inter.variable} ${schibsted_grotesk.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <Provider attribute="class" defaultTheme="system" enableSystem>
          <SessProvide>
            <NavBar />
            <Scroller>{children}</Scroller>
            <Footer />
            <Toaster position="bottom-center" />
          </SessProvide>
        </Provider>
      </body>
    </html>
  );
}
