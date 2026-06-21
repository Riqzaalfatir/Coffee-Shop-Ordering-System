import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { verifyToken, requireAdmin } from "@/lib/auth";

// ===== POST — Bikin order baru (checkout) =====
export async function POST(req) {

  // Cek token — wajib login buat checkout
  const auth = verifyToken(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // Ambil data dari body
  // items = array of { productId, quantity }
  // contoh: [{ productId: 1, quantity: 2 }, { productId: 3, quantity: 1 }]
  const { items, notes } = await req.json();

  // Validasi — keranjang ga boleh kosong
  if (!items || items.length === 0) {
    return NextResponse.json(
      { error: "Keranjang masih kosong" },
      { status: 400 }
    );
  }

  try {
    // ===== AMBIL DATA PRODUK YANG DIPESAN =====
    // Kita perlu tau harga & stok TERBARU dari setiap produk yang dipesan
    const productIds = items.map((item) => item.productId);

    const products = await prisma.product.findMany({
      where: { id: { in: productIds } }, // "in" artinya cari yang id-nya ada di list ini
    });

    // ===== VALIDASI STOK =====
    // Cek satu-satu, apakah stok cukup buat tiap item yang dipesan
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);

      if (!product) {
        return NextResponse.json(
          { error: `Produk dengan id ${item.productId} tidak ditemukan` },
          { status: 404 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stok ${product.name} tidak cukup. Sisa: ${product.stock}` },
          { status: 400 }
        );
      }
    }

    // ===== HITUNG TOTAL HARGA =====
    // Loop semua item, kali harga produk dengan quantity, lalu jumlahin semua
    let totalPrice = 0;
    const orderItemsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const subtotal = product.price * item.quantity;
      totalPrice += subtotal;

      return {
        productId: item.productId,
        quantity: item.quantity,
        priceAtOrder: product.price, // simpen harga SAAT INI, biar ga berubah di masa depan
      };
    });

    // ===== TRANSACTION — INI BAGIAN INTINYA =====
    // prisma.$transaction memastikan semua operasi di dalamnya
    // dijalankan sebagai SATU PAKET. Kalau salah satu gagal (misal error),
    // SEMUA perubahan dibatalkan otomatis (rollback).
    const order = await prisma.$transaction(async (tx) => {

      // 1. Bikin Order utama dulu
      const newOrder = await tx.order.create({
        data: {
          userId: auth.user.userId,
          totalPrice,
          notes: notes || null,
          status: "PENDING",
          // Sekalian bikin semua OrderItem nya dalam satu langkah
          // "create" di sini nested, artinya bikin banyak child record sekaligus
          items: {
            create: orderItemsData,
          },
        },
        // include artinya: setelah dibuat, sertain juga data items nya di response
        include: {
          items: {
            include: { product: true }, // sertain juga detail produknya
          },
        },
      });

      // 2. Kurangin stok tiap produk yang dipesan
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity }, // decrement = kurangin otomatis
          },
        });
      }

      return newOrder;
    });

    return NextResponse.json(
      { message: "Order berhasil dibuat!", order },
      { status: 201 }
    );

  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Gagal membuat order" },
      { status: 500 }
    );
  }
}

// ===== GET — Lihat order =====
export async function GET(req) {

  const auth = verifyToken(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // Kalau yang login ADMIN, tampilin SEMUA order dari semua customer
  // Kalau CUSTOMER biasa, cuma tampilin order milik dia sendiri
  const isAdmin = auth.user.role === "ADMIN";

  const orders = await prisma.order.findMany({
    where: isAdmin ? {} : { userId: auth.user.userId },
    include: {
      items: {
        include: { product: true }, // sertain detail produk di tiap item
      },
      user: {
        select: { name: true, email: true }, // sertain nama & email pemesan (tanpa password!)
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders }, { status: 200 });
}