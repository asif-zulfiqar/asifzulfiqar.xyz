# 00 — Brief: positioning, audience, content rules

## Owner
Asif Zulfiqar, self-taught full-stack developer (MERN / Next.js), also builds WordPress/Elementor
sites, and works on conversational voice-AI products. Based in Lahore, Pakistan, working remote.
Domain: asifzulfiqar.xyz.

## What the site must do
Make a stranger (agency owner, founder, hiring manager, technical lead) conclude within 10
seconds: "this person ships real products, understands voice-AI systems, and cares about craft."
Then give them an easy way to start a conversation. The site itself is the strongest evidence, so
its engineering quality is part of the content.

## Positioning (confirm with owner before T05)
- Call him a **developer / full-stack engineer**, not a "freelancer" (freelancer lowers
  perceived price and seniority; he can still take freelance work).
- Proposed one-liner (owner to approve or rewrite): *"Full-stack developer building production
  web apps and voice-AI products."*
- Three service lanes (proposed): (1) Voice-AI & AI-agent web apps, (2) Full-stack web apps /
  dashboards / CRMs (Next.js, React, Node, MongoDB), (3) Business & e-commerce websites
  (WordPress/Elementor). Owner confirms order and wording.

## Audience and what each wants
- Agencies: reliability, speed, clean handoff, communication. Show process and shipped work.
- Founders: can you build the whole thing, can you talk to users, how fast. Show outcomes.
- Hiring managers/tech leads: code quality, architecture judgment. Link the repo of this site.

## Tone
Direct, specific, calm. First person. No buzzwords ("passionate", "synergy", "cutting-edge"),
no inflated claims, no "10x". Short sentences. Numbers only when real.

## Content integrity rules (non-negotiable)
1. **No invented facts.** Every number, client, tool, award or outcome comes from the owner. Each
   metric in `src/content` carries a `source` ("owner, 2026-12-20") so it can be audited.
2. **Anything unverifiable is cut**, not softened. "Trusted by 50 clients" with no proof is deleted.
3. **No client secrets or employer IP.** No screenshots, names, data, flows or code from private
   client or employer work unless the owner confirms written permission. His employment contract
   requires written disclosure of outside work and has IP and confidentiality clauses: he must
   check it before publishing anything that touches current-employer work. Safe default: build
   case studies from his own products, personal projects, and projects he has clear rights to.
4. **Case studies are honest.** Problem, his role, what he decided, what he built, what went wrong,
   result (only real numbers), what he would do differently. Failures and trade-offs are credible.
5. **Placeholders are loud.** Anything not supplied is marked `draft: true` and blocked from
   production output.

## Out of scope for v1
Blog/CMS, newsletter, authentication, a backend, analytics beyond one privacy-friendly option,
i18n, a persistent cross-route 3D canvas, an AI chat on the site.

## Success criteria
- Lighthouse/axe/CWV targets in `quality-bar.md` met on a production build.
- Four published case studies, each complete and truthful.
- Passes a cold review by a senior engineer reading the repo (README, docs, tests, CI).
- Submitted to Awwwards only after launch review (outcome not promised).
