import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Auction Houses" };

export default async function AuctionHousesPage() {
  const houses = await prisma.auctionHouse.findMany({
    include: { _count: { select: { auctions: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold sm:text-4xl">
        Auction Houses
      </h1>
      <p className="mt-2 text-muted-foreground">
        Directory of auction houses with tracked sales
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {houses.map((house) => (
          <Link key={house.id} href={`/auction-houses/${house.slug}`}>
            <Card className="group h-full transition-all hover:shadow-lg hover:border-primary/20">
              <CardHeader>
                <CardTitle className="font-serif text-lg group-hover:text-primary transition-colors">
                  {house.name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {[house.city, house.province, house.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {house.description}
                </p>
                <div className="mt-3">
                  <Badge variant="outline">
                    {house._count.auctions} auction
                    {house._count.auctions !== 1 ? "s" : ""}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
