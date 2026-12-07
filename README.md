# ZEXORA PERFUME — Luxury E-Commerce Experience (Pakistan / PKR)

*Discover Your Signature Scent.*  
Website crafted by **Hizbullah Khalifa**.

## Architecture & Tech Stack
- **Framework**: Next.js App Router + TypeScript + Tailwind CSS
- **Animations**: Framer Motion
- **Database & ORM**: PostgreSQL + Prisma ORM (`prisma/schema.prisma`)
- **Currency & Market**: Pakistani Rupees (`PKR`), localized for Pakistan (Men, Women, Exclusive Luxury, Signature Fragrances, Best Sellers, New Arrivals, Gift Collection)
- **Authentication**: Signed HTTP-only JWT sessions (`jose`) + `bcryptjs` password hashing
- **Media Storage**: Cloudinary cloud integration (`CLOUDINARY_*` env vars) with persistent local storage fallback (`/api/media/[filename]`)

## Quick Local Start
`npm run dev` automatically verifies that local PostgreSQL (`prisma dev`) is running on port `51214`, pushes & seeds the database if empty, and starts Next.js:
```bash
npm install
npm run dev
```
Open:
- Storefront: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin` (`admin@zexora.com` / `ZexoraAdmin2026!`)

## Pushing to GitHub
1. Confirm you are inside the `zexora-perfume` folder (which has its own isolated Git repository and `.gitignore` protecting `.env` secrets):
   ```bash
   git status
   ```
2. Add your GitHub repository remote and push:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/zexora-perfume.git
   git push -u origin main
   ```

## Production Deployment (Vercel + Neon / Supabase PostgreSQL)
1. Provision a PostgreSQL database (Neon, Supabase, or Railway).
2. Configure Environment Variables in Vercel:
   - `DATABASE_URL` = your production PostgreSQL connection string
   - `AUTH_SECRET` = strong random 64-character secret
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.com`
   - Optional Cloudinary variables: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
3. After first deploy, push schema and seed once from your machine against the production `DATABASE_URL`:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
