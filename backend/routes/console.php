<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('about:nova-exam', function (): void {
    $this->info('Nova Exam backend is ready.');
});
