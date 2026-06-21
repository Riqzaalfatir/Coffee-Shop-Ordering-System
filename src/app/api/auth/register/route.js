import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

// Fungsi ini dijalankan waktu ada request POST ke /api/auth/register
export async function POST(req) {

  // Ambil data yang dikirim dari body request (form di frontend)
  const { name, email, password } = await req.json();
  
  // ===== VALIDASI INPUT =====
  // Pastiin semua field wajib udah diisi
  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Semua field wajib diisi" },
      { status: 400 } // 400 = Bad Request, artinya request nya salah
    );
  }

  // ===== CEK EMAIL SUDAH TERDAFTAR ATAU BELUM =====
  const existing = await prisma.user.findUnique({
    where: { email }
  });

  if (existing) {
    return NextResponse.json(
      { error: "Email sudah terdaftar" },
      { status: 400 }
    );
  }

  // ===== ENKRIPSI PASSWORD =====
  // Password ga boleh disimpen mentah-mentah di database!
  // bcrypt.hash mengubah "rahasia123" jadi string acak yang ga bisa dibalikin
  // Angka 10 = tingkat kerumitan enkripsi (standar industri: 10-12)
  const hashed = await bcrypt.hash(password, 10);

  // ===== SIMPAN USER BARU KE DATABASE =====
  // role ga perlu diisi manual, otomatis jadi "CUSTOMER" (sesuai default di schema)
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed, // yang disimpen adalah versi hash, bukan password asli
    },
  });

  return NextResponse.json(
    { message: "Registrasi berhasil!", userId: user.id },
    { status: 201 } // 201 = Created, artinya data baru berhasil dibuat
  );
}