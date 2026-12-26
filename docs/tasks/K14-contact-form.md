# K14 The contact form belongs to the keyboard

**Goal:** the fields, the live email and the send button look like parts of the keyboard, the form is simpler, and the
site shows only addresses that work today.

Reference: `docs/reference/form/index.html`, approved by the owner. Type in it, send it empty, send it filled.
The picture there stands for the live 3D key, which stays as it is. This file wins where they differ.

## Fields
- A text field is a **well**: the recess in the case that a key sits in. Grey, darker at the top edge, 14 px radius, at least
  54 px high. It lies in the surface; it must not look like a key.
- Hover: a little lighter. Focus: white, with a clear orange edge (3 px, thicker at the top) and an orange text cursor. The
  orange edge IS the focus indicator: **no black ring around fields** (the owner's wish). Keys keep their rings.
- Error: white with a dark orange edge and the message in words below, so focus and error differ by more than colour.
- Autofill keeps the look (browsers paint their own ground).
- Order: name and email side by side (one column on a phone), then the link, then the message. "optional" stands at the right
  of the label of the last two; the label of the link becomes "A link".
- Placeholders are examples, never the only label: "First name is fine", "you@company.com", "Your site, a Figma file, a
  document", "What is not working today, a date you have in mind, a budget".

## The email
- The preview becomes a dark display (`night` ground, light text) with an orange block as text cursor after the last line.
  The block blinks three times after a change and then stands still; never under reduced motion.

## Buttons
- One wide orange key over the whole form: "Send" at the left, a drawn Enter arrow at the right. While sending: "Sending", and it
  does not sink.
- Remove "Copy the email" and everything only it used (component, copy, styles, tests).
- Remove the second "Open in your email app" beside "Send". The message after a failed send keeps its two other ways.
- Without the Resend key the same wide key says "Open in your email app", as the fallback.
- "Or write to ..." stays below as plain text.
- After sending: the note becomes "Sent." in large type, with the sentence below. Focus moves to it as now.

## Addresses that work today
The domain asifzulfiqar.xyz is not registered yet (the owner buys it in the next weeks). Until then links and share pictures
point nowhere and email to it is lost.
- `site.url` becomes `https://asifzulfiqar.vercel.app` and `site.email` becomes `asifzulfiqar43@gmail.com`.
- Tests read both from `site` instead of repeating them, so the change back is two lines. Check canonical, `og:url` and `og:image` on `/` and
  on a case study.
- `docs/STATE.md`: rewrite the Resend steps for now: account with the inbox that receives briefs, `CONTACT_FROM` =
  `Website <onboarding@resend.dev>`, `CONTACT_TO` = the address of that Resend account (Resend's test sender delivers to no other).
  And a short list "When the domain is bought": the two lines in `site.ts`, the domain in Vercel, the domain in Resend, `CONTACT_FROM`.

## Keep
Bot field, checks in browser and server, no JavaScript version, the 3D key that presses while typing, values kept after a failure.

## Acceptance
- Both versions (with and without the key) at 1440 x 900, 1366 x 640, 768 x 1024, 390 x 844, 375 x 553 and 320 x 640: nothing cut, no sideways overflow, phone
  text in fields at least 16 px (Safari zooms in below that).
- Text and placeholders at least 4.5:1. The edges of a focused and of a wrong field at least 3:1 against what is around them.
- Colours only from `tokens.css`. axe has no violations. No layout shift while typing except the growing display. Initial JS for `/` does not grow.

## Verify
Pictures of the form empty, hovered, focused, filled, wrong, sending and sent, at 1440 x 900 and 390 x 844. `npm run test:e2e:send` too.
Update `docs/design.md` (wells, display) and `docs/content.md` (email). Next task: "Launch: SEO, Lighthouse, real phones".
