import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react'; // Используем выбранную библиотеку

export default function ThemeToggle() {
    const [isDark, setIsDark] = useState<boolean>(false);

    useEffect(() => {
        // Проверяем сохраненную тему или системные предпочтения
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia(
            '(prefers-color-scheme: dark)',
        ).matches;

        if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        } else {
            setIsDark(false);
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = !isDark;
        setIsDark(newTheme);

        if (newTheme) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    return (
        <button
            onClick={toggleTheme}
            className="group rounded-full border border-transparent p-2 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
            title={isDark ? 'Включить светлую тему' : 'Включить темную тему'}
        >
            {isDark ? (
                <Sun className="h-5 w-5 text-sky-400 transition-transform group-hover:rotate-45" />
            ) : (
                <Moon className="h-5 w-5 text-slate-600 transition-transform group-hover:-rotate-12" />
            )}
        </button>
    );
}
