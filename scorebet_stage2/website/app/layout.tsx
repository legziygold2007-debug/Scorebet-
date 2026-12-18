import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SCOREBET | Your Game. Your Moment.",
  description: "SCOREBET sports experience — development prototype."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
