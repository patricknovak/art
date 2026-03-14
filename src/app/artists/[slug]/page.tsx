import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatCompactCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) return { title: "Artist Not Found" };
  return {
    title: artist.name,
    description: `Auction results and market analytics for ${artist.name}`,
  };
}

export default async function ArtistPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({
    where: { slug },
    include: {
      notableWorks: { orderBy: { sortOrder: "asc" } },
      priceIndices: {
        where: { mediumCategory: "All" },
        orderBy: { year: "desc" },
      },
      _count: { select: { artworks: true } },
    },
  });

  if (!artist) notFound();

  const recentResults = await prisma.auctionResult.findMany({
    where: { artwork: { artistId: artist.id }, sold: true },
    include: {
      artwork: true,
      auction: { include: { auctionHouse: true } },
    },
    orderBy: { auction: { date: "desc" } },
    take: 6,
  });

  const totalSold = await prisma.auctionResult.count({
    where: { artwork: { artistId: artist.id }, sold: true },
  });
  const totalUnsold = await prisma.auctionResult.count({
    where: { artwork: { artistId: artist.id }, sold: false },
  });

  const styles: string[] = artist.styles ? JSON.parse(artist.styles) : [];
  const mediums: string[] = artist.mediums ? JSON.parse(artist.mediums) : [];
  const latestIndex = artist.priceIndices[0];

  const allTimePrices = await prisma.auctionResult.aggregate({
    where: { artwork: { artistId: artist.id }, sold: true },
    _max: { hammerPrice: true },
    _min: { hammerPrice: true },
    _avg: { hammerPrice: true },
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-gallery-warm">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {styles.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs">
                    {s}
                  </Badge>
                ))}
              </div>
              <h1 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
                {artist.name}
              </h1>
              <p className="mt-2 text-lg text-muted-foreground">
                {artist.nationality}
                {artist.birthYear &&
                  ` (${artist.birthYear}\u2013${artist.deathYear || "present"})`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Works</p>
                  <p className="font-mono text-xl font-bold">
                    {artist._count.artworks}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Sold</p>
                  <p className="font-mono text-xl font-bold">{totalSold}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Record</p>
                  <p className="font-mono text-xl font-bold">
                    {formatCompactCurrency(allTimePrices._max.hammerPrice)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-xs text-muted-foreground">Average</p>
                  <p className="font-mono text-xl font-bold">
                    {formatCompactCurrency(allTimePrices._avg.hammerPrice)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sub-navigation */}
          <div className="mt-8 flex gap-2 overflow-x-auto">
            <Link href={`/artists/${slug}`}>
              <Button variant="default" size="sm">
                Overview
              </Button>
            </Link>
            <Link href={`/artists/${slug}/results`}>
              <Button variant="outline" size="sm">
                Auction Results
              </Button>
            </Link>
            <Link href={`/artists/${slug}/analytics`}>
              <Button variant="outline" size="sm">
                Analytics
              </Button>
            </Link>
            <Link href={`/artists/${slug}/upcoming`}>
              <Button variant="outline" size="sm">
                Upcoming
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Biography */}
            <section>
              <h2 className="font-serif text-2xl font-bold">Biography</h2>
              <div className="mt-4 space-y-4 text-muted-foreground leading-relaxed whitespace-pre-line">
                {artist.biography}
              </div>
            </section>

            {/* Notable Works */}
            {artist.notableWorks.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-2xl font-bold">
                  Notable Works
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {artist.notableWorks.map((work) => (
                    <Card key={work.id}>
                      <CardContent className="p-4">
                        <div className="mb-3 flex h-24 items-center justify-center rounded-md bg-muted">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="h-8 w-8 text-muted-foreground/30"
                          >
                            <rect
                              width="18"
                              height="18"
                              x="3"
                              y="3"
                              rx="2"
                            />
                            <circle cx="9" cy="9" r="2" />
                            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                          </svg>
                        </div>
                        <h3 className="font-semibold">{work.title}</h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {[work.year, work.medium]
                            .filter(Boolean)
                            .join(" \u2022 ")}
                        </p>
                        {work.significance && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            {work.significance}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Recent Results */}
            {recentResults.length > 0 && (
              <section className="mt-12">
                <div className="flex items-end justify-between">
                  <h2 className="font-serif text-2xl font-bold">
                    Recent Auction Results
                  </h2>
                  <Link
                    href={`/artists/${slug}/results`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View all &rarr;
                  </Link>
                </div>
                <div className="mt-6 space-y-3">
                  {recentResults.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">
                          {result.artwork.title}
                        </p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {result.artwork.medium}
                          {result.artwork.dimensions &&
                            ` \u2022 ${result.artwork.dimensions}`}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {result.auction.auctionHouse.name} &mdash;{" "}
                          {new Date(result.auction.date).toLocaleDateString(
                            "en-CA",
                            {
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>
                      <div className="ml-4 text-right shrink-0">
                        <p className="font-mono text-lg font-bold text-primary">
                          {formatCurrency(
                            result.hammerPrice,
                            result.currency
                          )}
                        </p>
                        {result.estimateLow && result.estimateHigh && (
                          <p className="text-xs text-muted-foreground">
                            Est.{" "}
                            {formatCompactCurrency(result.estimateLow)}&ndash;
                            {formatCompactCurrency(result.estimateHigh)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Market Summary */}
            {latestIndex && (
              <Card>
                <CardContent className="p-5">
                  <h3 className="font-serif text-lg font-bold">
                    Market Summary ({latestIndex.year})
                  </h3>
                  <Separator className="my-3" />
                  <dl className="space-y-3">
                    <div className="flex justify-between">
                      <dt className="text-sm text-muted-foreground">
                        Average Price
                      </dt>
                      <dd className="font-mono text-sm font-semibold">
                        {formatCurrency(latestIndex.averagePrice)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-muted-foreground">
                        Median Price
                      </dt>
                      <dd className="font-mono text-sm font-semibold">
                        {formatCurrency(latestIndex.medianPrice)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-muted-foreground">
                        Highest Sale
                      </dt>
                      <dd className="font-mono text-sm font-semibold">
                        {formatCurrency(latestIndex.highestSale)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-muted-foreground">
                        Total Sales
                      </dt>
                      <dd className="font-mono text-sm font-semibold">
                        {latestIndex.totalSales}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-muted-foreground">
                        Total Volume
                      </dt>
                      <dd className="font-mono text-sm font-semibold">
                        {formatCompactCurrency(latestIndex.totalVolume)}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            )}

            {/* Mediums */}
            {mediums.length > 0 && (
              <Card>
                <CardContent className="p-5">
                  <h3 className="font-serif text-lg font-bold">Mediums</h3>
                  <Separator className="my-3" />
                  <div className="flex flex-wrap gap-1.5">
                    {mediums.map((m) => (
                      <Badge key={m} variant="outline" className="text-xs">
                        {m}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Sell-through Rate */}
            <Card>
              <CardContent className="p-5">
                <h3 className="font-serif text-lg font-bold">
                  Sell-Through Rate
                </h3>
                <Separator className="my-3" />
                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${totalSold + totalUnsold > 0 ? (totalSold / (totalSold + totalUnsold)) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="font-mono text-sm font-semibold">
                    {totalSold + totalUnsold > 0
                      ? Math.round(
                          (totalSold / (totalSold + totalUnsold)) * 100
                        )
                      : 0}
                    %
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {totalSold} sold of {totalSold + totalUnsold} lots offered
                </p>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
