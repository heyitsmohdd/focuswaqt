'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Loader2, AlertCircle } from 'lucide-react';

interface BackgroundVideoProps {
    videoUrl: string;
    posterUrl: string;
}

export function BackgroundVideo({ videoUrl, posterUrl }: BackgroundVideoProps) {
    const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    const isLoaded = loadedUrl === videoUrl;
    const hasError = !isLoaded && failedUrl === videoUrl;
    const isPending = !isLoaded && !hasError;

    const handleLoadStart = () => {
        setLoadedUrl(null);
        setFailedUrl(null);
    };

    return (
        <>
            <link rel="preload" as="video" href={videoUrl} />

            <div className="fixed inset-0 z-[-1] bg-gradient-to-br from-slate-900 via-zinc-900 to-slate-800" />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterUrl} alt="" className="fixed inset-0 w-full h-full object-cover z-0" />

            {!hasError && (
                <video
                    key={videoUrl}
                    src={videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className={cn(
                        'fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-500',
                        isLoaded ? 'opacity-100' : 'opacity-0'
                    )}
                    onLoadStart={handleLoadStart}
                    onLoadedData={() => setLoadedUrl(videoUrl)}
                    onError={() => setFailedUrl(videoUrl)}
                />
            )}

            {isPending && (
                <div className="fixed inset-0 z-[3] flex items-center justify-center pointer-events-none">
                    <Loader2 className="w-6 h-6 text-white/40 animate-spin" />
                </div>
            )}

            {hasError && (
                <div className="fixed inset-0 z-[3] flex items-center justify-center bg-black/60 pointer-events-none">
                    <div className="flex items-center gap-2 text-white/40">
                        <AlertCircle className="w-5 h-5" />
                        <span className="text-sm">Video unavailable</span>
                    </div>
                </div>
            )}

            <div className="fixed inset-0 bg-black/30 z-[1]" />
        </>
    );
}
