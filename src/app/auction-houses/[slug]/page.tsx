import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const house = await prisma.auctionHouse.findUnique({ where: { slug } });
  if (!house) return { title: "Not Found" };
  return { title: house.name };
}

export default async function AuctionHouseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const house = await prisma.auctionHouse.findUnique({
    where: { slug },
    include: {
      auctions: {
        include: { _count: { select: { results: true } } },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!house) notFound();

  const upcoming = house.auctions.filter((a) => a.isUpcoming);
  const past = house.auctions.filter((a) => !a.isUpcoming);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/auction-houses"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        &larr; Back to Auction Houses
      </Link>

      <div className="mt-6">
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          {house.name}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {[house.city, house.province, house.country]
            .filter(Boolean)
            .join(", ")}
        </p>
        {house.website && (
          <a
            href={house.website}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm text-primary hover:underline"
          >
            {house.website}
          </a>
        )}
        {house.description && (
          <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
            {house.description}
          </p>
        )}
      </div>

      {upcoming.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold">Upcoming Auctions</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {upcoming.map((auction) => (
              <Card key={auction.id}>
                <CardContent className="p-5">
                  <h3 className="font-semibold">{auction.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(auction.date).toLocaleDateString("en-CA", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <Badge variant="outline" className="mt-2">
                    {auction._count.results} lots
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">Past Auctions</h2>
        <div className="mt-6 space-y-3">
          {past.map((auction) => (
            <Link
              key={auction.id}
              href={`/auctions/${auction.id}`}
              className="flex items-center justify-between rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
            >
              <div>
                <p className="font-semibold">{auction.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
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
