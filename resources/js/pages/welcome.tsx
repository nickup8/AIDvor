import React from 'react';

import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

const Welcome = ({ tracks, videos }: any) => {
    return (
        <>
            <Head title="Главная" />
            <div className="p-10">
                <h1 className="mb-6 text-4xl font-extrabold">
                    Музыка и Видео ИИ
                </h1>
                {/* Тут будет твой список треков и видео */}
                <p className="font-mono text-sm text-white/50">
                    Всего треков: {tracks?.length}
                </p>
            </div>
        </>
    );
};

// Привязываем Layout к странице
Welcome.layout = (page: React.ReactNode) => <AppLayout children={page} />;

export default Welcome;
