'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const WHATSAPP_ALLOWED_EXACT = new Set([
    '/',
    '/about',
    '/courses',
    '/books',
    '/blog',
    '/study-plan',
    '/level-test',
    '/login',
    '/privacy',
    '/terms',
    '/dashboard',
    '/dashboard/payment',
    '/dashboard/certificate',
    '/dashboard/guide',
]);

function shouldShowWhatsApp(pathname: string | null): boolean {
    if (!pathname) return false;
    if (WHATSAPP_ALLOWED_EXACT.has(pathname)) return true;
    return (
        pathname.startsWith('/courses/') ||
        pathname.startsWith('/books/') ||
        pathname.startsWith('/blog/')
    );
}

export default function WhatsAppFloating() {
    const pathname = usePathname();
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const startPosRef = useRef({ x: 0, y: 0 });
    const wasDraggedRef = useRef(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('learncare_wa_pos_v1');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
                    const maxX = Math.max(0, window.innerWidth - 72);
                    const minY = -Math.max(0, window.innerHeight - 96);
                    setPosition({
                        x: Math.min(Math.max(0, parsed.x), maxX),
                        y: Math.max(Math.min(0, parsed.y), minY),
                    });
                }
            }
        } catch {
            // ignore storage errors
        }
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return;
        setIsDragging(true);
        wasDraggedRef.current = false;
        startPosRef.current = { x: e.clientX, y: e.clientY };
        dragStartRef.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y,
        };
        e.preventDefault();
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        setIsDragging(true);
        wasDraggedRef.current = false;
        startPosRef.current = { x: touch.clientX, y: touch.clientY };
        dragStartRef.current = {
            x: touch.clientX - position.x,
            y: touch.clientY - position.y,
        };
    };

    useEffect(() => {
        if (!isDragging) return;

        const clampPosition = (rawX: number, rawY: number) => {
            const maxX = Math.max(0, window.innerWidth - 72);
            const minY = -Math.max(0, window.innerHeight - 96);
            return {
                x: Math.min(Math.max(0, rawX), maxX),
                y: Math.max(Math.min(0, rawY), minY),
            };
        };

        const handleMouseMove = (e: MouseEvent) => {
            const dist = Math.hypot(e.clientX - startPosRef.current.x, e.clientY - startPosRef.current.y);
            if (dist > 5) {
                wasDraggedRef.current = true;
            }
            setPosition(clampPosition(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y));
        };

        const handleTouchMove = (e: TouchEvent) => {
            const touch = e.touches[0];
            if (!touch) return;
            const dist = Math.hypot(touch.clientX - startPosRef.current.x, touch.clientY - startPosRef.current.y);
            if (dist > 5) {
                wasDraggedRef.current = true;
            }
            if (e.cancelable) e.preventDefault();
            setPosition(clampPosition(touch.clientX - dragStartRef.current.x, touch.clientY - dragStartRef.current.y));
        };

        const handleEnd = () => {
            setIsDragging(false);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleEnd);
        window.addEventListener('touchmove', handleTouchMove, { passive: false });
        window.addEventListener('touchend', handleEnd);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleEnd);
        };
    }, [isDragging]);

    useEffect(() => {
        if (!isDragging) {
            try {
                localStorage.setItem('learncare_wa_pos_v1', JSON.stringify(position));
            } catch {
                // ignore
            }
        }
    }, [isDragging, position]);

    const handleClick = (e: React.MouseEvent) => {
        if (wasDraggedRef.current) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    if (!shouldShowWhatsApp(pathname)) return null;

    return (
        <a
            href="https://wa.me/8801714740430"
            target="_blank"
            rel="noopener noreferrer"
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            onClick={handleClick}
            title="টেনে যেকোনো জায়গায় সরান • Chat with us on WhatsApp"
            style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
            className={`fixed bottom-3 left-3 sm:bottom-5 sm:left-5 z-50 flex items-center justify-center rounded-full bg-[#25D366] p-2.5 sm:p-3 text-white shadow-[0_4px_14px_0_rgba(37,211,102,0.45)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.35)] hover:bg-[#20ba59] transition-shadow duration-200 group border-2 border-white/40 select-none touch-none ${
                isDragging ? 'cursor-grabbing scale-110' : 'cursor-grab hover:scale-105'
            }`}
        >
            <div className="relative flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-5 h-5 sm:w-6 sm:h-6 fill-white pointer-events-none">
                    <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                </svg>
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-100"></span>
                </span>
            </div>
        </a>
    );
}
