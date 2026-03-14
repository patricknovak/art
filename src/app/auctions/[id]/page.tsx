import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatCompactCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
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
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auction = await prisma.auction.findUnique({
    where: { id },
    include: { auctionHouse: true },
  });
  if (!auction) return { title: "Not Found" };
  return { title: `${auction.title} \u2014 ${auction.auctionHouse.name}` };
}

export default async function AuctionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auction = await prisma.auction.findUnique({
    where: { id },
    include: {
      auctionHouse: true,
      results: {
        include: { artwork: { include: { artist: true } } },
        orderBy: { lotNumber: "asc" },
      },
    },
  });

  if (!auction) notFound();

  const soldCount = auction.results.filter((r) => r.sold).length;
  const totalHammer = auction.results
    .filter((r) => r.sold && r.hammerPrice)
    .reduce((sum, r) => sum + (r.hammerPrice || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href="/auctions"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Back to Auctions
        </Link>
        <h1 className="mt-4 font-serif text-2xl font-bold sm:text-3xl">
          {auction.title}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {auction.auctionHouse.name} &mdash;{" "}
          {new Date(auction.date).toLocaleDateString("en-CA", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        <div className="mt-4 flex gap-4 text-sm">
          <span>
            <strong>{auction.results.length}</strong> lots
          </span>
          <span>
            <strong>{soldCount}</strong> sold
          </span>
          <span>
            Total: <strong>{formatCompactCurrency(totalHammer)}</strong>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[60px]">Lot</TableHead>
              <TableHead>Artist</TableHead>
              <TableHead className="min-w-[200px]">Title</TableHead>
              <TableHead>Medium</TableHead>
              <TableHead className="text-right">Estimate</TableHead>
              <TableHead className="text-right">Hammer</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {auction.results.map((result) => (
              <TableRow key={result.id} className="hover:bg-muted/30">
                <TableCell className="font-mono text-sm">
                  {result.lotNumber}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/artists/${result.artwork.artist.slug}`}
                    className="text-sm font-medium hover:text-primary hover:underline"
                  >
                    {result.artwork.artist.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <p className="font-semibold">{result.artwork.title}</p>
                  {result.artwork.yearCreated && (
                    <p className="text-xs text-muted-foreground">
                      {result.artwork.yearCreated}
                    </p>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {result.artwork.medium}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-muted-foreground">
                  {result.estimateLow && result.estimateHigh
                    ? `${formatCompactCurrency(result.estimateLow)}\u2013${formatCompactCurrency(result.estimateHigh)}`
                    : "\u2014"}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-bold">
                  {result.sold
                    ? formatCurrency(result.hammerPrice, result.currency)
                    : "\u2014"}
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
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
