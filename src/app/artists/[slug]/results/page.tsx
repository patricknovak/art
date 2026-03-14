import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatCompactCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) return { title: "Not Found" };
  return { title: `${artist.name} \u2014 Auction Results` };
}

export default async function ArtistResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ medium?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) notFound();

  const results = await prisma.auctionResult.findMany({
    where: {
      artwork: {
        artistId: artist.id,
        ...(sp.medium ? { medium: { contains: sp.medium } } : {}),
      },
    },
    include: {
      artwork: true,
      auction: { include: { auctionHouse: true } },
    },
    orderBy:
      sp.sort === "price-asc"
        ? { hammerPrice: "asc" }
        : sp.sort === "price-desc"
          ? { hammerPrice: "desc" }
          : { auction: { date: "desc" } },
  });

  const mediums = await prisma.artwork.findMany({
    where: { artistId: artist.id },
    select: { medium: true },
    distinct: ["medium"],
  });

  const uniqueMediums = mediums
    .map((m) => m.medium)
    .filter(Boolean) as string[];

  return (
    <div>
      {/* Hero bar */}
      <section className="border-b border-border bg-gradient-to-br from-primary/5 via-background to-gallery-warm">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="font-serif text-2xl font-bold sm:text-3xl">
            {artist.name}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Auction Results &mdash; {results.length} lots
          </p>
          <div className="mt-4 flex gap-2 overflow-x-auto">
            <Link href={`/artists/${slug}`}>
              <Button variant="outline" size="sm">
                Overview
              </Button>
            </Link>
            <Link href={`/artists/${slug}/results`}>
              <Button variant="default" size="sm">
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

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Filter:</span>
          <Link href={`/artists/${slug}/results`}>
            <Badge
              variant={!sp.medium ? "default" : "outline"}
              className="cursor-pointer"
            >
              All
            </Badge>
          </Link>
          {uniqueMediums.map((m) => (
            <Link
              key={m}
              href={`/artists/${slug}/results?medium=${encodeURIComponent(m)}`}
            >
              <Badge
                variant={sp.medium === m ? "default" : "outline"}
                className="cursor-pointer"
              >
                {m}
              </Badge>
            </Link>
          ))}
          <span className="ml-auto text-sm text-muted-foreground">Sort:</span>
          <Link href={`/artists/${slug}/results?sort=date${sp.medium ? `&medium=${sp.medium}` : ""}`}>
            <Badge
              variant={!sp.sort || sp.sort === "date" ? "default" : "outline"}
              className="cursor-pointer"
            >
              Date
            </Badge>
          </Link>
          <Link href={`/artists/${slug}/results?sort=price-desc${sp.medium ? `&medium=${sp.medium}` : ""}`}>
            <Badge
              variant={sp.sort === "price-desc" ? "default" : "outline"}
              className="cursor-pointer"
            >
              Price High
            </Badge>
          </Link>
          <Link href={`/artists/${slug}/results?sort=price-asc${sp.medium ? `&medium=${sp.medium}` : ""}`}>
            <Badge
              variant={sp.sort === "price-asc" ? "default" : "outline"}
              className="cursor-pointer"
            >
              Price Low
            </Badge>
          </Link>
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="min-w-[200px]">Title</TableHead>
                <TableHead>Medium</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Auction House</TableHead>
                <TableHead className="text-right">Estimate</TableHead>
                <TableHead className="text-right">Hammer Price</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => {
                const aboveEstimate =
                  result.sold &&
                  result.hammerPrice &&
                  result.estimateHigh &&
                  result.hammerPrice > result.estimateHigh;
                const belowEstimate =
                  result.sold &&
                  result.hammerPrice &&
                  result.estimateLow &&
                  result.hammerPrice < result.estimateLow;

                return (
                  <TableRow key={result.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div>
                        <p className="font-semibold">
                          {result.artwork.title}
                        </p>
                        {result.artwork.yearCreated && (
                          <p className="text-xs text-muted-foreground">
                            {result.artwork.yearCreated}
                            {result.artwork.dimensions &&
                              ` \u2022 ${result.artwork.dimensions}`}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {result.artwork.medium}
                    </TableCell>
                    <TableCell className="text-sm whitespace-nowrap">
                      {new Date(result.auction.date).toLocaleDateString(
                        "en-CA",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {result.auction.auctionHouse.name}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm text-muted-foreground">
                      {result.estimateLow && result.estimateHigh
                        ? `${formatCompactCurrency(result.estimateLow)}\u2013${formatCompactCurrency(result.estimateHigh)}`
                        : "\u2014"}
                    </TableCell>
                    <TableCell className="text-right">
                      {result.sold ? (
                        <span
                          className={`font-mono text-sm font-bold ${aboveEstimate ? "text-success" : belowEstimate ? "text-destructive" : ""}`}
                        >
                          {formatCurrency(
                            result.hammerPrice,
                            result.currency
                          )}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          &mdash;
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {result.sold ? (
                        <Badge
                          variant="secondary"
                          className="bg-success/10 text-success text-xs"
                        >
                          Sold
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-destructive/10 text-destructive text-xs"
                        >
                          Passed
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
