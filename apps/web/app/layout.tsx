import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from '@/components/wallet-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = {
  title: {
    default: 'PactFi — Save Together. Grow Together.',
    template: '%s · PactFi',
  },
  description:
    'Open-source decentralized cooperative savings circles on Stellar/Soroban. Modernize Ajo, Esusu, Adashe, Chama and Stokvel with transparent, programmable smart contracts. Testnet only.',
  keywords: [
    'Stellar',
    'Soroban',
    'Ajo',
    'Esusu',
    'Adashe',
    'Chama',
    'Stokvel',
    'ROSCA',
    'cooperative finance',
  ],
  openGraph: {
    title: 'PactFi — Save Together. Grow Together.',
    description: 'Transparent, contract-controlled rotating savings circles on Stellar testnet.',
    type: 'website',
    siteName: 'PactFi',
  },
  icons: { icon: '/brand/pactfi-mark.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <WalletProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </WalletProvider>
      </body>
    </html>
  );
}
