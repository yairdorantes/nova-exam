<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = collect([
            'manage_users',
            'manage_roles',
            'manage_permissions',
        ])->mapWithKeys(fn (string $name) => [
            $name => Permission::firstOrCreate(['name' => $name]),
        ]);

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $manager = Role::firstOrCreate(['name' => 'manager']);
        $viewer = Role::firstOrCreate(['name' => 'viewer']);

        $admin->permissions()->sync($permissions->pluck('id')->all());
        $manager->permissions()->sync([
            $permissions['manage_users']->id,
        ]);
        $viewer->permissions()->sync([]);

        $user = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => 'password',
                'role' => 'admin',
            ],
        );

        $user->roles()->syncWithoutDetaching([$admin->id]);
    }
}
