import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

interface ArtistData {
  slug: string;
  name: string;
  birthYear?: number;
  deathYear?: number;
  nationality?: string;
  biography?: string;
  styles?: string[];
  mediums?: string[];
  notableWorks?: {
    title: string;
    year?: number | string;
    medium?: string;
    significance?: string;
  }[];
}

interface AuctionResultData {
  auctionHouseSlug: string;
  auctionTitle: string;
  auctionDate: string;
  title: string;
  medium?: string;
  dimensions?: string;
  yearCreated?: string;
  lotNumber?: string;
  estimateLow?: number;
  estimateHigh?: number;
  hammerPrice?: number | null;
  currency?: string;
  sold: boolean;
}

interface AuctionHouseData {
  slug: string;
  name: string;
  city?: string;
  province?: string;
  country?: string;
  website?: string;
  description?: string;
}

function loadJson<T>(filePath: string): T {
  const raw = fs.readFileSync(path.join(__dirname, filePath), "utf-8");
  return JSON.parse(raw) as T;
}

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.watchlist.deleteMany();
  await prisma.priceIndex.deleteMany();
  await prisma.auctionResult.deleteMany();
  await prisma.notableWork.deleteMany();
  await prisma.artwork.deleteMany();
  await prisma.auction.deleteMany();
  await prisma.auctionHouse.deleteMany();
  await prisma.artist.deleteMany();

  // Seed auction houses
  const housesData = loadJson<AuctionHouseData[]>(
    "seed-data/auction-houses/auction-houses.json"
  );
  const houseMap: Record<string, string> = {};
  for (const h of housesData) {
    const house = await prisma.auctionHouse.create({
      data: {
        slug: h.slug,
        name: h.name,
        city: h.city,
        province: h.province,
        country: h.country,
        website: h.website,
        description: h.description,
      },
    });
    houseMap[h.slug] = house.id;
  }
  console.log(`  Created ${housesData.length} auction houses`);

  // Seed artists
  const artistFiles = ["ted-harrison.json", "lawren-harris.json"];
  const artistMap: Record<string, string> = {};

  for (const file of artistFiles) {
    const data = loadJson<ArtistData>(`seed-data/artists/${file}`);
    const artist = await prisma.artist.create({
      data: {
        slug: data.slug,
        name: data.name,
        birthYear: data.birthYear,
        deathYear: data.deathYear,
        nationality: data.nationality,
        biography: data.biography,
        styles: data.styles ? JSON.stringify(data.styles) : null,
        mediums: data.mediums ? JSON.stringify(data.mediums) : null,
      },
    });
    artistMap[data.slug] = artist.id;

    // Create notable works
    if (data.notableWorks) {
      for (let i = 0; i < data.notableWorks.length; i++) {
        const nw = data.notableWorks[i];
        await prisma.notableWork.create({
          data: {
            artistId: artist.id,
            title: nw.title,
            year: nw.year?.toString(),
            medium: nw.medium,
            significance: nw.significance,
            sortOrder: i,
          },
        });
      }
    }
    console.log(`  Created artist: ${data.name}`);
  }

  // Seed auction results
  const resultFiles = [
    "ted-harrison-results.json",
    "lawren-harris-results.json",
  ];

  // Track auctions to avoid duplicates
  const auctionMap: Record<string, string> = {};

  for (const file of resultFiles) {
    const results = loadJson<AuctionResultData[]>(
      `seed-data/auction-results/${file}`
    );
    const artistSlug = file.replace("-results.json", "");
    const artistId = artistMap[artistSlug];

    for (const r of results) {
      // Create or get auction
      const auctionKey = `${r.auctionHouseSlug}|${r.auctionTitle}|${r.auctionDate}`;
      let auctionId = auctionMap[auctionKey];

      if (!auctionId) {
        const houseId = houseMap[r.auctionHouseSlug];
        if (!houseId) {
          console.warn(`  Unknown auction house: ${r.auctionHouseSlug}, skipping`);
          continue;
        }
        const auctionDate = new Date(r.auctionDate);
        const auction = await prisma.auction.create({
          data: {
            auctionHouseId: houseId,
            title: r.auctionTitle,
            date: auctionDate,
            isUpcoming: auctionDate > new Date(),
          },
        });
        auctionId = auction.id;
        auctionMap[auctionKey] = auctionId;
      }

      // Create artwork
      const artwork = await prisma.artwork.create({
        data: {
          title: r.title,
          artistId,
          medium: r.medium,
          dimensions: r.dimensions,
          yearCreated: r.yearCreated,
        },
      });

      // Create auction result
      await prisma.auctionResult.create({
        data: {
          artworkId: artwork.id,
          auctionId,
          lotNumber: r.lotNumber,
          estimateLow: r.estimateLow,
          estimateHigh: r.estimateHigh,
          hammerPrice: r.sold ? r.hammerPrice : null,
          currency: r.currency || "CAD",
          sold: r.sold,
          priceWithPremium: r.sold && r.hammerPrice
            ? Math.round(r.hammerPrice * 1.2)
            : null,
        },
      });
    }
    console.log(`  Loaded ${results.length} results from ${file}`);
  }

  // Compute price indices
  console.log("  Computing price indices...");
  const allArtists = await prisma.artist.findMany();

  for (const artist of allArtists) {
    const results = await prisma.auctionResult.findMany({
      where: { artwork: { artistId: artist.id }, sold: true },
      include: { artwork: true, auction: true },
    });

    // Group by year
    const byYear: Record<number, number[]> = {};
    const byYearMedium: Record<string, number[]> = {};

    for (const r of results) {
      if (!r.hammerPrice) continue;
      const year = new Date(r.auction.date).getFullYear();

      if (!byYear[year]) byYear[year] = [];
      byYear[year].push(r.hammerPrice);

      // Group by medium category
      const medium = r.artwork.medium || "Unknown";
      // Simplify medium to category
      let category = "Other";
      const ml = medium.toLowerCase();
      if (ml.includes("acrylic")) category = "Acrylic";
      else if (ml.includes("oil")) category = "Oil";
      else if (
        ml.includes("print") ||
        ml.includes("lithograph") ||
        ml.includes("silk screen") ||
        ml.includes("serigraph")
      )
        category = "Print";
      else if (
        ml.includes("graphite") ||
        ml.includes("pencil") ||
        ml.includes("paper")
      )
        category = "Works on Paper";

      const ymKey = `${year}|${category}`;
      if (!byYearMedium[ymKey]) byYearMedium[ymKey] = [];
      byYearMedium[ymKey].push(r.hammerPrice);
    }

    // Create "All" indices per year
    for (const [yearStr, prices] of Object.entries(byYear)) {
      const year = parseInt(yearStr);
      const sorted = [...prices].sort((a, b) => a - b);
      const median =
        sorted.length % 2 === 0
          ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
          : sorted[Math.floor(sorted.length / 2)];

      await prisma.priceIndex.create({
        data: {
          artistId: artist.id,
          year,
          mediumCategory: "All",
          averagePrice: prices.reduce((a, b) => a + b, 0) / prices.length,
          medianPrice: median,
          totalSales: prices.length,
          totalVolume: prices.reduce((a, b) => a + b, 0),
          highestSale: Math.max(...prices),
          lowestSale: Math.min(...prices),
        },
      });
    }

    // Create medium-specific indices per year
    for (const [key, prices] of Object.entries(byYearMedium)) {
      const [yearStr, category] = key.split("|");
      const year = parseInt(yearStr);
      const sorted = [...prices].sort((a, b) => a - b);
      const median =
        sorted.length % 2 === 0
          ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
          : sorted[Math.floor(sorted.length / 2)];

      await prisma.priceIndex.create({
        data: {
          artistId: artist.id,
          year,
          mediumCategory: category,
          averagePrice: prices.reduce((a, b) => a + b, 0) / prices.length,
          medianPrice: median,
          totalSales: prices.length,
          totalVolume: prices.reduce((a, b) => a + b, 0),
          highestSale: Math.max(...prices),
          lowestSale: Math.min(...prices),
        },
      });
    }

    console.log(
      `  Computed indices for ${artist.name}: ${Object.keys(byYear).length} years`
    );
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
