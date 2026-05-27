<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => User::with('roles')->latest()->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role_ids' => ['array'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
        ]);

        $roleIds = $data['role_ids'] ?? [Role::firstOrCreate(['name' => 'viewer'])->id];
        $primaryRole = Role::whereKey($roleIds[0])->value('name') ?? 'viewer';

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $primaryRole,
        ]);

        $user->roles()->sync($roleIds);

        return response()->json([
            'message' => 'Usuario creado correctamente.',
            'data' => $user->load('roles'),
        ], 201);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['data' => $user->load('roles')]);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role_ids' => ['array'],
            'role_ids.*' => ['integer', 'exists:roles,id'],
        ]);

        $updates = [
            'name' => $data['name'],
            'email' => $data['email'],
        ];

        if (! empty($data['password'])) {
            $updates['password'] = $data['password'];
        }

        if (array_key_exists('role_ids', $data)) {
            $primaryRole = Role::whereKey($data['role_ids'][0] ?? null)->value('name') ?? 'viewer';
            $updates['role'] = $primaryRole;
            $user->roles()->sync($data['role_ids']);
        }

        $user->update($updates);

        return response()->json([
            'message' => 'Usuario actualizado correctamente.',
            'data' => $user->load('roles'),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json(['message' => 'No puedes eliminar tu propio usuario.'], 422);
        }

        $user->roles()->detach();
        $user->delete();

        return response()->json(['message' => 'Usuario eliminado correctamente.']);
    }
}
