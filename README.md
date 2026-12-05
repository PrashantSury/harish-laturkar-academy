This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3011](http://localhost:3011) with your browser to see the result.

The homepage is in `src/app/page.tsx`.

## Lecture library

Enable **YouTube Data API v3** in Google Cloud and add a server-side API key to `.env.local` before starting Next.js.

```dotenv
YOUTUBE_API_KEY=your_youtube_data_api_key
# Optional academy WhatsApp group invite
WHATSAPP_DOUBT_GROUP_URL=https://chat.whatsapp.com/yourInviteCode
```

Open `/lectures` for the latest 50 upload entries and the channel's playlists. YouTube data revalidates hourly. Watch pages surface direct HTTPS PDF links from the video description when available. Otherwise, the notes button opens a prefilled WhatsApp request. The group button requests an invite over WhatsApp when a group URL is absent.

## Supabase study tools

1. Run `supabase/migrations/202612030001_academy.sql` in your Supabase SQL Editor or apply it with the Supabase CLI to a linked project. It creates the three tables, their row-level policies, and a PDF-only `study-materials` bucket.
2. Add the project settings to `.env.local` and restart Next.js. The legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` can be used in place of the publishable key.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   ```

3. Create the teacher in **Authentication → Users** with a confirmed email and a password. In the SQL Editor, grant the role to that user's UUID and sign in again to obtain updated claims.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"teacher"}'::jsonb
   where id = 'replace-with-the-teacher-user-uuid'::uuid;
   ```

Use `/admin` to upload public PDFs up to 4 MiB, publish bilingual quizzes and maintain Zoom batch details. Students use `/study-material` and `/online-test` without accounts. Practice quizzes expose answer keys with their public quiz data for instant scoring. Zoom details are protected by teacher-only database policies.

The quiz editor saves `questions_json` as an object with `duration_minutes` and a `questions` array. Each question has `prompt`, four `options`, a zero-based `correct_index`, and an `explanation`. Prompts, options, and explanations each use `{ "mr": "...", "en": "..." }`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Playlists and previous year papers

The Lectures page groups channel playlists by class and subject. It uses the seeded playlist links if YouTube is unavailable. The embedded YouTube playlist menu remains available in that mode even when episode metadata and counts cannot be loaded.

Apply `supabase/migrations/20261205_pyq_papers.sql` after the academy migrations. It adds 16 sample papers to `/pyq`. The teacher can attach official PDFs in the admin dashboard. A paper without an uploaded PDF opens a printable bilingual practice sheet that can be saved as PDF from the browser.

## Automated tests

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
npx playwright install chromium
npx playwright test
```

Playwright builds into `.next-e2e` and runs a separate production server on port 3125. The suite supplies fake YouTube and Supabase responses to the server and intercepts browser requests for the video player and enrollment handoff. It uses no real API credentials and sends no WhatsApp messages.

## Live classes and deployment

Apply `supabase/migrations/202612030002_live_enrollment.sql` after the study tools migration. In the teacher dashboard, enter each batch's timing and Marathi and English syllabus coverage and mark it active to make it appear on `/live-classes`. Enrollment requests are saved in `student_leads` before the student is sent to WhatsApp.

See the [deployment checklist](DEPLOYMENT.md) for GitHub, environment variables, a Vercel custom domain, and release verification.
