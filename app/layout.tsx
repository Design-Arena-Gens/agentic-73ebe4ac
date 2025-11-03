import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Noida Hub - Auto Calling Agents',
  description: 'Automated voice outreach for real estate leads',
  icons: [{ rel: 'icon', url: '/favicon.ico' }]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-white/10 sticky top-0 z-20 backdrop-blur bg-black/20">
          <div className="mx-auto container-max px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-lg bg-brand" />
              <div>
                <div className="text-white font-semibold text-lg">Noida Hub</div>
                <div className="text-white/60 text-xs">Automatic Calling Agents</div>
              </div>
            </div>
            <a className="btn btn-secondary" href="/">Dashboard</a>
          </div>
        </header>
        <main className="mx-auto container-max px-4 py-8">
          {children}
        </main>
        <footer className="mx-auto container-max px-4 py-8 text-white/50 text-sm">
          Built for Noida Hub ? {new Date().getFullYear()}
        </footer>
      </body>
    </html>
  );
}
