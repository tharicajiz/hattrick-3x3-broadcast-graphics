import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'HATTRICK 3x3 | Tournament Dashboard', description: 'HATTRICK 3x3 tournament management and live broadcast graphics engine' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
