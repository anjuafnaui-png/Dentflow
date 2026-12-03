# DentFlow + Supabase setup (sign-in and onboarding)

The app runs in demo mode until `config.js` is filled in. After these steps, sign-in and every onboarding step save to Supabase.

## What gets saved

| Onboarding step | Supabase |
|---|---|
| Sign in / Create account / Google / Forgot password | Supabase Auth |
| Role + email shown as **Locked** | `invites` → copied into `profiles` on sign-up (users can't change them) |
| 1 · Profile: name, mobile, photo | `profiles` + `avatars` storage bucket |
| 2 · Import patients: CSV | uploaded to `imports` bucket, rows added to `patients` (duplicates found by phone) |
| 2 · Excel / scans / Google Sheets link / "our team can move it" | `patient_imports` row with status `queued` for your team |
| 3 · Practice booking | `demo_bookings` (never touches real appointments) |
| Done | `profiles.onboarded_at` (next sign-in goes straight to the dashboard) |

Row Level Security is on for every table: a user only sees data from their own clinic.

## Steps

1. **Create the tables.** In Supabase, open **SQL Editor → New query**, paste all of `supabase/schema.sql`, and press **Run**.
2. **Add your clinic** (and optionally invite people). **Testing mode:** anyone who signs up joins the first clinic as Receptionist, so invites aren't required. Open `supabase/seed.sql` and change the clinic name and email. Paste it into a new query and press **Run**. Only invited emails get a clinic, a role and an email shown as Locked.
3. **Connect the app.** Go to **Project Settings → API** and copy the **Project URL** and the **anon public** key into `config.js`. Never use the `service_role` key in the app.
4. **Set the redirect URLs.** Go to **Authentication → URL Configuration**.
   - **Site URL**: `https://dentflow-mocha.vercel.app`
   - **Redirect URLs**: add `https://dentflow-mocha.vercel.app/**` and, for local testing, `http://localhost:3000/**`.
5. **Optional: Google sign-in.** Go to **Authentication → Providers → Google**, turn it on, and paste the Client ID and Secret from Google Cloud Console. In Google, the authorised redirect URI is `https://<your-project>.supabase.co/auth/v1/callback`.
6. **Optional: email confirmation.** **Authentication → Providers → Email → Confirm email** is on by default. New users must then click the link in their email before they can sign in.

## Try it

1. Open the app. The sign-in screen appears.
2. Click **Create account** using the invited email.
3. Confirm the email, then sign in.
4. Onboarding opens, showing your clinic name with the role and email locked.
5. Fill in the profile, then import a CSV, for example:
   ```csv
   Name,Phone,Age,Last visit
   Anjali Menon,9847012345,32,02/10/2026
   Rajesh Kumar,9876543210,45,
   ```
6. Check the result in **Table Editor → patients**.

## Making someone an admin

```sql
update public.profiles set role = 'Admin' where email = 'owner@yourclinic.com';
```
Run this in the SQL Editor; the trigger stops users promoting themselves from the app. Admins can add more rows to `invites`.
