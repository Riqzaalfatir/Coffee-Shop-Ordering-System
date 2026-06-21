"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Baca keranjang dari localStorage (yang disimpen waktu di halaman menu)
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    } else {
      // Kalau ga ada keranjang sama sekali, balikin ke menu
      router.push("/menu");
      return;
    }

    fetchProducts();
  }, []);

  // Ambil detail produk lagi, buat nampilin nama & harga di ringkasan checkout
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

  // Ubah cart { productId: quantity } jadi array detail lengkap buat ditampilin
  const cartItems = Object.entries(cart)
    .map(([productId, quantity]) => {
      const product = products.find((p) => p.id === parseInt(productId));
      if (!product) return null;
      return { ...product, quantity };
    })
    .filter(Boolean);

  // Hitung total harga keseluruhan
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ===========================================================
  // 🔌 KONEKSI FE → BE — INI BAGIAN PALING PENTING
  // ===========================================================
  async function handleCheckout() {
    setSubmitting(true);
    setError("");

    const token = Cookies.get("token");

    // Bentuk data sesuai yang DIHARAPKAN backend
    // Lihat lagi di app/api/orders/route.js fungsi POST:
    //   const { items, notes } = await req.json();
    //   items harus berupa array: [{ productId, quantity }, ...]
    const payload = {
      items: cartItems.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      notes: notes || undefined,
    };

    try {
      // POST ke /api/orders → dijalankan oleh fungsi POST di route.js
      // Header Authorization WAJIB disertakan, karena di route.js ada:
      //   const auth = verifyToken(req);
      //   if (auth.error) { ... }
      // Tanpa token, request ini akan DITOLAK dengan status 401
      await axios.post("/api/orders", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Checkout berhasil → kosongin keranjang
      localStorage.removeItem("cart");

      // Pindah ke halaman riwayat order biar user lihat status pesanannya
      router.push("/orders");

    } catch (err) {
      // Kalau backend nolak (misal stok ga cukup), pesan errornya
      // diambil dari sini (lihat route.js: return NextResponse.json({ error: ... }))
      setError(err.response?.data?.error || "Gagal membuat pesanan");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 pb-32">

      <nav className="border-b border-stone-200 bg-white sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-3">
          <button
            onClick={() => router.push("/menu")}
            className="text-stone-500 hover:text-stone-900 text-sm"
          >
            ← Kembali
          </button>
          <span className="font-medium text-stone-900">Ringkasan Pesanan</span>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5 mb-5">
            {error}
          </div>
        )}

        {/* Daftar item di keranjang */}
        <div className="space-y-3 mb-6">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-stone-200 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="text-stone-900 font-medium text-sm">{item.name}</h3>
                <p className="text-stone-500 text-xs mt-0.5">
                  {item.quantity} x Rp {item.price.toLocaleString("id-ID")}
                </p>
              </div>
              <p className="text-stone-900 text-sm font-medium">
                Rp {(item.price * item.quantity).toLocaleString("id-ID")}
              </p>
            </div>
          ))}
        </div>

        {/* Catatan tambahan */}
        <div className="mb-6">
          <label className="block text-xs font-medium text-stone-600 mb-1.5">
            Catatan (opsional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: less sugar, extra hot"
            rows={2}
            className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition resize-none"
          />
        </div>

        {/* Total harga */}
        <div className="border-t border-stone-200 pt-4 flex items-center justify-between">
          <span className="text-stone-600 text-sm">Total</span>
          <span className="text-stone-900 text-lg font-medium">
            Rp {totalPrice.toLocaleString("id-ID")}
          </span>
        </div>

      </div>

      {/* Tombol konfirmasi pesanan, melayang di bawah */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-stone-200">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={handleCheckout}
            disabled={submitting}
            className="w-full bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white text-sm font-medium rounded-lg py-3.5 transition"
          >
            {submitting ? "Memproses pesanan..." : "Pesan Sekarang"}
          </button>
        </div>
      </div>

    </main>
  );
}