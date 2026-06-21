"use client";
// "use client" wajib ada di paling atas karena halaman ini
// pakai useState (data yang bisa berubah) dan event handler (onClick, onChange)
// Tanpa ini, Next.js anggap halaman ini "statis" dan fitur interaktif gak akan jalan

import { useState } from "react";
import axios from "axios"; // dipakai buat kirim request ke backend
import { useRouter } from "next/navigation"; // dipakai buat pindah halaman
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  // form = "wadah" buat nampung apa yang diketik user di tiap input
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Dipanggil OTOMATIS tiap user ngetik 1 huruf di input manapun
  function handleChange(e) {
    // e.target.name = nama input yang lagi diketik (misal "email")
    // e.target.value = isi yang diketik
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Dipanggil waktu user klik tombol "Daftar"
  async function handleSubmit(e) {
    e.preventDefault(); // mencegah halaman reload otomatis (perilaku default form HTML)
    setError("");
    setLoading(true);

    try {
      // ===========================================================
      // 🔌 KONEKSI FE → BE TERJADI DI SINI
      // ===========================================================
      // axios.post mengirim data `form` (name, email, password)
      // ke URL "/api/auth/register"
      //
      // Next.js otomatis mengarahkan URL ini ke file:
      // → src/app/api/auth/register/route.js
      // → fungsi POST() di file itu yang akan jalan
      //
      // Alurnya:
      // 1. form dikirim sebagai JSON body
      // 2. route.js terima di: const { name, email, password } = await req.json()
      // 3. route.js proses (cek email, hash password, simpen ke DB)
      // 4. route.js balikin response → ditangkap di variabel apapun
      //    yang kita pakai untuk nangkep hasil axios.post ini
      // ===========================================================
      await axios.post("/api/auth/register", form);

      // Kalau request di atas SUKSES (gak ada error),
      // baris ini baru dieksekusi → pindah ke halaman login
      router.push("/login");

    } catch (err) {
      // Kalau backend balikin error (misal email sudah terdaftar),
      // axios otomatis "throw" dan masuk ke blok catch ini
      // err.response.data.error = pesan error yang dikirim dari route.js
      // (lihat di route.js: return NextResponse.json({ error: "..." }))
      setError(err.response?.data?.error || "Terjadi kesalahan");
    } finally {
      // finally selalu jalan, baik sukses maupun gagal
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">

        {/* Logo / Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900 mb-4">
            <span className="text-white text-2xl font-medium">☕</span>
          </div>
          <h1 className="text-xl font-medium text-stone-900">Daftar Akun</h1>
          <p className="text-stone-500 text-sm mt-1">Pesan kopi favoritmu lebih cepat</p>
        </div>

        {/* Tampil cuma kalau ada error dari backend */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1.5">
              Nama
            </label>
            <input
              type="text"
              name="name" // name="name" inilah yang dibaca di e.target.name pada handleChange
              value={form.name} // value selalu sinkron sama state form.name
              onChange={handleChange}
              required
              placeholder="Nama lengkap"
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition"
            />
          </div>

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
              placeholder="Minimal 8 karakter"
              className="w-full border border-stone-300 rounded-lg px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-stone-900 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading} // tombol disable waktu lagi proses, biar gak diklik 2x
            className="w-full bg-stone-900 hover:bg-stone-800 disabled:bg-stone-400 text-white text-sm font-medium rounded-lg py-2.5 transition mt-2"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>

        </form>

        <p className="text-center text-stone-500 text-sm mt-6">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-stone-900 font-medium hover:underline">
            Masuk
          </Link>
        </p>

      </div>
    </main>
  );
}