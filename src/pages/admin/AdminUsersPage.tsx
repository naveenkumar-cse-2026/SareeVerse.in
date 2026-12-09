import { useCallback, useEffect, useState } from 'react';
import { Search, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { supabase } from '../../lib/supabase';
import type { Profile } from '../../types/database';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useCart();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showToast(error.message, 'error');
    } else {
      setUsers((data as Profile[]) ?? []);
    }
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleRoleToggle = async (target: Profile) => {
    if (target.id === currentUser?.id) {
      showToast('You cannot change your own administrator role.', 'error');
      return;
    }
    const nextRole = target.role === 'admin' ? 'customer' : 'admin';
    const { error } = await supabase
      .from('profiles')
      .update({ role: nextRole })
      .eq('id', target.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, role: nextRole } : u)));
    showToast(`Updated ${target.email} to ${nextRole}.`, 'success');
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.email.toLowerCase().includes(q) ||
      (u.full_name ?? '').toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">User Management</h1>
        <p className="mt-1 text-sm text-[#6E5358]">
          View registered SareeVerse accounts and manage administrator access.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A57C24]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name, email, or role..."
          className="w-full rounded-xl border border-[#E7DCC9] bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#5B0E1D] focus:outline-none"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[#6E5358]">Loading users...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-8 text-center text-sm text-[#6E5358]">
          No users found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E7DCC9] bg-[#F3ECE0]/60 text-xs uppercase tracking-wider text-[#6E5358]">
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Joined</th>
                <th className="p-4 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3ECE0]">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAF6EE]/70">
                  <td className="p-4 font-semibold text-[#2A181B]">
                    <span className="inline-flex items-center gap-2">
                      {u.role === 'admin' ? (
                        <Shield className="h-4 w-4 text-[#A57C24]" />
                      ) : (
                        <User className="h-4 w-4 text-[#7D5E63]" />
                      )}
                      {u.full_name || 'SareeVerse Member'}
                    </span>
                  </td>
                  <td className="p-4 text-[#4A2E33]">{u.email}</td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                        u.role === 'admin'
                          ? 'bg-[#5B0E1D] text-[#E6C26E]'
                          : 'bg-[#F3ECE0] text-[#5B0E1D]'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-[#6E5358]">
                    {new Date(u.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="p-4 text-right">
                    {u.id === currentUser?.id ? (
                      <span className="text-xs italic text-[#8A6D72]">Current Session</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRoleToggle(u)}
                        className="rounded-xl border border-[#C89B3C]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[#5B0E1D] transition hover:bg-[#F3ECE0]"
                      >
                        {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
