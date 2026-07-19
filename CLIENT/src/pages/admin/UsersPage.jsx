import { useState } from "react";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useToggleActive, useChangeRole, useRoles } from "../../hooks/useUsers";
import PageHeader from "../../components/shared/PageHeader";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import EmptyState from "../../components/shared/EmptyState";
import EditModal from "../../components/shared/EditModal";
import Pagination from "../../components/shared/Pagination";
import { Plus, Trash2, UserCog, ToggleLeft, ToggleRight, X, Check, AlertTriangle, Pencil, Search } from "lucide-react";
import { ROLE_COLORS } from "../../lib/constants";
import { toast } from "sonner";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, isLoading } = useUsers({ page, limit: 20, search });
  const { data: rolesData } = useRoles();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const toggleActive = useToggleActive();
  const changeRole = useChangeRole();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", role_id: "" });
  const [changingRole, setChangingRole] = useState(null);
  const [confirmRole, setConfirmRole] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ first_name: "", last_name: "", email: "" });

  const users = data?.data || [];
  const pagination = data?.pagination;
  const roles = rolesData?.data || rolesData || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createUser.mutateAsync(form);
      toast.success("User created successfully");
      setForm({ first_name: "", last_name: "", email: "", password: "", role_id: "" });
      setShowForm(false);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to create user");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditForm({ first_name: user.first_name, last_name: user.last_name, email: user.email });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUser.mutateAsync({ id: editingUser.id, data: editForm });
      toast.success("User updated successfully");
      setEditingUser(null);
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to update user");
    }
  };

  const handleRoleChange = async (userId, newRoleId) => {
    const user = users.find((u) => u.id === userId);
    const newRole = roles.find((r) => r.id === newRoleId);
    if (!newRole) return;

    // Show confirmation for Teacher role (creates teacher record)
    if (newRole.name === "Teacher" && user?.role_name !== "Teacher") {
      setConfirmRole({ userId, roleId: newRoleId, roleName: newRole.name, userName: `${user.first_name} ${user.last_name}` });
      return;
    }

    await changeRole.mutateAsync({ id: userId, data: { role_id: newRoleId } });
    setChangingRole(null);
  };

  const confirmRoleChange = async () => {
    if (!confirmRole) return;
    await changeRole.mutateAsync({ id: confirmRole.userId, data: { role_id: confirmRole.roleId } });
    setConfirmRole(null);
    setChangingRole(null);
  };

  return (
    <div>
      <PageHeader title="Users" description="Manage all user accounts"
        action={
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} /> Add User
          </button>
        } />

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">New User</h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="First name" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Last name" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" required className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" required minLength={8} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <select value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} required className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">Select Role</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <button type="submit" disabled={createUser.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
              {createUser.isPending ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      )}

      {/* Search Input */}
      <div className="mb-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {isLoading ? <LoadingSpinner className="py-20" /> : users.length === 0 ? (
        <EmptyState icon={UserCog} title="No users found" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-600">User</th>
                <th className="px-4 py-3 font-medium text-slate-600">Role</th>
                <th className="px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="px-4 py-3 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{u.first_name} {u.last_name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {changingRole === u.id ? (
                      <div className="flex items-center gap-1">
                        <select
                          defaultValue={u.role_id || ""}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs focus:border-blue-500 focus:outline-none"
                          autoFocus
                        >
                          {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                        <button onClick={() => setChangingRole(null)} className="rounded p-0.5 text-slate-400 hover:text-slate-600"><X size={14} /></button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setChangingRole(u.id)}
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium cursor-pointer hover:opacity-80 ${ROLE_COLORS[u.role_name] || "bg-slate-100 text-slate-600"}`}
                        title="Click to change role"
                      >
                        {u.role_name || "Unknown"}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive.mutateAsync(u.id)} className={`flex items-center gap-1 text-xs font-medium ${u.is_active ? "text-emerald-600" : "text-red-600"}`}>
                      {u.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      {u.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(u)} className="rounded p-1 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><Pencil size={16} /></button>
                      <button onClick={() => { if (window.confirm("Delete?")) deleteUser.mutateAsync(u.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Confirm Role Change Modal */}
      {confirmRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setConfirmRole(null)}>
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
                <AlertTriangle size={20} className="text-amber-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Change Role to Teacher</h3>
                <p className="text-xs text-slate-500">This will create a teacher record for {confirmRole.userName}</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Assigning the <strong>Teacher</strong> role will automatically create a teacher profile in the system. This action can be reversed by changing the role again.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmRole(null)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={confirmRoleChange} disabled={changeRole.isPending} className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
                <Check size={14} />
                {changeRole.isPending ? "Changing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      <EditModal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title="Edit User">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
            <input
              type="text"
              value={editForm.first_name}
              onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
            <input
              type="text"
              value={editForm.last_name}
              onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateUser.isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {updateUser.isPending ? "Updating..." : "Update User"}
            </button>
          </div>
        </form>
      </EditModal>
    </div>
  );
}
