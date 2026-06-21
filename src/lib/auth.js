import jwt from "jsonwebtoken";

// Fungsi ini dipanggil di SETIAP API yang butuh user login
// Tugasnya: baca token dari header, cek valid atau engga
export function verifyToken(req) {
  // Header "Authorization" formatnya: "Bearer eyJhbGci..."
  const authHeader = req.headers.get("authorization");

  // Kalau ga ada header atau ga diawali "Bearer ", berarti ga ada token
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { error: "Token tidak ditemukan", status: 401 };
  }

  // Pisahin kata "Bearer" dari tokennya
  // "Bearer eyJhbGci..." → split(" ") → ["Bearer", "eyJhbGci..."]
  // [1] artinya ambil index ke-1, yaitu tokennya doang
  const token = authHeader.split(" ")[1];

  try {
    // jwt.verify mengecek apakah token ini valid dan belum expired
    // Kalau valid, dia balikin isi data yang disimpen waktu token dibuat
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return { user: decoded };
  } catch (err) {
    // Kalau token rusak/expired, jwt.verify bakal throw error
    return { error: "Token tidak valid atau sudah expired", status: 401 };
  }
}

// Fungsi tambahan khusus coffee shop: cek apakah user yang login adalah ADMIN
// Dipake nanti di API yang cuma boleh diakses admin (misal: kelola menu)
export function requireAdmin(user) {
  if (user.role !== "ADMIN") {
    return { error: "Akses ditolak, khusus admin", status: 403 };
  }
  return null; // null artinya lolos, ga ada error
}