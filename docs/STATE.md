# State (replace this file at the end of every task)

- **Last updated:** 2026-12-27, after K16 and a new title, text and picture for the shared link of the homepage.
- **Next task:** "Launch: Lighthouse, e2e once, real phones". It updates the e2e suite and runs it once.
- **E2e specs that K16 made out of date** (read, not run):
  - `smoke.spec.ts`: homepage title and description, share title and description (now different from them), `og:image:alt`. `homeSearch` in
    `src/content/search.ts` has the texts. The share image is now `/share/asif-portrait.jpg`, and `/opengraph-image` is gone.
  - `case.spec.ts`: titles (`searchTitle`, one has 61 characters, the limit is 65), share image `/share/<slug>.jpg` of type `image/jpeg`.
  - Missing, to write: `robots.txt`, `sitemap.xml`, one JSON-LD script per page, a 404 has `noindex` and no "index".
- **Owner, after the K16 push:** test the live homepage and one case study in Google's Rich Results Test, and send yourself a link in
  WhatsApp. Search Console: put its code in `site.googleVerification` and push, then submit `/sitemap.xml`.
- **E2e specs that K15 made out of date** (read, not run; tasks no longer touch e2e, see rule 6 in `CLAUDE.md`):
  - `shell.spec.ts`: the footer block (large name, list and order of the links); the Tab order at the end is now "Email me", "Upwork",
    "LinkedIn", "GitHub", "Back to top", one stop more than the loop of 56 and "Back to top" has its name in `aria-label`, not in its text.
  - `footer-time.spec.ts`: the time is the `aria-label` of `#local-time [role=img]`, not text. A tick changes attributes only, so the
    observers must watch `aria-label`. The boxes measured in "nothing moves" are gone.
  - `about.spec.ts`: the counts are "40+" and "50+", with new labels.
  - `work.spec.ts`: "text, line, focus ring and keycap edges follow the panel" reads a shadow of the tools, which have none now.
  - Check too: `keys.spec.ts` (the footer has keys now, and a hidden one), `contact*.spec.ts` (30 px more under the form from 821 px),
    `case.spec.ts` (the "Next case study" link ends 84 to 108 px above the footer).
  - Missing, to write: the footer (sizes, "Back to top", rolling digits), selection colours, the scroll bar.
- **CI:** a push runs only the `check` job. The `e2e` job starts by hand: Actions, CI, "Run workflow".
- **Check on phones after the K15 push:** scroll to the footer: the arrow key rises in above it and covers nothing, the digits roll
  smoothly, a tap on the arrow goes to the top. In Safari on a computer look at the scroll bar, in Firefox too.
- **Check on the iPhone SE after the K13 push** (Safari could not be tested here):
  1. Services, stack and Process are all pinned, and the stack shows the 3D keyboard.
  2. Scroll slowly through each one, down and up, so that Safari's bars hide and return: nothing jumps, no text changes size,
     and the group or panel does not change by itself.
  3. Scroll fast through each one: it passes, and the next section comes in cleanly.
  4. Stack: one normal flick shows the next group. "Websites" stays as long as the others.
  5. Tap each key at the bottom: it lands on its group or panel.
- **Check on phones after the K12 push:** scroll slowly through Services and Process, so that the address bar hides and
  returns: the stage must stay pinned and the row must not jump. Then swipe a card sideways, and tap its orange key.
- **Check on phones after the K11 push:** tap a question and a form choice. The key must go down and no key may keep
  a hover look. Safari could not be tested here.
- **Check on the iPhone after the K14 push** (Safari could not be tested here): tap a field, the page must not zoom in; let Safari
  fill in name and email, the fields must keep their look; the focus edge is orange and there is no other ring.
- **Owner: to switch on sending** (until then the form opens the visitor's email app, which works):
  1. Create a Resend account with the inbox that shall receive briefs, and an API key that can only send.
  2. In Vercel, Project settings, Environment Variables, Production: set `RESEND_API_KEY`, `CONTACT_FROM` =
     `Website <onboarding@resend.dev>` and `CONTACT_TO` = the address of that Resend account. Resend's test sender delivers to no
     other address. Never set `RESEND_API_URL`.
  3. Redeploy. The choice is made at build time, so the old build keeps "Open in your email app".
  4. Send yourself one brief from the live site, and reply to it, to check that `reply_to` is the visitor.
- **When the domain is bought:**
  1. `src/content/site.ts`: `url` = `https://asifzulfiqar.xyz`, `email` = `hello@asifzulfiqar.xyz` (an inbox that works). Tests read both.
     Correct the address in `docs/content.md`.
  2. Add the domain to the Vercel project, and redirect the vercel.app address to it (Vercel, Domains).
  3. Verify the domain in Resend (it gives DNS records to add).
  4. Set `CONTACT_FROM` in Vercel to a sender on it, for example `Website <form@asifzulfiqar.xyz>`, and redeploy.
  5. Add the domain in Search Console, submit the sitemap, and refresh the link in LinkedIn's Post Inspector.
- **Check on real phones after the K06 push:** scroll slowly through the stack on one iPhone and one Android
  phone, so that the address bar hides and returns. The section must stay pinned and not jump. Remove this
  item then.
- **Check on an iPhone after the K08 push:** open question 1, then question 3. The pressed button must not move on
  the screen. Safari could not be tested here.
- **Check on phones after the K09 push:** scroll through the contact section. The "Let's talk" key must stay in its
  place above the form, and typing in the form must press it when it is in view.

## What exists
- Keys: `keycap` in `globals.css`, with `keycap-small`, `keycap-hot`, `keycap-dark` (ADR-037, `docs/design.md`). Sizes are the
  variables `--key-side`, `--key-top`, `--key-base`, `--key-hover`, `--key-down`, `--key-radius`. `e2e/keys.spec.ts` tests them.
- Search: texts in `src/content/search.ts` and `caseStudies.ts`, `src/lib/pageMetadata.ts`, `src/lib/structuredData.ts` (`JsonLd`),
  `src/app/robots.ts`, `src/app/sitemap.ts` (ADR-042). A new page needs an entry in the sitemap. Change `updated` with a case study.
- Shell from K01: `SkipLink`, `SiteHeader`, `MobileMenu`, `SiteFooter`, metadata, Lenis.
- Hero (`src/components/hero/`, copy in `src/content/hero.ts`): rotating word with Pause, two keycap
  links, and a "Let's talk" link that shows only on keyboard focus (the 3D key cannot take focus).
- Keyboard (`src/components/keyboard/`): `KeyboardCanvas` is mounted once in `page.tsx`, before the
  sections. `keyboardSession.ts` creates and destroys it, `keyboardController.ts` ties it to scroll,
  clicks and pointer, `keyboardControl.ts` has `pressKeys(labels)` for other components.
- The engine draws only while something moves (`src/lib/frameLoop.ts`, `keyMotion.ts`), compiles its
  shaders in the background (`keyboardWarmUp.ts`) and lowers its quality on slow devices
  (`renderQuality.ts`). `handle.ready` resolves when the first frame is drawn. A new handle method
  that changes the picture must call `wake()`.
- A section shows the keyboard with `data-keyboard="hero" | "stack" | "contact"` and no ground. All
  others need an opaque ground and `relative z-1`. `peer-data-[status=live]:` tells a section that
  the keyboard is running; the stack uses it to keep its night ground without one.
- `jumpToSection(id)` in `src/components/motion/sectionJump.ts` scrolls with Lenis or natively. It first
  tells Lenis the real position, because Lenis hears of a native scroll one event late.
- `Sideways` (`src/components/sideways/`, `src/lib/sidewaysLayout.ts`, variant `pinned-side`, ADR-038): one pinned screen, a track that
  the scroll moves, and keys. Services and Process pass the heading and the `li` panels as server nodes, and the panel width.
- Services (`src/components/services/`, copy in `src/content/services.ts`): `ServiceCard`. The alt text of a picture is made from `keys`.
- Footer (`SiteFooter`): four keys and `LahoreTime`. `BackToTop` is its last child but stands above it, so what comes before the footer must
  leave at least 90 px free at the end. `WithFooter` shows it. `src/icons/logos.ts` holds the logos: import it in Server Components only.
- Selection: `select-on-hot` for orange grounds. Scroll bar: `slim-scrollbar`, on `html` and the sideways rows.
- Work (`src/components/work/`, copy in `src/content/work.ts`): intro and three `ProductPanel`s: Legacy
  Trivia, Arnio, Nimbu. The case study button shows when `caseStudy` is set. `GROUND` in `ProductPanel` sets
  `--on-panel` (text, line, focus ring), and on lilac `--key-edge` (walls of the white key).
- Case studies (`/work/legacy-trivia`, `/work/arnio`): page in `src/app/work/[slug]/`,
  components in `src/components/case/`, copy in `src/content/caseStudies.ts`. A new one needs an entry there,
  with its measured `nameWidth` and a share picture in `public/share/`. Only `AnswerFlow` (the five steps) is a Client Component.
- Links to other pages use `next/link`, so Back returns to the kept homepage. It stays in the document,
  hidden: tests must look for visible elements (`main:visible`). Read ADR-031 before adding motion.
- A panel is pinned by the `pinned` CSS variant; `usePinned` is the same condition in JavaScript
  (ADR-028). `LongPageMotion` and `ArnioMotion` hold the GSAP code and load when their panel comes near
  (`useNearScreen`). `LongPageScreens` takes its pictures as a prop and serves Legacy Trivia and Nimbu. Unpinned, it
  moves as it passes (`passingRange`); Arnio's buttons swap.
- `scrollToPosition(top)` in `sectionJump.ts` scrolls to a place that is not an element.
- `ToolList` (`src/components/ui/`): the tools of a project as small logos with names.
- Low windows: `low-side` and `low-stack` in `globals.css` tighten a pinned stage under 560 and 600 px (ADR-040).
  `e2e/small-phones.spec.ts` tests Safari's bars and the scroll for each stack group.
- Stack (`src/components/stack/`, copy in `src/content/stack.ts`): pinned by the `pinned-stack` CSS variant,
  the same condition as `STACK_PINNED_QUERY` in `src/lib/stackLayout.ts` (ADR-032). The scroll position is the
  only source of the current group (`useStackGroup`); buttons and keys only scroll. `showGroup` in
  `keyboardControl.ts` lights the row. Not pinned, it is a plain list on night and not a keyboard stage.
- The keyboard fits itself into `data-keyboard-room` (ADR-033). `StaticKeys` stand there if 3D cannot start.
- Large type: one letter spacing, `--type-tracking` in `tokens.css`.
- Process (`src/components/process/`, copy in `src/content/process.ts`): `StepArt` (four drawings) and `Cable` (ADR-039), both server
  nodes. `process` is not in `sectionIds`, which lists header targets.
- About (`src/components/about/`, copy in `src/content/about.ts`): a Server Component. It ends with the learning path.
- Questions (`src/components/faq/`, copy in `src/content/faq.ts`): `FaqList` is the only Client Component, the
  answers are server nodes. The `scripted` CSS variant makes the plain list into keycaps and a panel. From 861 px
  all answers share one grid cell, so the panel has one height. Rules: `src/lib/faqState.ts`.
- `keepInPlace(element, change)` in `sectionJump.ts` holds an element still while the page above it changes (ADR-034).
- `src/content/targets.ts`: where links in the copy go, shared by services and questions.
- Footer time: `LahoreTime` with `useVisibleSecond` ticks on the full second, only on screen and in a visible tab.
  At any other time it says "(UTC+5)". `RollingDigit` moves a strip of digits (ADR-041). Its width is fixed. `#local-time` is a link target.
- The portrait `public/about/asif.webp` can be replaced by another transparent 1200 x 1675 WebP without a code change.
  Then correct its description in `docs/design.md`.
- `public/share/` holds finished pictures: a new name or look means drawing them again (ADR-030). The homepage shares `asif-portrait.jpg`;
  `asif-1x1`, `asif-4x3` and `asif-16x9` are for structured data only. The 404 title is `person.nameAndRole`, not the share title.
- Contact (`src/components/contact/`, copy in `src/content/contact.ts`): `Contact` is a Server Component that decides
  at build time, with `canSendEmail(process.env)`, whether the form sends (ADR-035). `ContactForm` is the only Client
  Component. Fields are `well`s, the email stands on a `lit-display` (both in `globals.css`);
  the email is written by `composeBrief` in `src/lib/brief.ts`, the same rules on both sides. Sending:
  `sendBriefAction` calls `sendBrief` in `src/lib/sendBrief.ts` (Resend over `fetch`, 10 s limit, logs nothing). The
  bot field is `kb_hp_7f3`. There is one wide key. Without the Resend key it opens the visitor's email app. Without JavaScript the form
  posts to the action and still works.
- The "Let's talk" key fits itself into `data-contact-room` (`contactPose.ts`, ADR-036). A click on it goes through
  `listenForContactKey`. `StaticContactKey` stands there if 3D cannot start or JavaScript is off.
- `e2e/contactForm.ts` holds the layout check of the form, used by the specs of both builds.
- E2E: `npm run test:e2e` uses a build without the key, `npm run test:e2e:send` a second build with a fake key and the
  fake Resend in `e2e/fakeResend.mjs` (ports 3001 and 3002). Both write `.next`: never run them at the same time.
- Initial JS, gzip: 164.5 kB for `/` (limit 170, close), 149.3 kB for a case study, which never loads three.js.
  three.js and the engine: 135.7 kB, GSAP and Lenis: 50.4 kB, both loaded after hydration.
  Long class strings in Client Components count. The HTML of `/` grew from 26.6 to 41.5 kB gzip in K15: the logos are inline, and
  React sends them twice (markup and page data). K16 made it 44.6 kB (tags and structured data). Look at it in the Lighthouse run.

## Known issues
- Accepted by the owner: antialiasing stays on, so the oldest laptop (Intel HD 5500, 1440 x 900) runs
  at about 42 fps while the keyboard moves, at the lowest quality step. Do not reopen this.
- The quality steps start after the first moment of rest, so a pointer that never stops delays them.
- The e2e test "is live, hidden from assistive tech" can pass its 90 s limit on the owner's laptop, where
  3D is drawn in software. It did so before K03 too, and passes on a retry (CI allows two).
- On Windows only: opening `/work/Arnio` (wrong capitals) with `next start` makes `/work/arnio` a 404 after a
  restart, until the next build. The disk ignores case and Next caches both in one file.
- "links land on their targets" (services) and "largest paint" (case study, 390 px) each failed once in a full
  local run and passed every time alone. Cause not proven; probably load on the laptop. One failure there
  makes Playwright skip all 3D specs: run them with `--project=webgl --no-deps`.
- In the full K14 run with 4 workers two phone tests of `sideways.spec.ts` failed ("survives a resize and Back", "#services: from the
  header"), and passed 5 of 5 times alone. Cause not proven; probably load.
- Lighthouse has not been run yet.
- Vitest fails from a lowercase `d:\` working directory. Run it from `D:\`.
- Under reduced motion, header links are handled by Next, which scrolls but does not move focus to
  the section (Lenis does when motion is allowed).
- `src/lib/cx.ts` and `motion/useClosestSection.ts` are unused until later tasks.
- The form has no rate limit (it would need storage). Only the bot field, the server checks and Resend's own account
  limits stand in the way of a flood. Accepted by the owner for now.
- In e2e tests, wait until `html` has no `lenis-scrolling` class before `window.scrollTo`: Lenis takes back a scroll
  made by a script while it glides.
- Playwright treats `aria-disabled="true"` as disabled: `click()` waits for it. Use `click({ force: true })` to test a
  second click while sending.
- On the loaded laptop a build can pass Playwright's 240 s webServer limit. Then build, start the server yourself and
  run the tests: they reuse it outside CI. On Windows, stopping the shell can leave `next start` running: check the port.
