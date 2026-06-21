import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req) {

  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email dan password wajib diisi" },
      { status: 400 }
    );
  }

  // Cari user berdasarkan email yang dikirim
  const user = await prisma.user.findUnique({
    where: { email }
  });

  // Kalau email ga ketemu di database
  if (!user) {
    return NextResponse.json(
      { error: "Email atau password salah" },
      { status: 401 } // 401 = Unauthorized
    );
  }

  // Bandingkan password yang diketik user dengan hash yang tersimpan
  // bcrypt.compare otomatis tau cara ngecek tanpa perlu "decode" hash nya
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    return NextResponse.json(
      { error: "Email atau password salah" },
      { status: 401 }
    );
  }

  // ===== BIKIN TOKEN JWT =====
  // Data di dalam token ini nanti bisa "dibaca" lagi pake verifyToken()
  // Kita sertain role juga, biar nanti bisa dicek admin atau bukan
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role, // ← ini baru, beda dari project sebelumnya
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" } // token berlaku 7 hari
  );

  return NextResponse.json(
    {
      message: "Login berhasil!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    },
    { status: 200 }
  );
}