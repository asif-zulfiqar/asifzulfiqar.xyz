# K09 Contact and brief form

**Goal:** a client writes to Asif in under a minute, even without knowing how to describe a project. The page
ends with the "Let's talk" key close up, and it presses while they fill in the form. The reference is
`#contact` and `#brief` in `docs/reference/keyboard-v2/`. This file wins where they differ.

## First: two FAQ texts (`src/content/faq.ts`)
- Lead: "Straight answers about price, code and how we would work together." Remove "Press one.", its field
  and the code that hid it without JavaScript.
- "What about the time difference?" Answer: "Your hours work for me." Detail: "I already work US hours from
  Lahore, day or night. Tell me your time zone and we pick a time that suits you." The link stays.

## Section
- `src/content/contact.ts`, `src/components/contact/`. Title and lead on opaque `ground`. Below them the
  stage: `data-keyboard="contact"`, transparent, at least 100svh. From 821 px the key is on the left and the
  form on the right. On smaller screens the key is above the form (about 45svh, not 58).
- The header links "Start a project" and all links to `#contact` land on the title.
- Without WebGL the left side shows one large still "Let's talk" keycap. Nothing may shift.
- The form is a white card with a hard edge. No blurred shadow.

## Form
1. "What are we building?" and "Where are you now?": radio keycaps, options as in the reference. "A role on
   your team" replaces the second question's sentence in the email, as there.
2. Your name, your email (required), a link (optional), "Anything else I should know?" (optional).
3. The finished email, shown as the visitor types. Subject and body come from one pure function in
   `src/lib/brief.ts`, used by the browser and the server.
4. "Send" is the main button. "Copy the email" and "Open in your email app" are plain links beside it. Below:
   "Or write to hello@asifzulfiqar.xyz".

Every change in the form presses the "Let's talk" key with `pressKeys`, at most twice a second. Clicking that
key moves focus to the first question.

## Sending
- A Server Action checks the fields again and builds the email itself. It never sends text that the browser
  claims is the finished email. It calls Resend's HTTP API with `fetch`: no new dependency.
- Environment, server only: `RESEND_API_KEY`, `CONTACT_FROM`, `CONTACT_TO`. Add `.env.example` with names only.
  The recipient is fixed. The visitor's address goes in `reply_to`, never in `from`. Plain text, no HTML.
- **Without a key** the site must work: "Send" is not shown and "Open in your email app" is the main button.
  The page stays static, so decide this at build time and say so in `.env.example`.
- Limits: length per field, line breaks removed from name and subject, a hidden field for bots, a timeout of
  10 s. Do not store or log messages, names or addresses.
- States: sending (button disabled, text "Sending"), sent, failed. "Sent. I read every message myself and will
  reply by email." On failure the text stays, with a clear sentence and the two other ways to write.
  Results are announced to screen readers and take focus only when they replace the form.
- No promise of a reply time.

## Without JavaScript
Fields, options and "Send" work as a normal form post, with the result on the page. The live email preview and
"Copy" are not shown.

## Acceptance
- Matches the reference's look at 1440 x 900, 1366 x 640, 820 x 1180, 390 x 844 and 320 x 640, no overflow.
- The keyboard never covers the form or the title, and stops drawing when it is hidden.
- Every field has a visible label, errors are in words beside their field and linked to it, controls are at
  least 44 px high, the right mobile keyboard opens and autofill works. axe has no violations in any state.
- What the visitor typed survives a failed send, and Back from a case study (ADR-031).
- No secret is in the browser code. Initial JS for `/` within 170 kB (it is 159.9 now). Say if it gets close.

## Tests
Unit: the email text for every option, limits, validation. The Server Action with a fake `fetch`: success,
refusal, timeout, bot, bad address. E2E: whole form by keyboard, both build modes, failure keeps the text,
copy, no JavaScript, 320 px, axe. With 3D: typing presses the key, a click on the key goes to the form.
Tests never call the real service.

## Verify
Screenshots beside the reference at the five sizes, in the states empty, filled, sent and failed. Update
`docs/STATE.md`: the steps the owner must do for sending, and "Launch: SEO, Lighthouse, real phones" as the
next task.
