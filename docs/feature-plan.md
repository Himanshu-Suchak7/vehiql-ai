# Vehiql feature plan

Build order: 1, 2, 5, 6, 7.

## 1. Performance specs
- Add optional fields to `Car`: engine, horsepower, torque (Nm), 0–100 km/h time, top speed, drivetrain (FWD, RWD, AWD, 4x4).
- Create the migration with `npm run db:migrate`.
- Admin add-car form: new inputs, prefilled by the existing AI photo step where it can, and checked by the admin.
- Show the specs on the car page and in compare. Add a drivetrain filter so the off-road segment can use 4x4.
- Done when a car saved with specs shows them in both places, and a car without them still renders.

## 2. Swipe gallery
- Full-screen viewer on the car page: swipe, pinch zoom, photo counter, close by swiping down.
- Uses the existing `images` array, so no database change.
- 360° view and engine sound come later, because they need new media for each car.

## 5. AI car advisor
- A chat sheet: the buyer describes budget and use, and Gemini answers with cars from our own inventory only.
- Rate limit it with Arcjet.
- Done when every suggested car links to a real listing, and "nothing matches" is said plainly.

## 6. Trade-in estimate
- Form: make, model, year, mileage, condition and photos.
- New `TradeIn` table. Photos go to Supabase storage.
- Gemini gives a price range, clearly labelled as an estimate. An admin reviews and replies.

## 7. Installable app
- The manifest exists. Add a service worker, an offline screen and an install prompt.
- Push notifications after that. They need VAPID keys.

## Open questions
- Should prices be in ₹ and distance in km? The app uses $ and miles today, so stored prices would need converting.
- Is the database in `.env.local` safe to migrate?
