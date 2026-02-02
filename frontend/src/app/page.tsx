'use client';

import React, { useEffect, useState } from 'react';
import { BlurFade } from '@/components/ui/BlurFade';
import { CardBody, CardContainer, CardItem } from '@/components/ui/3d-card';
import { quotesAPI, imagesAPI } from '@/lib/api';

interface Quote {
    id: number;
    content: string;
    author_name: string;
    tags: string | null;
    images: { id: number }[];
}

export default function HomePage() {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadQuotes();
    }, []);

    const loadQuotes = async () => {
        try {
            const response = await quotesAPI.getApproved();
            setQuotes(response.data || []);
        } catch (err) {
            setError('Failed to load quotes');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="py-20 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <BlurFade delay={0.1} blur="10px">
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 text-white">
                            Quote Management System
                        </h1>
                    </BlurFade>
                    <BlurFade delay={0.3} blur="8px">
                        <p className="text-xl text-gray-400 mb-8">
                            Scrape, manage, and publish quotes with role-based access.
                        </p>
                    </BlurFade>
                </div>
            </section>


            {/* Quotes Grid */}
            <section className="px-4 pb-20">
                <div className="max-w-7xl mx-auto">
                    {error && (
                        <div className="text-center text-red-400 mb-8">{error}</div>
                    )}

                    {quotes.length === 0 && !error && (
                        <div className="text-center text-gray-400">
                            <p className="text-xl">No approved quotes yet.</p>
                            <p className="mt-2">Check back soon!</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {quotes.map((quote, index) => (
                            <BlurFade key={quote.id} delay={0.2 + index * 0.05} blur="5px">
                                <CardContainer className="py-0">
                                    <CardBody className="bg-gray-900/80 relative group/card border-gray-700 dark:hover:shadow-2xl dark:hover:shadow-cyan-500/[0.1] border w-full h-auto rounded-xl p-6">
                                        {/* Quote Icon */}
                                        <CardItem
                                            translateZ="50"
                                            className="text-4xl text-cyan-400 mb-2"
                                        >
                                            "
                                        </CardItem>

                                        {/* Quote Content */}
                                        <CardItem
                                            as="blockquote"
                                            translateZ="60"
                                            className="text-lg text-gray-200 mb-4 italic leading-relaxed"
                                        >
                                            {quote.content}
                                        </CardItem>

                                        {/* Quote Image if available */}
                                        {quote.images && quote.images.length > 0 && (
                                            <CardItem translateZ="100" className="w-full mt-4">
                                                <img
                                                    src={imagesAPI.getRandomImageUrl(quote.id)}
                                                    alt="Quote illustration"
                                                    className="h-48 w-full object-cover rounded-lg group-hover/card:shadow-xl"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).style.display = 'none';
                                                    }}
                                                />
                                            </CardItem>
                                        )}

                                        {/* Author Info */}
                                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-700">
                                            <CardItem
                                                translateZ={20}
                                                className="flex flex-col"
                                            >
                                                <span className="text-sm text-cyan-400 font-semibold">
                                                    {quote.author_name}
                                                </span>
                                                {quote.tags && (
                                                    <span className="text-xs text-gray-500 mt-1">
                                                        {quote.tags.split(',').slice(0, 2).join(', ')}
                                                    </span>
                                                )}
                                            </CardItem>
                                        </div>
                                    </CardBody>
                                </CardContainer>
                            </BlurFade>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 border-t border-gray-800">
                <div className="max-w-4xl mx-auto text-center text-gray-500 text-sm">
                    <p>© Quote Management System</p>
                    <p className="mt-1">Developed by Nirvaan Lagishetty</p>
                </div>
            </footer>
        </div>
    );
}

