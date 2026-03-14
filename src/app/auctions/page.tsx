import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/currency";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata = { title: "Auctions" };

export default async function AuctionsPage() {
  const upcomingAuctions = await prisma.auction.findMany({
    where: { isUpcoming: true },
    include: {
      auctionHouse: true,
      results: { include: { artwork: { include: { artist: true } } } },
    },
    orderBy: { date: "asc" },
  });

  const pastAuctions = await prisma.auction.findMany({
    where: { isUpcoming: false },
    include: {
      auctionHouse: true,
      _count: { select: { results: true } },
    },
    orderBy: { date: "desc" },
    take: 20,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Upcoming */}
      <section>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Upcoming Auctions
        </h1>
        <p className="mt-2 text-muted-foreground">
          Announced sales featuring tracked artists
        </p>

        {upcomingAuctions.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center py-16 text-center">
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
            <p className="text-muted-foreground">
              No upcoming auctions currently announced. Check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingAuctions.map((auction) => {
              const daysUntil = Math.ceil(
                (new Date(auction.date).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24)
              );
              return (
                <Card key={auction.id}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{auction.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {auction.auctionHouse.name}
                        </p>
                      </div>
                      {daysUntil > 0 && (
                        <Badge variant="secondary">
                          {daysUntil}d
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 text-sm">
                      {new Date(auction.date).toLocaleDateString("en-CA", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    {auction.results.length > 0 && (
                      <>
                        <Separator className="my-3" />
                        <p className="text-xs text-muted-foreground mb-2">
                          {auction.results.length} lot
                          {auction.results.length !== 1 ? "s" : ""} from tracked
                          artists:
                        </p>
                        <div className="space-y-2">
                          {auction.results.slice(0, 3).map((r) => (
                            <div
                              key={r.id}
                              className="flex justify-between text-sm"
                            >
                              <span className="truncate">
                                {r.artwork.title}
                              </span>
                              {r.estimateLow && r.estimateHigh && (
                                <span className="ml-2 shrink-0 font-mono text-xs text-muted-foreground">
                                  {formatCurrency(r.estimateLow)}&ndash;
                                  {formatCurrency(r.estimateHigh)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Auctions */}
      <section className="mt-16">
        <h2 className="font-serif text-2xl font-bold">Past Auctions</h2>
        <p className="mt-2 text-muted-foreground">
          Recent sales with tracked results
        </p>

        <div className="mt-6 space-y-3">
          {pastAuctions.map((auction) => (
            <Link
              key={auction.id}
              href={`/auctions/${auction.id}`}
              className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
            >
              <div>
                <p className="font-semibold">{auction.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {auction.auctionHouse.name} &mdash;{" "}
                  {new Date(auction.date).toLocaleDateString("en-CA", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <Badge variant="outline">{auction._count.results} lots</Badge>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
