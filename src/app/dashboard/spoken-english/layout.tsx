import React from 'react';

export default function SpokenEnglishSectionLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="spoken-pro-theme min-h-screen bg-[#FAF9F6] text-slate-900">
            {children}
        </div>
    );
}
