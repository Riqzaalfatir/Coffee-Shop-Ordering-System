"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function AdminSidebar({ userName }) {
  // usePathname dipakai buat tau halaman mana yang lagi aktif,
  // supaya menu yang lagi dibuka bisa di-highlight
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { label: "Dashboard", href: "/admin", icon: "📊" },
    { label: "Transaksi", href: "/admin/orders", icon: "🧾" },
    { label: "Produk", href: "/admin/products", icon: "☕" },
  ];

  function handleLogout() {
    Cookies.remove("token");
    Cookies.remove("user");
    router.push("/login");
  }

  return (
    <aside className="w-60 min-h-screen bg-stone-900 flex flex-col fixed left-0 top-0">

      {/* Brand */}
      <div className="px-6 py-6 border-b border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <span className="text-sm">☕</span>
          </div>
          <span className="text-white font-medium">Kopi Senja</span>
        </div>
      </div>

      {/* Menu navigasi */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {menuItems.map((item) => {
          // pathname === item.href → cek apakah halaman ini lagi aktif
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-white text-stone-900"
                  : "text-stone-400 hover:bg-stone-800 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer sidebar — info user & logout */}
      <div className="px-3 py-4 border-t border-stone-800">
        <div className="px-3 py-2 mb-1">
          <p className="text-stone-300 text-sm font-medium">{userName}</p>
          <p className="text-stone-500 text-xs">Admin</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-stone-400 hover:bg-stone-800 hover:text-white rounded-lg text-sm transition"
        >
          Keluar
        </button>
      </div>

    </aside>
  );
}