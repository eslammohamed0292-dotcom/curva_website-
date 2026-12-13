# CURVA: catalog website with admin dashboard

Next.js 14, Tailwind CSS and Supabase (database, image storage, admin login). Catalog with an Enquire button (email or WhatsApp), no checkout.

## 1. Create the database (10 minutes)
1. Create a free project at https://supabase.com.
2. Open **SQL Editor > New query**, paste all of `supabase/schema.sql`, click **Run**.
3. (Optional) Paste `supabase/seed-samples.sql` and run it to load 12 sample products so you can preview the design.
4. Open **Authentication > Users > Add user**. Enter your email and a strong password, tick "Auto confirm user".
5. Back in the SQL Editor, make that user an admin (replace the email):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
6. In **Authentication > Providers > Email**, turn **off** "Allow new users to sign up" so nobody else can create accounts.
7. Open **Project Settings > API** and copy the **Project URL** and the **anon public** key.

## 2. Run it on your computer
```bash
cp .env.example .env.local     # paste your URL and anon key
npm install
npm run dev                    # http://localhost:3000   admin: /admin
```

## 3. Publish online (Vercel, free)
1. Push this folder to a GitHub repository.
2. At https://vercel.com choose **Add New > Project**, import the repo.
3. Add the three environment variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your final address).
4. Click **Deploy**. Add your own domain under **Settings > Domains**.
5. In Supabase, go to **Authentication > URL Configuration** and set **Site URL** to your domain.

## 4. Using the dashboard (`/admin`)
- **Products:** add, edit, delete; upload several photos (resized automatically); prices, description, fabric, details, care, sizes, colors; flags for New arrival, Best seller, Show on homepage, and Live or draft.
- **Categories:** create, rename, reorder, add photos (homepage tiles), hide from menu.
- **Site settings:** hero image and text, promo banner, announcement bar, contact email and WhatsApp (power the Enquire button), social links, about page, currency.
- **Dashboard > Remove sample content** deletes every sample product and placeholder image in one click.
- Every save updates the live site immediately.

## Notes
- Only users in the `admins` table can change data; this is enforced by the database, not just the screens.
- The site is catalog-only. Online payments can be added later (for example Stripe Checkout) without changing the database.
- Sample images are simple drawings. Replace them with real photography from the dashboard.
