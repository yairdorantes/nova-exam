import { useEffect, useMemo, useState } from 'react';
import { Check, LogOut, Plus, RefreshCw, Save, Shield, Trash2, Users } from 'lucide-react';
import { api, resetCsrfToken } from './lib/api';

const emptyLogin = { email: 'admin@example.com', password: 'password' };
const emptyRegister = { name: '', email: '', password: '', password_confirmation: '' };
const emptyUser = { id: null, name: '', email: '', password: '', role_ids: [] };
const emptyRole = { id: null, name: '', permission_ids: [] };
const emptyPermission = { id: null, name: '' };

function messageFrom(error) {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }

  return data?.message ?? 'Ocurrio un error al procesar la solicitud.';
}

export default function App() {
  const [authMode, setAuthMode] = useState('login');
  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [userForm, setUserForm] = useState(emptyUser);
  const [roleForm, setRoleForm] = useState(emptyRole);
  const [permissionForm, setPermissionForm] = useState(emptyPermission);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const permissionSet = useMemo(() => new Set(user?.permissions ?? []), [user]);
  const can = (permission) => user?.role === 'admin' || permissionSet.has(permission);

  async function loadMe() {
    try {
      const response = await api.get('/me');
      setUser(response.data.user);
    } catch {
      setUser(null);
    }
  }

  async function loadResources() {
    if (!user) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const requests = [];

      if (can('manage_users')) requests.push(api.get('/users').then((r) => setUsers(r.data.data)));
      if (can('manage_roles')) requests.push(api.get('/roles').then((r) => setRoles(r.data.data)));
      if (can('manage_permissions')) requests.push(api.get('/permissions').then((r) => setPermissions(r.data.data)));

      await Promise.all(requests);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMe();
  }, []);

  useEffect(() => {
    loadResources();
  }, [user]);

  async function submitAuth(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');

    try {
      const payload = authMode === 'login' ? loginForm : registerForm;
      const response = await api.post(authMode === 'login' ? '/login' : '/register', payload);
      resetCsrfToken();
      setUser(response.data.user);
      setNotice(response.data.message);
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await api.post('/logout');
    resetCsrfToken();
    setUser(null);
    setUsers([]);
    setRoles([]);
    setPermissions([]);
    setNotice('Sesion cerrada.');
  }

  async function saveUser(event) {
    event.preventDefault();
    setError('');
    const payload = {
      name: userForm.name,
      email: userForm.email,
      role_ids: userForm.role_ids,
    };

    if (userForm.password) payload.password = userForm.password;

    try {
      const response = userForm.id
        ? await api.put(`/users/${userForm.id}`, payload)
        : await api.post('/users', { ...payload, password: userForm.password });

      setNotice(response.data.message);
      setUserForm(emptyUser);
      await loadResources();
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  async function saveRole(event) {
    event.preventDefault();
    setError('');

    try {
      const payload = { name: roleForm.name, permission_ids: roleForm.permission_ids };
      const response = roleForm.id
        ? await api.put(`/roles/${roleForm.id}`, payload)
        : await api.post('/roles', payload);

      setNotice(response.data.message);
      setRoleForm(emptyRole);
      await loadResources();
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  async function savePermission(event) {
    event.preventDefault();
    setError('');

    try {
      const response = permissionForm.id
        ? await api.put(`/permissions/${permissionForm.id}`, permissionForm)
        : await api.post('/permissions', permissionForm);

      setNotice(response.data.message);
      setPermissionForm(emptyPermission);
      await loadResources();
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  async function removeResource(path) {
    if (!window.confirm('Confirmar eliminacion')) return;

    try {
      const response = await api.delete(path);
      setNotice(response.data.message);
      await loadResources();
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  function toggleId(current, id) {
    return current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
  }

  if (!user) {
    const form = authMode === 'login' ? loginForm : registerForm;
    const setForm = authMode === 'login' ? setLoginForm : setRegisterForm;

    return (
      <main className="min-h-screen bg-[#f7f7f4] px-4 py-10 text-slate-900">
        <section className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_420px]">
          <div className="flex flex-col justify-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded bg-cyan-700 text-white">
              <Shield size={24} />
            </div>
            <h1 className="text-4xl font-semibold tracking-normal text-slate-950">Nova Exam</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
              Sistema de login, sesiones, roles, permisos y CRUD de usuarios sobre Laravel, React y MySQL.
            </p>
          </div>

          <form onSubmit={submitAuth} className="rounded border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 grid grid-cols-2 rounded border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`focus-ring rounded px-3 py-2 text-sm font-medium ${authMode === 'login' ? 'bg-white text-cyan-800 shadow-sm' : 'text-slate-600'}`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`focus-ring rounded px-3 py-2 text-sm font-medium ${authMode === 'register' ? 'bg-white text-cyan-800 shadow-sm' : 'text-slate-600'}`}
              >
                Registro
              </button>
            </div>

            {authMode === 'register' && (
              <Field label="Nombre" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
            )}
            <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
            <Field label="Password" type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} />
            {authMode === 'register' && (
              <Field
                label="Confirmar password"
                type="password"
                value={form.password_confirmation}
                onChange={(value) => setForm({ ...form, password_confirmation: value })}
              />
            )}

            <button className="focus-ring mt-2 flex w-full items-center justify-center gap-2 rounded bg-cyan-700 px-4 py-2.5 font-medium text-white hover:bg-cyan-800">
              <Check size={18} />
              {loading ? 'Procesando...' : authMode === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
            <Feedback notice={notice} error={error} />
          </form>
        </section>
      </main>
    );
  }

  const tabs = [
    { id: 'users', label: 'Usuarios', icon: Users, enabled: can('manage_users') },
    { id: 'roles', label: 'Roles', icon: Shield, enabled: can('manage_roles') },
    { id: 'permissions', label: 'Permisos', icon: Check, enabled: can('manage_permissions') },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Panel de administracion</h1>
            <p className="text-sm text-slate-600">{user.name} · {user.email} · {user.role}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={loadResources} className="focus-ring inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <RefreshCw size={16} />
              Recargar
            </button>
            <button onClick={logout} className="focus-ring inline-flex items-center gap-2 rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">
              <LogOut size={16} />
              Salir
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon, enabled }) => (
            <button
              key={id}
              disabled={!enabled}
              onClick={() => setActiveTab(id)}
              className={`focus-ring inline-flex items-center gap-2 rounded border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 ${activeTab === id ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        <Feedback notice={notice} error={error} />

        {!tabs.some((tab) => tab.enabled) && (
          <div className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Tu usuario no tiene permisos administrativos asignados.
          </div>
        )}

        {activeTab === 'users' && can('manage_users') && (
          <UsersPanel
            users={users}
            roles={roles}
            form={userForm}
            setForm={setUserForm}
            onSave={saveUser}
            onDelete={(id) => removeResource(`/users/${id}`)}
          />
        )}
        {activeTab === 'roles' && can('manage_roles') && (
          <RolesPanel
            roles={roles}
            permissions={permissions}
            form={roleForm}
            setForm={setRoleForm}
            onSave={saveRole}
            onDelete={(id) => removeResource(`/roles/${id}`)}
            toggleId={toggleId}
          />
        )}
        {activeTab === 'permissions' && can('manage_permissions') && (
          <PermissionsPanel
            permissions={permissions}
            form={permissionForm}
            setForm={setPermissionForm}
            onSave={savePermission}
            onDelete={(id) => removeResource(`/permissions/${id}`)}
          />
        )}

        {loading && <p className="mt-4 text-sm text-slate-500">Cargando datos...</p>}
      </section>
    </main>
  );
}

function UsersPanel({ users, roles, form, setForm, onSave, onDelete }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={onSave} className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">{form.id ? 'Editar usuario' : 'Nuevo usuario'}</h2>
        <Field label="Nombre" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
        <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
        <Field label={form.id ? 'Password nuevo' : 'Password'} type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} />
        <CheckboxList
          label="Roles"
          items={roles}
          selected={form.role_ids}
          onChange={(id) => setForm({ ...form, role_ids: toggle(form.role_ids, id) })}
        />
        <FormActions onCancel={() => setForm(emptyUser)} isEditing={Boolean(form.id)} />
      </form>

      <DataTable
        columns={['Nombre', 'Email', 'Roles']}
        rows={users.map((item) => ({
          id: item.id,
          cells: [item.name, item.email, item.roles?.map((role) => role.name).join(', ') || item.role],
          onEdit: () => setForm({
            id: item.id,
            name: item.name,
            email: item.email,
            password: '',
            role_ids: item.roles?.map((role) => role.id) ?? [],
          }),
          onDelete: () => onDelete(item.id),
        }))}
      />
    </div>
  );
}

function RolesPanel({ roles, permissions, form, setForm, onSave, onDelete, toggleId }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={onSave} className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">{form.id ? 'Editar rol' : 'Nuevo rol'}</h2>
        <Field label="Nombre" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
        <CheckboxList
          label="Permisos"
          items={permissions}
          selected={form.permission_ids}
          onChange={(id) => setForm({ ...form, permission_ids: toggleId(form.permission_ids, id) })}
        />
        <FormActions onCancel={() => setForm(emptyRole)} isEditing={Boolean(form.id)} />
      </form>

      <DataTable
        columns={['Rol', 'Permisos']}
        rows={roles.map((item) => ({
          id: item.id,
          cells: [item.name, item.permissions?.map((permission) => permission.name).join(', ') || 'Sin permisos'],
          onEdit: () => setForm({
            id: item.id,
            name: item.name,
            permission_ids: item.permissions?.map((permission) => permission.id) ?? [],
          }),
          onDelete: () => onDelete(item.id),
        }))}
      />
    </div>
  );
}

function PermissionsPanel({ permissions, form, setForm, onSave, onDelete }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={onSave} className="rounded border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">{form.id ? 'Editar permiso' : 'Nuevo permiso'}</h2>
        <Field label="Nombre" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
        <FormActions onCancel={() => setForm(emptyPermission)} isEditing={Boolean(form.id)} />
      </form>

      <DataTable
        columns={['Permiso']}
        rows={permissions.map((item) => ({
          id: item.id,
          cells: [item.name],
          onEdit: () => setForm({ id: item.id, name: item.name }),
          onDelete: () => onDelete(item.id),
        }))}
      />
    </div>
  );
}

function Field({ label, type = 'text', value, onChange }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input
        className="focus-ring w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function CheckboxList({ label, items, selected, onChange }) {
  return (
    <fieldset className="mb-4">
      <legend className="mb-2 text-sm font-medium text-slate-700">{label}</legend>
      <div className="space-y-2">
        {items.map((item) => (
          <label key={item.id} className="flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(item.id)}
              onChange={() => onChange(item.id)}
              className="h-4 w-4 rounded border-slate-300 text-cyan-700"
            />
            {item.name}
          </label>
        ))}
        {items.length === 0 && <p className="text-sm text-slate-500">No hay opciones disponibles.</p>}
      </div>
    </fieldset>
  );
}

function FormActions({ onCancel, isEditing }) {
  return (
    <div className="flex gap-2">
      <button className="focus-ring inline-flex items-center gap-2 rounded bg-cyan-700 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-800">
        <Save size={16} />
        Guardar
      </button>
      {isEditing && (
        <button type="button" onClick={onCancel} className="focus-ring rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Cancelar
        </button>
      )}
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <div className="overflow-hidden rounded border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 text-left font-semibold text-slate-700">{column}</th>
              ))}
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.id}>
                {row.cells.map((cell, index) => (
                  <td key={`${row.id}-${index}`} className="px-4 py-3 text-slate-700">{cell}</td>
                ))}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={row.onEdit} className="focus-ring mr-2 rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    Editar
                  </button>
                  <button onClick={row.onDelete} className="focus-ring inline-flex items-center gap-1 rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50">
                    <Trash2 size={13} />
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                  No hay registros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Feedback({ notice, error }) {
  return (
    <>
      {notice && <p className="mb-4 rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {error && <p className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    </>
  );
}

function toggle(values, id) {
  return values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
}
