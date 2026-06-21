"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function MenuPage() {
  const router = useRouter();

  // Nyimpen daftar produk dari database
  const [products, setProducts] = useState([]);

  // Nyimpen keranjang belanja — formatnya: { productId: quantity }
  // contoh: { 1: 2, 3: 1 } artinya produk id 1 sebanyak 2, produk id 3 sebanyak 1
  const [cart, setCart] = useState({});

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Dijalankan SEKALI waktu halaman pertama kali dibuka
  useEffect(() => {
    const token = Cookies.get("token");
    const userData = Cookies.get("user");

    // Kalau belum login, tendang ke halaman login
    if (!token) {
      router.push("/login");
      return;
    }

    setUser(JSON.parse(userData));
    fetchProducts();

    //Baca Keranjang yang mungkin udah tersimpan sebelumnya
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
        setCart(JSON.parse(savedCart))
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart))
  }, [cart])

  // ===========================================================
  // 🔌 KONEKSI FE → BE
  // ===========================================================
  // axios.get("/api/products") tanpa header Authorization
  // karena fungsi GET di route.js TIDAK pakai verifyToken()
  // (lihat lagi route.js: GET ga ada pengecekan token, soalnya
  // melihat menu boleh diakses siapa aja, termasuk yang belum login)
  // ===========================================================
  async function fetchProducts() {
    try {
      const res = await axios.get("/api/products");
      // res.data.products = array produk
      // (lihat route.js: return NextResponse.json({ products }, ...))
      setProducts(res.data.products);
    } catch (err) {
      console.error("Gagal mengambil menu:", err);
    } finally {
      setLoading(false);
    }
  }

  // Nambah 1 item ke keranjang
  function addToCart(productId) {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  }

  // Kurangin 1 item dari keranjang
  function removeFromCart(productId) {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[productId] > 1) {
        newCart[productId] -= 1;
      } else {
        delete newCart[productId]; // kalau jadi 0, hapus dari keranjang
      }
      return newCart;
    });
  }

  // Hitung total item di keranjang (buat ditampilin di tombol "Lihat Keranjang")
  const totalCartItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  // Kelompokkan produk berdasarkan kategori biar tampilannya rapi per section
  const categories = [...new Set(products.map((p) => p.category))];

  function handleLogout() {
    Cookies.remove("token");
    Cookies.remove("user");
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-400 text-sm">Memuat menu...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 pb-24">

      {/* Navbar */}
      <nav className="border-b border-stone-200 bg-white sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-stone-900 flex items-center justify-center">
              <span className="text-white text-xs">☕</span>
            </div>
            <span className="font-medium text-stone-900">Kopi Senja</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-stone-500 text-sm hidden sm:block">Halo, {user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-stone-500 hover:text-stone-900 text-sm transition"
            >
              Keluar
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-8">

        <h1 className="text-2xl font-medium text-stone-900 mb-1">Menu</h1>
        <p className="text-stone-500 text-sm mb-8">Pilih menu favoritmu hari ini</p>

        {/* Loop tiap kategori, tampilin produk di dalamnya */}
        {categories.map((category) => (
          <div key={category} className="mb-10">
            <h2 className="text-stone-900 font-medium text-sm uppercase tracking-wide mb-4">
              {category}
            </h2>

            <div className="space-y-3">
              {products
                .filter((p) => p.category === category)
                .map((product) => (
                  <div
                    key={product.id}
                    className="bg-white border border-stone-200 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <h3 className="text-stone-900 font-medium text-sm">{product.name}</h3>
                      {product.description && (
                        <p className="text-stone-500 text-xs mt-0.5">{product.description}</p>
                      )}
                      <p className="text-stone-900 text-sm font-medium mt-2">
                        Rp {product.price.toLocaleString("id-ID")}
                      </p>
                      {product.stock <= 5 && product.stock > 0 && (
                        <p className="text-amber-600 text-xs mt-1">Sisa {product.stock}</p>
                      )}
                      {product.stock === 0 && (
                        <p className="text-red-500 text-xs mt-1">Stok habis</p>
                      )}
                    </div>

                    {/* Kontrol jumlah di keranjang */}
                    {cart[product.id] ? (
                      <div className="flex items-center gap-3 border border-stone-300 rounded-lg px-1">
                        <button
                          onClick={() => removeFromCart(product.id)}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-stone-900"
                        >
                          −
                        </button>
                        <span className="text-sm font-medium text-stone-900 w-4 text-center">
                          {cart[product.id]}
                        </span>
                        <button
                          onClick={() => addToCart(product.id)}
                          disabled={cart[product.id] >= product.stock}
                          className="w-7 h-7 flex items-center justify-center text-stone-600 hover:text-stone-900 disabled:text-stone-300"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(product.id)}
                        disabled={product.stock === 0}
                        className="border border-stone-300 disabled:border-stone-200 disabled:text-stone-300 text-stone-900 text-sm font-medium rounded-lg px-4 py-2 hover:bg-stone-900 hover:text-white disabled:hover:bg-transparent transition"
                      >
                        Tambah
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Tombol keranjang melayang di bawah, muncul kalau ada item */}
     {totalCartItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-stone-200">
            <div className="max-w-3xl mx-auto">
                <button
                  onClick={() => router.push("/checkout")}
                  className="w-full bg-stone-900 text-white text-sm font-medium rounded-lg py-3.5 flex items-center justify-center gap-2">
                    Lihat Keranjang ({totalCartItems}, item)
                  </button>
            </div>
        </div>
     )}

    </main>
  );
}