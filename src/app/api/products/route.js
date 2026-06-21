import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { verifyToken, requireAdmin } from "@/lib/auth";

// ===== GET — Ambil semua menu (PUBLIC, ga perlu login) =====
export async function GET(req) {

  // Ambil query parameter dari URL, contoh: /api/products?category=Coffee
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  // Bikin filter dinamis
  // Kalau ada category di URL, filter berdasarkan itu
  // Kalau ga ada, ambil semua produk yang available
  const where = {
    isAvailable: true,
    ...(category && { category }), // spread operator, cuma nambahin filter kalau category ada
  };

  const products = await prisma.product.findMany({
    where,
    orderBy: { category: "asc" }, // urutin berdasarkan kategori
  });

  return NextResponse.json({ products }, { status: 200 });
}

// ===== POST — Tambah menu baru (KHUSUS ADMIN) =====
export async function POST(req) {

  // Cek token dulu — wajib login
  const auth = verifyToken(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // Cek apakah yang login ini admin
  const adminCheck = requireAdmin(auth.user);
  if (adminCheck) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  // Ambil data produk baru dari body request
  const { name, description, price, category, imageUrl, stock } = await req.json();

  // Validasi field wajib
  if (!name || !price || !category) {
    return NextResponse.json(
      { error: "Nama, harga, dan kategori wajib diisi" },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      name,
      description: description || null,
      price: parseInt(price), // pastiin harga jadi angka, bukan string
      category,
      imageUrl: imageUrl || null,
      stock: stock ? parseInt(stock) : 0,
    },
  });

  return NextResponse.json(
    { message: "Produk berhasil ditambahkan!", product },
    { status: 201 }
  );
}