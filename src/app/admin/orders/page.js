"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminOrdersPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("token");
    const userData = Cookies.get("user");

    if (!token) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== "ADMIN") {
      router.push("/menu");
      return;
    }

    setUser(parsedUser);
    fetchOrders(token);
  }, []);

  // 🔌 GET /api/orders — manggil fungsi GET di app/api/orders/route.js
  async function fetchOrders(token) {
    try {
      const res = await axios.get("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // 🔌 PATCH /api/orders/[id] — manggil fungsi PATCH di app/api/orders/[id]/route.js
  async function updateStatus(orderId, newStatus) {
    const token = Cookies.get("token");
    try {
      await axios.patch(
        `/api/orders/${orderId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchOrders(token);
    } catch (err) {
      alert(err.response?.data?.error || "Gagal update status");
    }
  }

  function statusStyle(status) {
    const map = {
      PENDING: "bg-amber-50 text-amber-700 border-amber-200",
      PROCESSING: "bg-blue-50 text-blue-700 border-blue-200",
      READY: "bg-emerald-50 text-emerald-700 border-emerald-200",
      COMPLETED: "bg-stone-100 text-stone-600 border-stone-200",
      CANCELLED: "bg-red-50 text-red-700 border-red-200",
    };
    return map[status] || map.PENDING;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Memuat...</p>
      </div>
    );
  }

  return (
    <div className="flex">
      <AdminSidebar userName={user?.name} />

      <main className="flex-1 ml-60 bg-stone-50 min-h-screen px-8 py-8">

        <h1 className="text-xl font-medium text-stone-900 mb-1">Transaksi</h1>
        <p className="text-stone-500 text-sm mb-8">Kelola pesanan yang masuk</p>

        {orders.length === 0 ? (
          <p className="text-stone-400 text-sm text-center py-20">Belum ada pesanan masuk</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border border-stone-200 rounded-xl p-5">

                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-stone-900 font-medium text-sm">Order #{order.id}</span>
                    <span className="text-stone-400 text-xs ml-2">{order.user.name}</span>
                  </div>
                  <span className={`text-xs font-medium border rounded-full px-2.5 py-1 ${statusStyle(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                <div className="space-y-1 mb-3">
                  {order.items.map((item) => (
                    <p key={item.id} className="text-stone-600 text-sm">
                      {item.quantity}x {item.product.name}
                    </p>
                  ))}
                </div>

                {order.notes && (
                  <p className="text-stone-400 text-xs italic mb-3">Catatan: {order.notes}</p>
                )}

                <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="text-stone-900 font-medium text-sm">
                    Rp {order.totalPrice.toLocaleString("id-ID")}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="border border-stone-300 rounded-lg px-3 py-1.5 text-sm text-stone-900 focus:outline-none focus:border-stone-900"
                  >
                    <option value="PENDING">Menunggu</option>
                    <option value="PROCESSING">Diproses</option>
                    <option value="READY">Siap diambil</option>
                    <option value="COMPLETED">Selesai</option>
                    <option value="CANCELLED">Dibatalkan</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}