// resources/js/Layouts/AppLayout.tsx
import React, { PropsWithChildren } from 'react';
// Исправлен регистр папки на "Components"

import { PlayerProvider } from '@/Context/PlayerContext'; // Подключаем провайдер плеера
import Header from '@/components/Header';
import GlobalPlayer from '@/components/GlobalPlayer';

/**
 * Основной шаблон приложения.
 * Обеспечивает общую структуру (Header + Content + Player)
 * и предоставляет доступ к контексту плеера всем дочерним элементам.
 */
export default function AppLayout({ children }: PropsWithChildren) {
    return (
        /*
           PlayerProvider должен быть самым верхним родителем,
           чтобы компоненты Header и GlobalPlayer могли вызывать usePlayer() без ошибок.
        */
        <PlayerProvider>
            <div className="font-inter-tight flex min-h-screen flex-col bg-dark text-white selection:bg-sky-400/30">
                {/* 1. Навигационная панель (Шапка) */}
                <Header />

                {/* 2. Динамический контент страницы (Welcome, Dashboard и т.д.) */}
                <main className="grow">{children}</main>

                {/* 3. Панель управления музыкой (Плеер) */}
                <GlobalPlayer />
            </div>
        </PlayerProvider>
    );
}
