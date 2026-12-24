# AquaNexus

AquaNexus is a Karachi-focused civic water and rain problem reporting platform built for the Saylani Mass IT hackathon track:

> **Paani Alert – Water and Rain**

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

## Scope note

The hackathon MVP uses controlled demo data so the complete product journey can be demonstrated reliably. A production version would connect reports, locations, images, notifications and tanker dispatch to a secure backend with role-based access.



## Standalone end-to-end demo

Open [public/AquaNexus.html](public/AquaNexus.html) locally in Chrome or visit /AquaNexus.html on the running Next.js server. This separate demo stores cases in this browser only. Submit a report, filter the map, update the case under Response, look it up under Track and request a tanker. No real dispatch or sensor data. The schematic map shows open cases alongside simulated risk scores and illustrative basin capacity, not measured water recovery.

Optional local AI demo: set GEMINI_API_KEY and optionally GEMINI_MODEL in .env.local and restart Next.js. Use fictional input. Suggestions send the message to Gemini. Explanations send the zone. Manual entry works without credentials. Leave keys unset on public instances until access and rate controls are added.
