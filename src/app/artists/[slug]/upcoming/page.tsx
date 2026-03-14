import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/currency";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) return { title: "Not Found" };
  return { title: `${artist.name} \u2014 Upcoming Auctions` };
}

export default async function ArtistUpcomingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) notFound();

  const upcomingResults = await prisma.auctionResult.findMany({
    where: {
      artwork: { artistId: artist.id },
      auction: { isUpcoming: true },
    },
    include: {
      artwork: true,
      auction: { include: { auctionHouse: true } },
    },
    orderBy: { auction: { date: "asc" } },
  });

  return (
    <div>
      <section className="border-b border-border bg-gradient-to-br from-primary/5 via-background to-gallery-warm">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            {artist.name}
          </h1>
          <p className="mt-1 text-muted-foreground">Upcoming Auctions</p>
          <div className="mt-4 flex gap-2 overflow-x-auto">
            <Link href={`/artists/${slug}`}>
              <Button variant="outline" size="sm">Overview</Button>
            </Link>
            <Link href={`/artists/${slug}/results`}>
              <Button variant="outline" size="sm">Auction Results</Button>
            </Link>
            <Link href={`/artists/${slug}/analytics`}>
              <Button variant="outline" size="sm">Analytics</Button>
            </Link>
            <Link href={`/artists/${slug}/upcoming`}>
              <Button variant="default" size="sm">Upcoming</Button>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {upcomingResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="mb-4 h-16 w-16 text-muted-foreground/30"
            >
              <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
            <h2 className="font-serif text-xl font-bold">
              No upcoming auctions
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              There are currently no announced upcoming auction lots for{" "}
              {artist.name}. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingResults.map((result) => {
              const daysUntil = Math.ceil(
                (new Date(result.auction.date).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24)
              );
              return (
                <Card key={result.id} className="overflow-hidden">
                  <div className="flex h-40 items-center justify-center bg-muted">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="h-12 w-12 text-muted-foreground/30"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold">{result.artwork.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {result.artwork.medium}
                      {result.artwork.dimensions &&
                        ` \u2022 ${result.artwork.dimensions}`}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Estimate
                        </p>
                        <p className="font-mono text-sm font-semibold">
                          {result.estimateLow && result.estimateHigh
                            ? `${formatCurrency(result.estimateLow)}\u2013${formatCurrency(result.estimateHigh)}`
                            : "Estimate on request"}
                        </p>
                      </div>
                      {daysUntil > 0 && (
                        <Badge variant="secondary">
                          {daysUntil} day{daysUntil !== 1 ? "s" : ""}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-3 border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        {result.auction.auctionHouse.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(result.auction.date).toLocaleDateString(
                          "en-CA",
                          {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
