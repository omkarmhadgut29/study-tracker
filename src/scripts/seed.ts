import "dotenv/config";
import { seedStarterData } from "@/services/seed.service";

async function main() {
  try {
    console.log("Seeding SDE-2 Prep & Knowledge Vault...");
    const result = await seedStarterData();
    console.log("Seed complete:", result);
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    process.exit(1);
  }
}

main();
