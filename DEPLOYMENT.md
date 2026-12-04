# Deployment checklist

## 1. Prepare the repository

- [ ] From the academy project directory, run `git rev-parse --show-toplevel` and confirm the repository root is the academy project. Inspect `git status --short` and `git remote -v` before staging.
- [ ] Use Node.js 22.x locally and in Vercel. Run the checks below. Run the production build with access to Google Fonts for the Inter and Noto Sans Devanagari assets.
- [ ] Check that `.env.local`, API keys, teacher credentials, and exported student data are outside the commit. Stage reviewed source files, the npm lockfile, and both Supabase migrations. [GitHub import instructions](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

```sh
npm ci
npm run lint
npx tsc --noEmit
npm run build
```

- [ ] Commit the reviewed changes. For a new remote, create an empty GitHub repository and run the commands below. If `origin` already points to the correct repository, keep it and push the intended branch. Replace `main` if your production branch uses another name.

```sh
git diff --cached
git commit -m "Prepare Harish Laturkar Academy for deployment"
git remote add origin https://github.com/YOUR-OWNER/YOUR-REPOSITORY.git
git push -u origin main
```

## 2. Set up Supabase and YouTube

- [ ] Apply the SQL migrations in timestamp order in the Supabase SQL Editor, or apply them once through the linked Supabase CLI migration workflow. On an existing project where the first migration is already applied, apply only the second migration. Verify the tables, PDF bucket, and access policies before deploying the app.
- [ ] Create or confirm the teacher user and grant the teacher role as described in the [README](README.md#supabase-study-tools). Use that account to publish at least one active batch with Marathi and English syllabus coverage. Review enrollment records under `student_leads` through authorized Supabase access.
- [ ] Enable YouTube Data API v3 in Google Cloud. Create a key restricted to that API, and confirm the academy uploads and playlists are accessible.
- [ ] Put the values below in `.env.local` for local work. Add them to the matching Vercel environments before deployment. Use a separate Supabase project or database for Preview if preview users will submit forms. Redeploy after changing environment values. [Vercel environment variables](https://vercel.com/docs/environment-variables)

| Variable | Production value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project HTTPS URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key. Alternatively use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `YOUTUBE_API_KEY` | Server-side YouTube Data API v3 key |
| `SITE_URL` | Canonical HTTPS origin, such as `https://academy.example.com`, with no route. Set in Production. |
| `WHATSAPP_DOUBT_GROUP_URL` | Optional WhatsApp invite for lecture watch pages |

## 3. Deploy with Vercel

- [ ] Import the GitHub repository into Vercel. Choose **Next.js**, the directory containing `package.json`, and the intended production branch. Keep the default Next.js build and output settings, and keep Vercel system environment variables exposed so the app can recognize Preview deployments. [Vercel GitHub deployments](https://vercel.com/docs/git/vercel-for-github)
- [ ] Deploy a Preview and verify the workflows below before promoting the release. Confirm that Preview returns `Disallow: /` at `/robots.txt` and public pages have `noindex`.
- [ ] Add the custom domain in the Vercel project’s **Domains** settings. Use the exact DNS records Vercel displays at your DNS provider. Add both apex and `www` if needed, and redirect the alternate host to the chosen canonical host. Wait for verification and HTTPS. Set Production `SITE_URL` to the canonical HTTPS origin and redeploy. [Vercel custom domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)

## 4. Verify the production release

- [ ] Open the production site on a phone. Check the Marathi/English toggle, navigation, and the live batch card timing and syllabus.
- [ ] In a test batch or staging project, submit an enrollment as a parent. Verify the Supabase lead exists, a repeat submission creates a single lead, and the WhatsApp handoff opens a prefilled message for `+917666632210`. Check that an inactive batch cannot be enrolled in.
- [ ] Check that signed-out users are redirected from `/admin`, that the teacher can edit batches or publish a test PDF and quiz, and that public responses contain neither Zoom access details nor student leads.
- [ ] Test a lecture embed and a PDF download. Start a quiz and confirm the score and answer explanations when the timer expires.
- [ ] Verify HTTPS, the canonical tags, the Open Graph image, `/robots.txt`, and `/sitemap.xml` on the custom domain. Confirm sitemap URLs use the production host and exclude admin routes. Verify the domain in Google Search Console and submit the sitemap. [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [ ] Keep the last successful Vercel deployment available for rollback. Review the migration history and backups before reverting database changes.