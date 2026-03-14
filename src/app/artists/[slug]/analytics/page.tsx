import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatCompactCurrency } from "@/lib/currency";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { PriceHistoryChart } from "@/components/analytics/PriceHistoryChart";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) return { title: "Not Found" };
  return { title: `${artist.name} \u2014 Market Analytics` };
}

export default async function ArtistAnalyticsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) notFound();

  const allIndices = await prisma.priceIndex.findMany({
    where: { artistId: artist.id, mediumCategory: "All" },
    orderBy: { year: "asc" },
  });

  const mediumIndices = await prisma.priceIndex.findMany({
    where: { artistId: artist.id, mediumCategory: { not: "All" } },
    orderBy: { year: "desc" },
  });

  // Group medium indices by mediumCategory for the latest year only
  const latestMediumData: Record<
    string,
    { averagePrice: number; totalSales: number; highestSale: number }
  > = {};
  for (const idx of mediumIndices) {
    if (idx.mediumCategory && !latestMediumData[idx.mediumCategory]) {
      latestMediumData[idx.mediumCategory] = {
        averagePrice: idx.averagePrice,
        totalSales: idx.totalSales,
        highestSale: idx.highestSale,
      };
    }
  }

  const agg = await prisma.auctionResult.aggregate({
    where: { artwork: { artistId: artist.id }, sold: true },
    _max: { hammerPrice: true },
    _min: { hammerPrice: true },
    _avg: { hammerPrice: true },
    _sum: { hammerPrice: true },
    _count: true,
  });

  const chartData = allIndices.map((idx) => ({
    year: idx.year,
    average: Math.round(idx.averagePrice),
    median: Math.round(idx.medianPrice),
    highest: Math.round(idx.highestSale),
    sales: idx.totalSales,
  }));

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-br from-primary/5 via-background to-gallery-warm">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            {artist.name}
          </h1>
          <p className="mt-1 text-muted-foreground">Market Analytics</p>
          <div className="mt-4 flex gap-2 overflow-x-auto">
            <Link href={`/artists/${slug}`}>
              <Button variant="outline" size="sm">Overview</Button>
            </Link>
            <Link href={`/artists/${slug}/results`}>
              <Button variant="outline" size="sm">Auction Results</Button>
            </Link>
            <Link href={`/artists/${slug}/analytics`}>
              <Button variant="default" size="sm">Analytics</Button>
            </Link>
            <Link href={`/artists/${slug}/upcoming`}>
              <Button variant="outline" size="sm">Upcoming</Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* All-time stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Total Sales</p>
              <p className="mt-1 font-mono text-2xl font-bold">{agg._count}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Total Volume</p>
              <p className="mt-1 font-mono text-2xl font-bold">
                {formatCompactCurrency(agg._sum.hammerPrice)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Record Price</p>
              <p className="mt-1 font-mono text-2xl font-bold">
                {formatCompactCurrency(agg._max.hammerPrice)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Average Price</p>
              <p className="mt-1 font-mono text-2xl font-bold">
                {formatCompactCurrency(agg._avg.hammerPrice)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Price History Chart */}
        {chartData.length > 0 && (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-bold">
              Price History
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Average and median prices by year (CAD)
            </p>
            <div className="mt-6">
              <PriceHistoryChart data={chartData} />
            </div>
          </section>
        )}

        {/* Price by Medium */}
        {Object.keys(latestMediumData).length > 0 && (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-bold">
              Price by Medium
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Latest year breakdown
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(latestMediumData).map(([medium, data]) => (
                <Card key={medium}>
                  <CardContent className="p-5">
                    <h3 className="font-semibold">{medium}</h3>
                    <Separator className="my-3" />
                    <dl className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <dt className="text-muted-foreground">Avg Price</dt>
                        <dd className="font-mono font-semibold">
                          {formatCurrency(data.averagePrice)}
                        </dd>
                      </div>
                      <div className="flex justify-between text-sm">
                        <dt className="text-muted-foreground">Highest</dt>
                        <dd className="font-mono font-semibold">
                          {formatCurrency(data.highestSale)}
                        </dd>
                      </div>
                      <div className="flex justify-between text-sm">
                        <dt className="text-muted-foreground">Sales</dt>
                        <dd className="font-mono font-semibold">
                          {data.totalSales}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
