import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { verifyToken, requireAdmin } from "@/lib/auth";

// ===== PATCH — Update status order (KHUSUS ADMIN) =====
export async function PATCH(req, { params }) {

  // 🔒 PENJAGA 1: Apakah yang akses ini orang yang udah login?
  const auth = verifyToken(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // 🔒 PENJAGA 2: Apakah yang login ini ADMIN?
  // Customer ga boleh ubah status order sendiri (logikanya: kalau bisa,
  // customer bisa nipu pura-pura order udah selesai padahal belum)
  const adminCheck = requireAdmin(auth.user);
  if (adminCheck) {
    return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
  }

  // 📦 Ambil id order dari URL
  // Next.js 15 — params itu Promise, jadi WAJIB di-await dulu
  const { id: rawId } = await params;
  const id = parseInt(rawId);

  // 🔒 PENJAGA 3: Pastiin id nya berupa angka, bukan teks aneh
  if (isNaN(id)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  // 📦 Ambil status baru yang dikirim dari frontend (body request)
  const { status } = await req.json();

  // 🔒 PENJAGA 4: Status yang dikirim harus salah satu dari pilihan yang valid
  // Ini mencegah orang kirim status asal2an kayak "SELESAI_BANGET"
  const validStatuses = ["PENDING", "PROCESSING", "READY", "COMPLETED", "CANCELLED"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  // 🔒 PENJAGA 5: Cek order dengan id ini beneran ada di database
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
  }

  // ✅ SEMUA PENJAGA LOLOS → proses inti: update status di database
  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      // Sertain detail item & produk biar response nya lengkap
      items: { include: { product: true } },
      // Sertain nama & email pemesan (TANPA password, demi keamanan)
      user: { select: { name: true, email: true } },
    },
  });

  // 📤 Kasih balik hasilnya ke frontend
  return NextResponse.json(
    { message: "Status order berhasil diupdate!", order: updated },
    { status: 200 }
  );
}