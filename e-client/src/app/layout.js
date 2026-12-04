import { Toaster } from "sonner";
import QueryProvider from "@/components/providers/query-provider";
import "./globals.css";

export const metadata = {
  title: "Raha | راحة",
  description: "We bring raha to our customers",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <QueryProvider>
          <Toaster position="top-right" richColors />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
