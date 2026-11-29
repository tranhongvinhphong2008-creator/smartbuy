# Supabase setup for SmartBuy

1. Create a Supabase project and choose a region close to your users.
2. Open **SQL Editor** in the Supabase dashboard.
3. Run `migrations/20261128000000_initial_schema.sql` once. It creates the tables, row-level security policies, sample products and vouchers, and the secure `place_order` database function.
4. Verify the seed data with:

   ```sql
   select count(*) from public.products;
   select count(*) from public.vouchers;
   ```

   The expected counts are 28 products and 6 vouchers.

5. In **Project Settings → API**, copy the project URL and publishable/anon key into `.env.local` using `.env.example` as a template. Restart the development server after adding them.
6. In **Authentication → URL Configuration**, set the production site URL and add your local and deployed site URLs to the redirect URL allowlist. Keep email confirmations enabled. In **Authentication → Email Templates → Confirm signup**, include `{{ .Token }}` in the message so users receive the six-digit code used by the in-app verification form. Users enter that code on `/dang-ky` or in the shopping-page signup dialog; a successful confirmation signs them in and continues to shopping.
7. To enable the AI assistant, add `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) to `.env.local`, then restart the development server. Add these server-side variables and the two public Supabase variables to the Vercel project for Production, Preview, and Development, then redeploy.

The website flow starts with the guide at `/`, continues to account creation/sign-in at `/dang-ky`, then sends the user to shopping at `/mua-sam`. The shopping UI loads products and vouchers from Supabase, uses Supabase Auth for accounts, submits orders through the transaction-safe `place_order` function, and sends chat requests through a server route. The OpenAI key is only read on the server and must not use a `NEXT_PUBLIC_` prefix. Until a reachable Supabase project is configured, the app displays sample data and disables login and checkout; the AI assistant also needs its server key.

OpenAI API usage may incur charges; set a usage limit in your provider account. Do not commit `.env.local`, expose a Supabase `service_role` key, or expose the OpenAI key in browser code. The migration has not been applied to a live project; run it in your own Supabase SQL Editor.
