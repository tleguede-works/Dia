import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DiaThemeProvider } from "@/theme/DiaThemeProvider";

export const metadata: Metadata = { title: "DIA" };

type RootLayoutProps = { children: ReactNode };

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <InitColorSchemeScript defaultMode="system" />
        <AppRouterCacheProvider>
          <DiaThemeProvider>{children}</DiaThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
