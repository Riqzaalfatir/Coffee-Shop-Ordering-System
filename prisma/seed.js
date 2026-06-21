import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import "dotenv/config";

// Setup koneksi sama kayak di lib/prisma.js
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

// Data menu yang mau dimasukin ke database
const products = [
  {
    name: "Espresso",
    description: "Kopi hitam pekat, shot tunggal",
    price: 18000,
    category: "Coffee",
    stock: 50,
  },
  {
    name: "Cappuccino",
    description: "Espresso dengan susu berbusa lembut",
    price: 25000,
    category: "Coffee",
    stock: 50,
  },
  {
    name: "Caffe Latte",
    description: "Espresso dengan susu steamed yang creamy",
    price: 27000,
    category: "Coffee",
    stock: 50,
  },
  {
    name: "Matcha Latte",
    description: "Bubuk matcha premium dengan susu",
    price: 28000,
    category: "Non-Coffee",
    stock: 30,
  },
  {
    name: "Chocolate Frappe",
    description: "Coklat dingin diblender dengan es",
    price: 26000,
    category: "Non-Coffee",
    stock: 30,
  },
  {
    name: "Croissant",
    description: "Pastry mentega lapis renyah",
    price: 20000,
    category: "Snack",
    stock: 20,
  },
  {
    name: "Banana Bread",
    description: "Roti pisang lembut homemade",
    price: 18000,
    category: "Snack",
    stock: 20,
  },
];

// Fungsi utama yang dijalankan
async function main() {
  console.log("Mulai seeding data...");

  // Loop satu-satu, masukin tiap produk ke database
  for (const product of products) {
    await prisma.product.create({ data: product });
    console.log(`✓ Produk "${product.name}" berhasil ditambahkan`);
  }

  console.log("Seeding selesai!");
}

// Jalankan fungsi main, lalu tutup koneksi database
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });