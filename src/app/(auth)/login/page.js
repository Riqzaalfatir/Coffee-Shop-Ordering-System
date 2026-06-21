"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie"; // dipakai buat nyimpen token di browser

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // ===========================================================
      // 🔌 KONEKSI FE → BE TERJADI DI SINI
      // ===========================================================
      // URL "/api/auth/login" → diarahkan ke file:
      // → src/app/api/auth/login/route.js
      // → fungsi POST() di file itu yang jalan
      //
      // BEDA dari register: di sini kita SIMPEN hasil response-nya
      // ke variabel `res`, karena route.js login mengirim balik
      // data tambahan: token dan data user
      //
      // Lihat di route.js login, di bagian akhir:
      //   return NextResponse.json({
      //     message: "Login berhasil!",
      //     token,            ← ini yang kita pakai di bawah
      //     user: { id, name, email, role }   ← ini juga
      //   })
      // ===========================================================
      const res = await axios.post("/api/auth/login", form);

      // res.data.token = token JWT yang dikirim dari route.js login
      // Kita simpan ke cookie biar bisa dipakai lagi di halaman lain
      // (misal nanti waktu axios.get("/api/products") butuh token ini)
      Cookies.set("token", res.data.token, { expires: 7 });

      // res.data.user = objek user { id, name, email, role }
      // dari backend. Disimpan juga biar bisa ditampilkan
      // (misal "Halo, Eza" di navbar nanti)
      Cookies.set("user", JSON.stringify(res.data.user), { expires: 7 });

      // res.data.user.role diambil dari kolom `role` di tabel User
      // (lihat schema.prisma: role Role @default(CUSTOMER))
      // Backend menyertakan role ini di dalam token DAN di response user
      if (res.data.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/menu");
      }

    } catch (err) {
      setError(err.response?.data?.error || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">

        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900 mb-4">
            <span className="text-white text-2xl font-medium">☕</span>
          </div>
          <h1 className="text-xl font-medium text-stone-900">Selamat Datang</h1>
          <p className="text-stone-500 text-sm mt-1">Masuk untuk mulai memesan</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="kamu@email.com"
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Masukkan password"
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white text-sm font-medium rounded-lg py-2.5 transition mt-2"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

        </form>

        <p className="text-center text-stone-500 text-sm mt-6">
          Belum punya akun?{" "}
          <Link href="/register" className="text-stone-900 font-medium hover:underline">
            Daftar
          </Link>
        </p>

      </div>
    </main>
  );
}