import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Package, ShoppingCart, Users } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Order } from '../../types/database';

export function AdminDashboardPage() {
  const { products } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      const [ordersRes, usersRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*, customer_details(*)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
      ]);
      setOrders((ordersRes.data as Order[]) ?? []);
      setTotalUsers(usersRes.count ?? 0);
      setLoadingOrders(false);
    };
    void loadDashboard();
  }, []);

  const totalProducts = products.length;
  const availableProducts = products.filter((p) => p.is_available && p.stock_quantity > 0).length;
  const outOfStockProducts = totalProducts - availableProducts;

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const confirmedOrders = orders.filter((o) => o.status === 'Confirmed').length;
  const recentOrders = orders.slice(0, 6);

  const stats = [
    { label: 'Total Users', value: totalUsers, icon: Users, color: 'text-[#5B0E1D]' },
    { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-[#5B0E1D]' },
    { label: 'Available Products', value: availableProducts, icon: CheckCircle2, color: 'text-emerald-700' },
    { label: 'Out of Stock', value: outOfStockProducts, icon: AlertTriangle, color: 'text-amber-700' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-[#5B0E1D]' },
    { label: 'Pending Orders', value: pendingOrders, icon: Clock, color: 'text-amber-700' },
    { label: 'Confirmed Orders', value: confirmedOrders, icon: CheckCircle2, color: 'text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#5B0E1D]">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-[#6E5358]">
          Live inventory and order metrics for SareeVerse.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6D72]">
                  {stat.label}
                </p>
                <p className={`mt-1 text-3xl font-bold ${stat.color}`}>{stat.value}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3ECE0]">
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#E7DCC9] bg-[#FDFBF7] p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#5B0E1D]">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="text-xs font-semibold uppercase tracking-wider text-[#A57C24] hover:text-[#5B0E1D]"
          >
            Manage All Orders →
          </Link>
        </div>

        {loadingOrders ? (
          <p className="mt-4 text-sm text-[#6E5358]">Loading orders...</p>
        ) : recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-[#6E5358]">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7DCC9] text-xs uppercase tracking-wider text-[#8A6D72]">
                  <th className="py-3 pr-4">Order ID</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-semibold text-[#5B0E1D]">
                      {o.order_number}
                    </td>
                    <td className="py-3 pr-4">
                      {(Array.isArray(o.customer_details)
                        ? o.customer_details[0]
                        : o.customer_details
                      )?.full_name || 'Customer'}
                    </td>
                    <td className="py-3 pr-4 font-bold">
                      {o.courier_confirmed && o.grand_total !== null
                        ? formatINR(Number(o.grand_total))
                        : `${formatINR(Number(o.subtotal))} + Shipping`}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-[#F3ECE0] px-2.5 py-0.5 text-xs font-semibold text-[#5B0E1D]">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-[#6E5358]">
                      {new Date(o.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
