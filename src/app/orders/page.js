"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function OrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = Cookies.get("token");
    const userData = Cookies.get("user");

    if (!token) {
      router.push("/login");
      return;
    }

    setUser(JSON.parse(userData));
    fetchOrders(token);
  }, []);

  // ===========================================================
  // 🔌 KONEKSI FE → BE
  // ===========================================================
  // axios.get("/api/orders") WAJIB sertakan token, karena di route.js:
  //   export async function GET(req) {
  //     const auth = verifyToken(req);   ← ini yang cek token
  //     ...
  //   }
  // Tanpa token, request ditolak dengan status 401
  // ===========================================================
  async function fetchOrders(token) {
    try {
      const res = await axios.get("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // res.data.orders = array order
      // tiap order udah include "items" dan "user" (lihat route.js:
      //   include: { items: { include: { product: true } }, user: {...} }
      // )
      setOrders(res.data.orders);
    } catch (err) {
      console.error("Gagal mengambil orders:", err);
    } finally {
      setLoading(false);
    }
  }

  // Mapping warna badge sesuai status — biar gampang dibedain sekilas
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

  // Terjemahin status ke bahasa Indonesia biar lebih ramah dibaca
  function statusLabel(status) {
    const map = {
      PENDING: "Menunggu",
      PROCESSING: "Diproses",
      READY: "Siap diambil",
      COMPLETED: "Selesai",
      CANCELLED: "Dibatalkan",
    };
    return map[status] || status;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Memuat riwayat pesanan...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50">

      <nav className="border-b border-stone-200 bg-white sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/menu")}
              className="text-stone-500 hover:text-stone-900 text-sm"
            >
              ← Menu
            </button>
            <span className="font-medium text-stone-900">Pesanan Saya</span>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">

        {orders.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-stone-400 text-sm">Belum ada pesanan</p>
            <button
              onClick={() => router.push("/menu")}
              className="mt-4 text-stone-900 text-sm font-medium underline"
            >
              Mulai pesan
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-stone-200 rounded-xl p-5"
              >
                {/* Header card: nomor order + badge status */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-stone-500 text-xs">
                    Order #{order.id} ·{" "}
                    {new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span
                    className={`text-xs font-medium border rounded-full px-2.5 py-1 ${statusStyle(order.status)}`}
                  >
                    {statusLabel(order.status)}
                  </span>
                </div>

                {/* Daftar item dalam order ini */}
                <div className="space-y-1.5 mb-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-stone-700">
                        {item.quantity}x {item.product.name}
                      </span>
                      <span className="text-stone-500">
                        Rp {(item.priceAtOrder * item.quantity).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>

                {order.notes && (
                  <p className="text-stone-400 text-xs italic mb-3">
                    Catatan: {order.notes}
                  </p>
                )}

                <div className="border-t border-stone-100 pt-3 flex justify-between items-center">
                  <span className="text-stone-500 text-xs">Total</span>
                  <span className="text-stone-900 font-medium text-sm">
                    Rp {order.totalPrice.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}