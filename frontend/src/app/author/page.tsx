'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { quotesAPI, imagesAPI } from '@/lib/api';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { BlurFade } from '@/components/ui/BlurFade';
import { MagicCard } from '@/components/ui/MagicCard';

interface Quote {
    id: number;
    content: string;
    author_name: string;
    status: string;
    tags: string | null;
    images: { id: number; mime_type: string; file_size: number }[];
}

export default function AuthorPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
    const [editForm, setEditForm] = useState({ content: '', author_name: '', tags: '' });
    const [uploadingQuoteId, setUploadingQuoteId] = useState<number | null>(null);
    const [uploadProgress, setUploadProgress] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            loadQuotes();
        }
    }, [user]);

    const loadQuotes = async () => {
        try {
            const response = await quotesAPI.getAll();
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

    const handleEdit = (quote: Quote) => {
        setEditingQuote(quote);
        setEditForm({
            content: quote.content,
            author_name: quote.author_name,
            tags: quote.tags || '',
        });
    };

    const handleSaveEdit = async () => {
        if (!editingQuote) return;

        try {
            await quotesAPI.update(editingQuote.id, editForm);
            showSuccess('Quote updated successfully');
            setEditingQuote(null);
            loadQuotes();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleUploadClick = (quoteId: number) => {
        setUploadingQuoteId(quoteId);
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0 || !uploadingQuoteId) return;

        const fileArray = Array.from(files);

        // Validate files
        for (const file of fileArray) {
            if (file.size > 1024 * 1024) {
                setError(`File "${file.name}" exceeds 1MB limit`);
                return;
            }
            if (!['image/jpeg', 'image/png'].includes(file.type)) {
                setError(`File "${file.name}" must be JPEG or PNG`);
                return;
            }
        }

        setUploadProgress(`Uploading ${fileArray.length} image(s)...`);

        try {
            await imagesAPI.upload(uploadingQuoteId, fileArray);
            showSuccess(`Successfully uploaded ${fileArray.length} image(s)`);
            loadQuotes();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setUploadProgress('');
            setUploadingQuoteId(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleDeleteImage = (imageId: number) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Delete Image',
            message: 'Are you sure you want to delete this image?',
            variant: 'danger',
            action: async () => {
                try {
                    await imagesAPI.delete(imageId);
                    showSuccess('Image deleted successfully');
                    loadQuotes();
                } catch (err: any) {
                    setError(err.message);
                }
                setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            },
        });
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-10 px-4">
            <BlurFade delay={0.1} blur="10px">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-white mb-8">
                        Author Dashboard
                    </h1>

                    {/* Hidden file input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                    />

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
                    {uploadProgress && (
                        <div className="bg-blue-500/20 border border-blue-500 text-blue-300 px-4 py-3 rounded-lg mb-6">
                            {uploadProgress}
                        </div>
                    )}

                    {/* Quotes Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {quotes.map((quote) => (
                            <MagicCard key={quote.id} className="h-full">
                                <div className="flex flex-col h-full">
                                    {/* Quote Content */}
                                    <div className="flex-grow">
                                        <div className="flex items-start justify-between mb-4">
                                            <span className={`px-2 py-1 text-xs rounded-full border ${quote.status === 'approved' ? 'bg-green-500/20 text-green-300 border-green-500' :
                                                quote.status === 'rejected' ? 'bg-red-500/20 text-red-300 border-red-500' :
                                                    'bg-yellow-500/20 text-yellow-300 border-yellow-500'
                                                }`}>
                                                {quote.status}
                                            </span>
                                            <button
                                                onClick={() => handleEdit(quote)}
                                                className="text-cyan-400 hover:text-cyan-300 text-sm"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                        <blockquote className="text-gray-200 mb-2 italic">
                                            "{quote.content}"
                                        </blockquote>
                                        <p className="text-cyan-400 text-sm">— {quote.author_name}</p>
                                    </div>

                                    {/* Images Section */}
                                    <div className="mt-4 pt-4 border-t border-gray-700">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-sm text-gray-400">
                                                Images ({quote.images?.length || 0})
                                            </span>
                                            <button
                                                onClick={() => handleUploadClick(quote.id)}
                                                className="text-sm text-cyan-400 hover:text-cyan-300"
                                            >
                                                + Upload Images
                                            </button>
                                        </div>

                                        {quote.images && quote.images.length > 0 && (
                                            <div className="grid grid-cols-4 gap-2">
                                                {quote.images.map((img) => (
                                                    <div key={img.id} className="relative group">
                                                        <img
                                                            src={imagesAPI.getImageUrl(img.id)}
                                                            alt="Quote image"
                                                            className="w-full h-16 object-cover rounded"
                                                        />
                                                        <button
                                                            onClick={() => handleDeleteImage(img.id)}
                                                            className="absolute inset-0 bg-red-600/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs rounded transition-opacity"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </MagicCard>
                        ))}
                    </div>

                    {quotes.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            No quotes available yet.
                        </div>
                    )}
                </div>
            </BlurFade>

            {/* Edit Modal */}
            {editingQuote && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
                    onClick={() => setEditingQuote(null)}
                >
                    <motion.div
                        className="bg-gray-800 rounded-xl p-6 max-w-lg w-full mx-4"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-xl font-bold text-white mb-4">Edit Quote</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Quote Content
                                </label>
                                <textarea
                                    value={editForm.content}
                                    onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Author Name
                                </label>
                                <input
                                    type="text"
                                    value={editForm.author_name}
                                    onChange={(e) => setEditForm({ ...editForm, author_name: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Tags (comma-separated)
                                </label>
                                <input
                                    type="text"
                                    value={editForm.tags}
                                    onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setEditingQuote(null)}
                                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <ShimmerButton onClick={handleSaveEdit}>
                                Save Changes
                            </ShimmerButton>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Confirmation Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title={confirmDialog.title}
                message={confirmDialog.message}
                variant={confirmDialog.variant}
                confirmText="Delete"
                onConfirm={confirmDialog.action}
                onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

