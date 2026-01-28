import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adil_Err",
  description: "I'm a passionate programmer and lifelong learner. I enjoy creating projects, solving problems, and exploring new technologies. On this site, you'll find my portfolio, coding projects, and ideas I'm working on.",
  keywords: ["Adil_Err", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "Web Development", "React"],
  authors: [{ name: "Adil_Err" }],
  icons: {
    icon: "/favicon.jpg",
  },
  openGraph: {
    title: "Adil Errabhy",
    description: "Portfolio website showcasing web development projects and skills",
    url: "https://github.com/AYANOKOJI133",
    siteName: "Adil_Err",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Adil Errabhy",
    description: "Portfolio website showcasing web development projects and skills",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
