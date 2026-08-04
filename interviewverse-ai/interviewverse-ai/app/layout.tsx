import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "InterviewVerse AI — Master Every Interview. Anywhere. Anytime.",
    template: "%s | InterviewVerse AI",
  },
  description:
    "Practice job, college, MBA, visa, UPSC, and case interviews with an AI interviewer that adapts to every answer. Get instant scoring, personalized reports, and a coach that helps you improve.",
  keywords: [
    "AI interview practice", "mock interview", "interview preparation",
    "UPSC interview", "MBA interview", "visa interview practice",
    "resume analyzer", "AI career coach",
  ],
  openGraph: {
    title: "InterviewVerse AI — Master Every Interview. Anywhere. Anytime.",
    description: "Practice any interview with an AI interviewer that never asks a scripted question.",
    url: "/",
    siteName: "InterviewVerse AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InterviewVerse AI",
    description: "Master Every Interview. Anywhere. Anytime.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
        {children}
      </body>
    </html>
  );
}
