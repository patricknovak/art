import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold sm:text-4xl">
        About ArtIndex
      </h1>

      <div className="mt-8 space-y-6 text-muted-foreground leading-relaxed">
        <p>
          ArtIndex is an open-source platform for tracking art auction results,
          artist market trends, and upcoming sales. Our goal is to make art
          market data accessible to everyone &mdash; collectors, investors,
          researchers, and art enthusiasts alike.
        </p>

        <p>
          While commercial platforms like Artprice, Artnet, and MutualArt offer
          comprehensive databases behind subscription paywalls, ArtIndex
          provides a free, community-driven alternative focused on transparency
          and accessibility.
        </p>

        <Card className="my-8">
          <CardContent className="p-6">
            <h2 className="font-serif text-xl font-bold text-foreground">
              What We Track
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="mt-1 block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Artist Profiles</strong>{" "}
                  &mdash; Biographies, styles, notable works, and career
                  timelines
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Auction Results</strong>{" "}
                  &mdash; Hammer prices, estimates, lot details, and sale
                  outcomes
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Market Analytics</strong>{" "}
                  &mdash; Price trends, averages, medians, and sell-through
                  rates
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Upcoming Auctions</strong>{" "}
                  &mdash; Announced lots with estimates from major auction houses
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <h2 className="font-serif text-xl font-bold text-foreground">
          Data Sources
        </h2>
        <p>
          All auction data is sourced from publicly available auction records,
          published catalogs, and post-sale results from major auction houses.
          We do not scrape private databases. Our data is manually curated and
          verified for accuracy.
        </p>

        <h2 className="font-serif text-xl font-bold text-foreground">
          Open Source
        </h2>
        <p>
          ArtIndex is released under the MIT License. The entire codebase,
          including the database schema, seed data, and application code, is
          available on GitHub. We welcome contributions from developers, art
          historians, and data enthusiasts.
        </p>

        <h2 className="font-serif text-xl font-bold text-foreground">
          Currently Tracking
        </h2>
        <p>
          We are starting with a focused set of Canadian artists &mdash;
          including Ted Harrison and Lawren Harris &mdash; with plans to expand
          to additional artists and international markets. If you would like to
          contribute data for an artist, please open an issue or pull request on
          GitHub.
        </p>
      </div>
    </div>
  );
}
