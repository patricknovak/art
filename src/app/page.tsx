import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCompactCurrency, formatCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const artists = await prisma.artist.findMany({
    include: {
      _count: { select: { artworks: true } },
      priceIndices: {
        where: { mediumCategory: "All" },
        orderBy: { year: "desc" },
        take: 1,
      },
    },
    orderBy: { name: "asc" },
  });

  const recentResults = await prisma.auctionResult.findMany({
    where: { sold: true },
    include: {
      artwork: { include: { artist: true } },
      auction: { include: { auctionHouse: true } },
    },
    orderBy: { auction: { date: "desc" } },
    take: 8,
  });

  const totalArtworks = await prisma.artwork.count();
  const totalResults = await prisma.auctionResult.count({
    where: { sold: true },
  });
  const totalArtists = await prisma.artist.count();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-gallery-warm">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Track Art Auctions,{" "}
              <span className="text-primary">Discover Value</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              An open-source platform for tracking art auction results, artist
              market trends, and upcoming sales. Built for collectors,
              investors, and art enthusiasts.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/artists">
                <Button size="lg" className="font-medium">
                  Browse Artists
                </Button>
              </Link>
              <Link href="/auctions">
                <Button size="lg" variant="outline" className="font-medium">
                  Upcoming Auctions
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-gallery-gold/10 blur-3xl" />
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-border px-4 sm:px-6 lg:px-8">
          <div className="py-6 text-center">
            <p className="font-mono text-2xl font-bold sm:text-3xl">
              {totalArtists}
            </p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Artists Tracked
            </p>
          </div>
          <div className="py-6 text-center">
            <p className="font-mono text-2xl font-bold sm:text-3xl">
              {totalArtworks}
            </p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Artworks
            </p>
          </div>
          <div className="py-6 text-center">
            <p className="font-mono text-2xl font-bold sm:text-3xl">
              {totalResults}
            </p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Auction Results
            </p>
          </div>
        </div>
      </section>

      {/* Featured Artists */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-bold sm:text-3xl">
              Featured Artists
            </h2>
            <p className="mt-2 text-muted-foreground">
              Explore auction histories and market analytics
            </p>
          </div>
          <Link
            href="/artists"
            className="hidden text-sm font-medium text-primary hover:underline sm:block"
          >
            View all artists &rarr;
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {artists.map((artist) => {
            const styles: string[] = artist.styles
              ? JSON.parse(artist.styles)
              : [];
            const latestIndex = artist.priceIndices[0];
            return (
              <Link key={artist.id} href={`/artists/${artist.slug}`}>
                <Card className="group h-full transition-all hover:shadow-lg hover:border-primary/20">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="font-serif text-xl group-hover:text-primary transition-colors">
                          {artist.name}
                        </CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {artist.nationality}
                          {artist.birthYear &&
                            ` (${artist.birthYear}\u2013${artist.deathYear || ""})`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Works tracked
                        </p>
                        <p className="font-mono text-lg font-semibold">
                          {artist._count.artworks}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {styles.slice(0, 3).map((style) => (
                        <Badge
                          key={style}
                          variant="secondary"
                          className="text-xs"
                        >
                          {style}
                        </Badge>
                      ))}
                    </div>
                    {latestIndex && (
                      <div className="mt-4 grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-3">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Avg Price
                          </p>
                          <p className="font-mono text-sm font-semibold">
                            {formatCompactCurrency(latestIndex.averagePrice)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Highest
                          </p>
                          <p className="font-mono text-sm font-semibold">
                            {formatCompactCurrency(latestIndex.highestSale)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Sales
                          </p>
                          <p className="font-mono text-sm font-semibold">
                            {latestIndex.totalSales}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Results */}
      <section className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            Recent Auction Results
          </h2>
          <p className="mt-2 text-muted-foreground">
            Latest sales from tracked artists
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentResults.map((result) => (
              <Link
                key={result.id}
                href={`/artists/${result.artwork.artist.slug}/results`}
              >
                <Card className="group h-full transition-all hover:shadow-md">
                  <CardContent className="p-4">
                    <div className="mb-3 flex h-32 items-center justify-center rounded-md bg-muted">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-12 w-12 text-muted-foreground/30"
                      >
                        <rect
                          width="18"
                          height="18"
                          x="3"
                          y="3"
                          rx="2"
                          ry="2"
                        />
                        <circle cx="9" cy="9" r="2" />
                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                      </svg>
                    </div>
                    <h3 className="line-clamp-1 text-sm font-semibold group-hover:text-primary transition-colors">
                      {result.artwork.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {result.artwork.artist.name}
                    </p>
                    <div className="mt-2 flex items-end justify-between">
                      <div>
                        <p className="font-mono text-base font-bold text-primary">
                          {formatCurrency(
                            result.hammerPrice,
                            result.currency
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {result.auction.auctionHouse.name.split(" ")[0]}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(result.auction.date).toLocaleDateString(
                          "en-CA",
                          { month: "short", year: "numeric" }
                        )}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
