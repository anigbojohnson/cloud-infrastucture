
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudOps | Cloud Infrastructure Management",
  description:
    "Manage your cloud infrastructure, organisations and resources from one platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
