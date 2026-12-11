import type { Metadata } from 'next';
import { Header } from './components/header';
import { Footer } from './components/footer';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Central Point Realty',
    template: '%s — Central Point Realty',
  },
  description:
    'Central Point Realty — buying, selling and property management with honest local advice.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body className="flex min-h-screen flex-col bg-white font-sans text-slate-800 antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
