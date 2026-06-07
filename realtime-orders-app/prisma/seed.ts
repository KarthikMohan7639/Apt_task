require("dotenv").config();

const { PrismaClient } = require("../generated/prisma");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data
  await prisma.order.deleteMany();

  // Create sample orders
  const order1 = await prisma.order.create({
    data: {
      customer_name: "John Doe",
      product_name: "Laptop",
      status: "pending",
    },
  });

  const order2 = await prisma.order.create({
    data: {
      customer_name: "Jane Smith",
      product_name: "Phone",
      status: "shipped",
    },
  });

  const order3 = await prisma.order.create({
    data: {
      customer_name: "Bob Johnson",
      product_name: "Tablet",
      status: "delivered",
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("Created orders:", { order1, order2, order3 });
}

main()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
