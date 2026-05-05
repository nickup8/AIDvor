<?php

namespace App\Http\Controllers;

use App\Models\Track;
use App\Models\Video;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class TrackController extends Controller
{
    /**
     * Отображение главной страницы со всеми материалами.
     */
    public function index()
    {
        // 1. Получаем все треки, сортируя по новизне
        $tracks = Track::latest()->get()->map(function ($track) {
            return [
                'id' => $track->id,
                'title' => $track->title,
                'artist' => $track->artist,
                // Преобразуем путь в storage в доступный URL
                'audio_url' => Storage::url($track->audio_path),
                'cover_url' => Storage::url($track->cover_path),
                'duration' => $track->duration,
                'tags' => $track->tags, // Предполагаем, что это JSON/Array
                'date' => $track->created_at->format('Y.m.d'),
            ];
        });

        // 2. Получаем все видео
        $videos = Video::latest()->get()->map(function ($video) {
            return [
                'id' => $video->id,
                'title' => $video->title,
                'video_url' => Storage::url($video->video_url),
                'thumbnail_url' => Storage::url($video->thumbnail_path),
                'prompt' => $video->prompt,
                'model' => $video->model,
                'duration' => $video->duration,
            ];
        });

        // 3. Отправляем данные в React-компонент "Welcome"
        return Inertia::render('welcome', [
            'tracks' => $tracks,
            'videos' => $videos,
        ]);
    }
}
