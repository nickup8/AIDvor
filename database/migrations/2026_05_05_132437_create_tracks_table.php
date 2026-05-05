<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('tracks', function (Blueprint $table) {
        $table->id();
        $table->string('title');
        $table->string('artist');
        $table->string('audio_path'); // Путь к mp3 в storage
        $table->string('cover_path'); // Путь к картинке в storage
        $table->json('tags');         // Массив тегов (Phonq, Atmospheric и т.д.)
        $table->string('duration');   // Например, "3:45"
        $table->json('waveform');     // Данные для визуализации
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tracks');
    }
};
