"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = Cookies.get("token");
    const userData = Cookies.get("user");

    if (!token) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData);

    // Penjaga di sisi frontend — customer biasa ga boleh akses halaman ini
    if (parsedUser.role !== "ADMIN") {
      router.push("/menu");
      return;
    }

    setUser(parsedUser);
    fetchData(token);
  }, []);

  async function fetchData(token) {
    try {
      // Ambil dua data sekaligus secara paralel biar lebih cepat
      const [ordersRes, productsRes] = await Promise.all([
        axios.get("/api/orders", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("/api/products"),
      ]);
      setOrders(ordersRes.data.orders);
      setProducts(productsRes.data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Memuat...</p>
      </div>
    );
  }

  // Hitung beberapa angka ringkasan dari data yang sudah ada
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
  const totalRevenue = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const totalProducts = products.length;

  return (
    <div className="flex">
      <AdminSidebar userName={user?.name} />

      <main className="flex-1 ml-60 bg-stone-50 min-h-screen px-8 py-8">

        <h1 className="text-xl font-medium text-stone-900 mb-1">Dashboard</h1>
        <p className="text-stone-500 text-sm mb-8">Ringkasan aktivitas toko</p>

        {/* Grid kartu statistik */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">

          <div className="bg-white border border-stone-200 rounded-xl p-5">
            <p className="text-stone-500 text-xs mb-2">Total Order</p>
            <p className="text-stone-900 text-2xl font-medium">{totalOrders}</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-5">
            <p className="text-stone-500 text-xs mb-2">Menunggu Diproses</p>
            <p className="text-stone-900 text-2xl font-medium">{pendingOrders}</p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-5">
            <p className="text-stone-500 text-xs mb-2">Pendapatan</p>
            <p className="text-stone-900 text-2xl font-medium">
              Rp {totalRevenue.toLocaleString("id-ID")}
            </p>
          </div>

          <div className="bg-white border border-stone-200 rounded-xl p-5">
            <p className="text-stone-500 text-xs mb-2">Total Menu</p>
            <p className="text-stone-900 text-2xl font-medium">{totalProducts}</p>
          </div>

        </div>

        {/* Daftar order terbaru, ringkas */}
        <h2 className="text-stone-900 font-medium text-sm mb-4">Order Terbaru</h2>
        <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-100">
          {orders.slice(0, 5).map((order) => (
            <div key={order.id} className="px-5 py-3 flex items-center justify-between">
              <div>
                <span className="text-stone-900 text-sm font-medium">#{order.id}</span>
                <span className="text-stone-400 text-xs ml-2">{order.user.name}</span>
              </div>
              <span className="text-stone-500 text-xs">{order.status}</span>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}