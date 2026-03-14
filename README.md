# ArtIndex

An open-source art auction tracking platform. Browse artist profiles, auction results, market analytics, and upcoming sales.

Currently tracking **Ted Harrison** and **Lawren Harris** with 80+ auction results across major Canadian auction houses.

## Features

- **Artist Profiles** — Biographies, styles, notable works, and career highlights
- **Auction Results** — Sortable, filterable tables of past sales with hammer prices and estimates
- **Market Analytics** — Price history charts, averages, medians, and sell-through rates
- **Upcoming Auctions** — Calendar of announced lots with estimates
- **Auction House Directory** — Profiles for Heffel, Waddington's, Cowley Abbott, Maynards, and more
- **Search** — Find artists and artworks across the database
- **Responsive Design** — Gallery-inspired UI that works on mobile, tablet, and desktop

## Quick Start

```bash
# Clone and install
git clone https://github.com/patricknovak/art.git
cd art
npm install

# Set up database
cp .env.example .env
npx prisma generate
npx prisma db push
npm run seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | SQLite (dev) / PostgreSQL (prod) |
| ORM | Prisma |
| Charts | Recharts |

## Project Structure

```
src/
├── app/                    # Next.js pages and API routes
│   ├── artists/            # Artist directory and profiles
│   ├── auctions/           # Auction listings
│   ├── auction-houses/     # Auction house directory
│   ├── search/             # Global search
│   └── about/              # About page
├── components/
│   ├── layout/             # Header, Footer
│   ├── analytics/          # Price charts
│   └── ui/                 # shadcn/ui components
└── lib/                    # Database client, utilities
prisma/
├── schema.prisma           # Database schema
├── seed.ts                 # Database seeding script
└── seed-data/              # JSON seed data files
```

## Adding New Artists

1. Create an artist JSON file in `prisma/seed-data/artists/`
2. Create auction results JSON in `prisma/seed-data/auction-results/`
3. Run `npm run seed` to reload the database

See existing files for the expected JSON format.

## Contributing

Contributions are welcome! You can help by:

- Adding auction data for new artists
- Improving the UI and analytics
- Adding new features (user accounts, watchlists, email alerts)
- Fixing bugs and improving documentation

## License

MIT
