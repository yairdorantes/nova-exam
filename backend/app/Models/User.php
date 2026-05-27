<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory;
    use Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_has_roles', 'id_user', 'id_role')
            ->withTimestamps();
    }

    public function hasPermission(string $permission): bool
    {
        return $this->roles()
            ->where(function ($query) use ($permission): void {
                $query->where('roles.name', 'admin')
                    ->orWhereHas('permissions', fn ($permissionQuery) => $permissionQuery->where('permissions.name', $permission));
            })
            ->exists();
    }
}
