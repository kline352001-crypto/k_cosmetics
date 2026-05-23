'use client';

import * as React from 'react';

type ThemeProviderProps = {
  children: React.ReactNode;
  attribute?: string;
  defaultTheme?: string;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
};

/** Passthrough wrapper — dark mode via next-themes can be added when dependency is installed. */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return <>{children}</>;
}
