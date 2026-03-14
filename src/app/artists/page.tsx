import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCompactCurrency } from "@/lib/currency";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Artists" };

export default async function ArtistsPage() {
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold sm:text-4xl">Artists</h1>
      <p className="mt-2 text-muted-foreground">
        Browse artists and explore their auction histories
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {artists.map((artist) => {
          const styles: string[] = artist.styles
            ? JSON.parse(artist.styles)
            : [];
          const latestIndex = artist.priceIndices[0];
          return (
            <Link key={artist.id} href={`/artists/${artist.slug}`}>
              <Card className="group h-full transition-all hover:shadow-lg hover:border-primary/20">
                <CardHeader>
                  <CardTitle className="font-serif text-lg group-hover:text-primary transition-colors">
                    {artist.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {artist.nationality}
                    {artist.birthYear &&
                      ` (${artist.birthYear}\u2013${artist.deathYear || ""})`}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1.5">
                    {styles.slice(0, 4).map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {artist._count.artworks} works
                    </span>
                    {latestIndex && (
                      <span className="font-mono font-semibold">
                        Avg {formatCompactCurrency(latestIndex.averagePrice)}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
