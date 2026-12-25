[main ca1f56b] docs: standardize AquaNexus branding
 1 file changed, 5 insertions(+), 5 deletions(-)
# AquaNexus

AquaNexus is a Karachi-focused civic water and rain problem reporting platform built for the Saylani Mass IT hackathon track:

> **Water and Rain — Karachi civic response**

Residents can report water leakages, flooding, water shortages and other water-related problems, request water tankers, and track the progress of their complaints. A response dashboard helps teams prioritize and manage reports by location, urgency and status.

## Hackathon problem

Karachi communities face water shortages, leaking lines, rainwater flooding and limited access to timely support. AquaNexus brings reporting, tracking and response into one simple flow.

## MVP features

- Water leakage, flooding and water shortage reporting
- Water tanker requests
- Complaint and request status tracking
- Karachi alerts map with issue filters
- Admin response dashboard
- Demo-ready local data with a clear path to a persistent backend

## Judging criteria alignment

| Criterion | How AquaNexus addresses it |
| --- | --- |
| Problem understanding | Focuses on Karachi's water shortages, leakages, flooding and accessibility problems. |
| Innovation | Combines citizen reporting, location-based alerts, tanker requests and response prioritization. |
| Technical implementation | Uses a structured Next.js application with reusable components and typed demo data. |
| Real-world impact | Gives residents a practical reporting channel and response teams actionable information. |
| Presentation and demonstration | Demonstrates reporting, tracking, tanker requests and admin status updates end to end. |

## Product flow

```text
Citizen home -> Report / Request tanker -> Tracking ID -> Status tracking
             -> Karachi alerts map -> Admin dashboard -> Response update
```

## Technology

- Next.js App Router
- TypeScript
- Tailwind CSS
- Responsive web UI
- Demo data for the hackathon prototype

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build verification

```bash
npm run lint
npm run build
```

## Supabase setup

1. Create a Supabase project.
2. Open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `.env.example` to `.env.local`.
4. Add the project URL and anon key from Supabase Project Settings > API.
5. Create a staff user in Authentication > Users.
6. Add this user metadata to grant Response Center access:

```json
{ "role": "admin" }
```

Use `response_team` instead of `admin` for a response operator. Never expose a Supabase service-role key in the browser or in `NEXT_PUBLIC_*` variables.

## Vercel setup

Add the same two public variables in Vercel Project Settings > Environment Variables, then redeploy:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Scope note

The hackathon MVP uses controlled demo data so the complete product journey can be demonstrated reliably. A production version would connect reports, locations, images, notifications and tanker dispatch to a secure backend with role-based access.

