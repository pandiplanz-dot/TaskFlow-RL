<?php
// ============================================================
//  Run: php artisan migrate
//  This creates all 4 tables in taskflow_laravel database
// ============================================================

// database/migrations/2024_01_01_000001_create_users_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('email', 150)->unique();
            $table->string('password');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('users'); }
};

// ─────────────────────────────────────────────────────────────
// database/migrations/2024_01_01_000002_create_projects_table.php

return new class extends Migration {
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->string('color', 20)->default('#1A56DB');
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('projects'); }
};

// ─────────────────────────────────────────────────────────────
// database/migrations/2024_01_01_000003_create_tasks_table.php

return new class extends Migration {
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->enum('status', ['todo', 'in_progress', 'done'])->default('todo');
            $table->enum('priority', ['low', 'medium', 'high'])->default('medium');
            $table->date('due_date')->nullable();
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('tasks'); }
};

// ─────────────────────────────────────────────────────────────
// database/migrations/2024_01_01_000004_create_notifications_table.php

return new class extends Migration {
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 255);
            $table->text('message');
            $table->enum('type', ['task_created','task_completed','task_overdue','project_created']);
            $table->boolean('is_read')->default(false);
            $table->string('link', 255)->nullable();
            $table->timestamps();

            // Index for fast unread count queries
            $table->index(['user_id', 'is_read']);
        });
    }
    public function down(): void { Schema::dropIfExists('notifications'); }
};
