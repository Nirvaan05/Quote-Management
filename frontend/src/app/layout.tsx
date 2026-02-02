import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { GridBackground } from '@/components/ui/GridBackground';
import { Navbar } from '@/components/ui/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Quote Management System',
    description: 'Manage and display beautiful quotes with images',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={`${inter.className} bg-gray-950 text-white min-h-screen`}>
                <AuthProvider>
                    {/* Interactive Grid Background */}
                    <GridBackground />

                    {/* Aceternity Floating Navbar */}
                    <Navbar />

                    <main className="pt-24 relative z-10">
                        {children}
                    </main>
                </AuthProvider>
            </body>
        </html>
    );
}



