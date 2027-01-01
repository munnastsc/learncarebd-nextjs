'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface SmartBackLinkProps {
    fallbackHref: string;
    className?: string;
    title?: string;
    children: React.ReactNode;
}

/**
 * Navigates back to the exact previous in-app screen (preserving query tabs/scroll)
 * when available, and falls back to `fallbackHref` on direct/external entry.
 */
export default function SmartBackLink({
    fallbackHref,
    className,
    title,
    children,
}: SmartBackLinkProps) {
    const router = useRouter();

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (typeof window === 'undefined') return;

        const ref = document.referrer;
        const sameOrigin = !ref || ref.startsWith(window.location.origin);
        if (sameOrigin && window.history.length > 1) {
            e.preventDefault();
            router.back();
        }
    };

    return (
        <Link href={fallbackHref} onClick={handleClick} className={className} title={title}>
            {children}
        </Link>
    );
}
