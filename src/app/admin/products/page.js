"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminProductsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Coffee",
    stock: "",
  });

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
    fetchProducts();
  }, []);

  // 🔌 GET /api/products — manggil fungsi GET di app/api/products/route.js
  async function fetchProducts() {
    try {
      const res = await axios.get("/api/products");
      setProducts(res.data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // 🔌 POST /api/products — manggil fungsi POST di app/api/products/route.js
  async function handleAddProduct(e) {
    e.preventDefault();
    const token = Cookies.get("token");

    try {
      await axios.post(
        "/api/products",
        {
          name: form.name,
          description: form.description,
          price: parseInt(form.price),
          category: form.category,
          stock: parseInt(form.stock),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setForm({ name: "", description: "", price: "", category: "Coffee", stock: "" });
      setShowAddForm(false);
      fetchProducts();

    } catch (err) {
      alert(err.response?.data?.error || "Gagal menambah produk");
    }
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

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-medium text-stone-900 mb-1">Produk</h1>
            <p className="text-stone-500 text-sm">Kelola menu coffee shop</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-stone-900 text-white text-sm font-medium rounded-lg px-4 py-2.5"
          >
            {showAddForm ? "Tutup Form" : "+ Tambah Menu"}
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddProduct}
            className="bg-white border border-stone-200 rounded-xl p-5 mb-6 space-y-3 max-w-lg"
          >
            <input
              type="text"
              placeholder="Nama menu"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
            />
            <input
              type="text"
              placeholder="Deskripsi (opsional)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                placeholder="Harga"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
                className="border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              >
                <option value="Coffee">Coffee</option>
                <option value="Non-Coffee">Non-Coffee</option>
                <option value="Snack">Snack</option>
              </select>
              <input
                type="number"
                placeholder="Stok"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
                className="border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-stone-900 text-white text-sm font-medium rounded-lg py-2.5"
            >
              Simpan Menu
            </button>
          </form>
        )}

        <div className="bg-white border border-stone-200 rounded-xl divide-y divide-stone-100">
          {products.map((product) => (
            <div key={product.id} className="px-5 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-stone-900 font-medium text-sm">{product.name}</h3>
                <p className="text-stone-500 text-xs mt-0.5">
                  {product.category} · Stok: {product.stock}
                </p>
              </div>
              <span className="text-stone-900 text-sm font-medium">
                Rp {product.price.toLocaleString("id-ID")}
              </span>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}