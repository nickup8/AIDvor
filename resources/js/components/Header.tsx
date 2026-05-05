import React from 'react';
import { Link } from '@inertiajs/react';
import ThemeToggle from './ThemeToggle';
// Твой компонент переключения темы

/**
 * Компонент Header с поддержкой темной и светлой тем.
 * Использует стандартные классы Tailwind v4.
 */
export default function Header() {
    return (
        <header className="/* Настройки для Светлой темы */ /* Настройки для Темной темы */ sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-6 text-slate-900 backdrop-blur-md transition-colors duration-300 dark:border-white/5 dark:bg-dark/80 dark:text-white">
            {/* Левая часть: Логотип */}
            <Link
                href="/"
                className="text-xl font-extrabold tracking-tighter transition-opacity hover:opacity-80"
            >
                ИИШНЫЙ <span className="text-brand">ДВОР</span>
            </Link>

            {/* Правая часть: Утилиты */}
            <div className="flex items-center gap-4">
                {/* Компонент, который мы создали ранее для смены тем */}
                <ThemeToggle />
            </div>
        </header>
    );
}
