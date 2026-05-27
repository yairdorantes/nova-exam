<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_has_roles', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('id_user')->constrained('users')->cascadeOnDelete();
            $table->foreignId('id_role')->constrained('roles')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['id_user', 'id_role']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_has_roles');
    }
};
