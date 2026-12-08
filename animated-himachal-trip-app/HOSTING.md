# Himachal Trip App – Simple Setup & Live Hosting

Only GitHub and Vercel (login with GitHub) are needed. No Google setup.

## 1. Face photos
1. Copy the 8 friends' face photos into the GitHub repo folder `public/photos/` (jpg/png).
   Name them simply, e.g. `pratik.jpg`, `rahul.jpg`.
2. They show up in the "Add yourself" picker after deploy.

## 2. Payment proofs
- Each payment is saved in the database as `Name_27.jpg` (27 is random 10–99).
- A one-time code is shown to the friend. They use name + code to unlock the plan.
- To download proofs as owner: `https://YOUR-DOMAIN/api/proof?key=YOUR_ADMIN_KEY`
  (list), and `...&file=Pratik_27.jpg` to download one file.

## 3. Database (Vercel Neon)
1. Push the code to GitHub (do NOT upload `.env`).
2. https://vercel.com → sign up with GitHub → **Add New Project** → import the repo.
3. In the project: **Storage → Create → Neon Postgres**. This sets `DATABASE_URL` automatically.
4. Add these **Environment Variables** and then **Deploy**:

| Name | Value |
|---|---|
| `UPI_ID` | your UPI ID (e.g. `name@upi`) |
| `UPI_NAME` | `Himachal Trip Fund` |
| `SESSION_SECRET` | any long random text |
| `ADMIN_KEY` | your secret for downloading proofs |

5. Create the tables once: copy the `DATABASE_URL` from Vercel into your local `.env`, then run `npx drizzle-kit push`.

## 4. Share
Send the Vercel link to your 8 friends.

## Changing photos later
Add/replace files in `public/photos/`, commit, and push. Vercel redeploys automatically.
