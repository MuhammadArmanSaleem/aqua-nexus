# AquaNexus • Paani Alert
Karachi residents can record leaks, flooding and water shortages, request tankers, and follow a case by ID. A demo operator can prioritize and update cases. Created for CodeStorm Karachi.

## Run
Use Node 22 or 24 and npm. Run `npm ci` then `npm run dev`. Open http://localhost:3000. For a standalone manual demo open public/AquaNexus.html in Chrome. For production run `npm run lint`, `npm run build`, then `npm start`.

## Demo
1. Report a flooded road in Nazimabad. Copy the ID and refresh.
2. Select Map and filter by Flooding. Check the new report and open count.
3. Mark it Assigned under Response. Find the ID under Track.
4. Request a tanker in Gulshan. Check the separate tracking ID.
5. Resolve the first case under Response. Confirm its status and reduced open count.

## Implementation and limits
Next.js App Router and TypeScript serve a standalone HTML/CSS/JavaScript client. Browser localStorage keeps fictional demo cases on one device and origin. The operator is simulated with no login. No live dispatch, sensors, external alerts, or municipal integration. Use fictional data only.

Map positions are schematic. Open reports change counts, not simulated risk scores. Rank uses 40% wetness, 35% paving and 25% drainage constraints on illustrative scales. The runoff coefficient is 0.05 + 0.9 × paved fraction. The scenario uses 50 mm rain across 10,000 m². Example detention volume adds 20% to runoff, rounded up. These numbers are neither measured recovery nor engineering designs.

## Optional Gemini
For a local server demo put GEMINI_API_KEY and optionally GEMINI_MODEL in .env.local and restart. The API route sends complaint text to Google only on explicit suggestion, or the selected zone for a plain-language explanation. Field choices are limited to known options. Review manually. No image input. The client computes the figures. Without credentials the manual workflow works. Keep keys out of Git. Leave credentials unset on public deployments until access controls and rate limits are added.
