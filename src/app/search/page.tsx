import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/currency";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const query = sp.q?.trim() || "";

  let artists: Awaited<ReturnType<typeof prisma.artist.findMany>> = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let artworks: any[] = [];

  if (query) {
    artists = await prisma.artist.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { nationality: { contains: query } },
        ],
      },
      take: 10,
    });

    artworks = await prisma.auctionResult.findMany({
      where: {
        artwork: {
          title: { contains: query },
        },
        sold: true,
      },
      include: {
        artwork: { include: { artist: true } },
        auction: { include: { auctionHouse: true } },
      },
      orderBy: { auction: { date: "desc" } },
      take: 20,
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold">Search</h1>

      <form className="mt-6" action="/search" method="GET">
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            name="q"
            defaultValue={query}
            placeholder="Search artists, artworks, titles..."
            className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-4 text-base outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>
      </form>

      {query && (
        <div className="mt-8 space-y-10">
          {/* Artists */}
          {artists.length > 0 && (
            <section>
              <h2 className="font-serif text-xl font-bold">
                Artists ({artists.length})
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {artists.map((artist) => (
                  <Link key={artist.id} href={`/artists/${artist.slug}`}>
                    <Card className="h-full transition-colors hover:bg-muted/50">
                      <CardContent className="p-4">
                        <p className="font-semibold">{artist.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {artist.nationality}
                          {artist.birthYear &&
                            ` (${artist.birthYear}\u2013${artist.deathYear || ""})`}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Artwork Results */}
          {artworks.length > 0 && (
            <section>
              <h2 className="font-serif text-xl font-bold">
                Auction Results ({artworks.length})
              </h2>
              <div className="mt-4 space-y-3">
                {artworks.map((result) => (
                  <Link
                    key={result.id}
                    href={`/artists/${result.artwork.artist.slug}/results`}
                    className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">
                        {result.artwork.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {result.artwork.artist.name} &mdash;{" "}
                        {result.artwork.medium}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {result.auction.auctionHouse.name},{" "}
                        {new Date(result.auction.date).toLocaleDateString(
                          "en-CA",
                          { month: "short", year: "numeric" }
                        )}
                      </p>
                    </div>
                    <div className="ml-4 text-right shrink-0">
                      <p className="font-mono font-bold text-primary">
                        {formatCurrency(result.hammerPrice, result.currency)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {artists.length === 0 && artworks.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              No results found for &ldquo;{query}&rdquo;
            </p>
          )}
        </div>
      )}

      {!query && (
        <p className="mt-8 text-center text-muted-foreground">
          Enter a search term to find artists and artworks
        </p>
      )}
    </div>
  );
}
