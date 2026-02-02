'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { quotesAPI, scraperAPI, imagesAPI } from '@/lib/api';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BlurFade } from '@/components/ui/BlurFade';

interface Quote {
    id: number;
    content: string;
    author_name: string;
    status: string;
    tags: string | null;
    images: { id: number }[];
}

export default function AdminPage() {
    const router = useRouter();
    const { user, loading: authLoading, isAdmin } = useAuth();
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [scraperStatus, setScraperStatus] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Confirmation dialog state
    const [confirmDialog, setConfirmDialog] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        variant: 'default' | 'danger' | 'success';
        action: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        variant: 'default',
        action: () => { },
    });

    // Image gallery modal
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            loadQuotes();
        }
    }, [user, statusFilter]);

    const loadQuotes = async () => {
        try {
            const response = await quotesAPI.getAll(statusFilter || undefined);
            setQuotes(response.data || []);
        } catch (err: any) {
            setError(err.message || 'Failed to load quotes');
        } finally {
            setLoading(false);
        }
    };

    const showSuccess = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(null), 3000);
    };

    const handleApprove = (quote: Quote) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Approve Quote',
            message: `Are you sure you want to approve this quote by ${quote.author_name}?`,
            variant: 'success',
            action: async () => {
                try {
                    await quotesAPI.approve(quote.id);
                    showSuccess('Quote approved successfully');
                    loadQuotes();
                } catch (err: any) {
                    setError(err.message);
                }
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            },
        });
    };

    const handleReject = (quote: Quote) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Reject Quote',
            message: `Are you sure you want to reject this quote by ${quote.author_name}?`,
            variant: 'danger',
            action: async () => {
                try {
                    await quotesAPI.reject(quote.id);
                    showSuccess('Quote rejected successfully');
                    loadQuotes();
                } catch (err: any) {
                    setError(err.message);
                }
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            },
        });
    };

    const handleDelete = (quote: Quote) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Delete Quote',
            message: `Are you sure you want to delete this quote? This action cannot be undone.`,
            variant: 'danger',
            action: async () => {
                try {
                    await quotesAPI.delete(quote.id);
                    showSuccess('Quote deleted successfully');
                    loadQuotes();
                } catch (err: any) {
                    setError(err.message);
                }
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            },
        });
    };

    const handleRunScraper = async () => {
        try {
            await scraperAPI.run();
            showSuccess('Scraper started. Refreshing status...');
            pollScraperStatus();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const pollScraperStatus = () => {
        const interval = setInterval(async () => {
            const status = await scraperAPI.getStatus();
            setScraperStatus(status);
            if (!status.running) {
                clearInterval(interval);
                loadQuotes();
            }
        }, 2000);
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500',
            approved: 'bg-green-500/20 text-green-300 border-green-500',
            rejected: 'bg-red-500/20 text-red-300 border-red-500',
        };
        return styles[status as keyof typeof styles] || 'bg-gray-500/20 text-gray-300';
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-400 mb-4">Access Denied</h1>
                    <p className="text-gray-400">You need admin privileges to access this page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-10 px-4">
            <BlurFade delay={0.1} blur="10px">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                        <h1 className="text-3xl font-bold text-white mb-4 md:mb-0">
                            Admin Dashboard
                        </h1>
                        <div className="flex items-center gap-4">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            >
                                <option value="">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                            <ShimmerButton onClick={handleRunScraper} disabled={scraperStatus?.running}>
                                {scraperStatus?.running ? scraperStatus.message : 'Run Scraper'}
                            </ShimmerButton>
                        </div>
                    </div>

                    {/* Messages */}
                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg mb-6">
                            {error}
                            <button onClick={() => setError(null)} className="ml-4 text-red-400 hover:text-red-300">
                                ✕
                            </button>
                        </div>
                    )}
                    {successMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-green-500/20 border border-green-500 text-green-300 px-4 py-3 rounded-lg mb-6"
                        >
                            {successMessage}
                        </motion.div>
                    )}

                    {/* Quotes Table */}
                    <div className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-800">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Quote</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Author</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Status</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Images</th>
                                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-300">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {quotes.map((quote) => (
                                        <tr key={quote.id} className="hover:bg-gray-700/50 transition-colors">
                                            <td className="px-6 py-4 text-sm text-gray-200 max-w-md">
                                                <p className="line-clamp-2">{quote.content}</p>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-300">{quote.author_name}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs rounded-full border ${getStatusBadge(quote.status)}`}>
                                                    {quote.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => setSelectedQuote(quote)}
                                                    className="text-cyan-400 hover:text-cyan-300 text-sm"
                                                >
                                                    View ({quote.images?.length || 0})
                                                </button>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {quote.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleApprove(quote)}
                                                                className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                                            >
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleReject(quote)}
                                                                className="px-3 py-1 text-xs bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
                                                            >
                                                                Reject
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(quote)}
                                                        className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {quotes.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                No quotes found. Try running the scraper to fetch quotes.
                            </div>
                        )}
                    </div>
                </div>
            </BlurFade>

            {/* Confirmation Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title={confirmDialog.title}
                message={confirmDialog.message}
                variant={confirmDialog.variant}
                confirmText={confirmDialog.title.includes('Delete') ? 'Delete' : confirmDialog.title.includes('Approve') ? 'Approve' : 'Reject'}
                onConfirm={confirmDialog.action}
                onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
            />

            {/* Image Gallery Modal */}
            {selectedQuote && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
                    onClick={() => setSelectedQuote(null)}
                >
                    <motion.div
                        className="bg-gray-800 rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-bold text-white mb-4">
                            Images for: "{selectedQuote.content.substring(0, 50)}..."
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {selectedQuote.images?.map((img) => (
                                <img
                                    key={img.id}
                                    src={imagesAPI.getImageUrl(img.id)}
                                    alt="Quote image"
                                    className="w-full h-32 object-cover rounded-lg"
                                />
                            ))}
                        </div>
                        {(!selectedQuote.images || selectedQuote.images.length === 0) && (
                            <p className="text-gray-400 text-center py-8">No images for this quote</p>
                        )}
                        <button
                            onClick={() => setSelectedQuote(null)}
                            className="mt-4 px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                        >
                            Close
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

