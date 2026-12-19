# Licensing

Checked on 2026-12-11 before any content was written.

## Policy

- **Wizards of the Coast Fan Content Policy** — https://company.wizards.com/en/legal/fancontentpolicy
  (accessed 2026-12-11; the page says "Last Updated: November 15, 2017"; the FAQ is on the same page).
  robots.txt: https://company.wizards.com/robots.txt, checked 2026-12-11 — allowed: `User-agent: *` with an empty
  `Disallow:`, no rule for ClaudeBot or any other AI agent and no `ai-train` signal. This policy page is the only
  page the site's editors fetched; the setting sources are books cited by title (data/sources.ts), not fetched.
- **Forgotten Realms Wiki** (Fandom) — https://forgottenrealms.fandom.com/robots.txt, checked 2026-12-11:
  unreadable (HTTP 403, an automated-client challenge). Not bypassed and not used: the wiki was listed as a source in
  the first version but no claim cited it; it is removed from data/sources.ts and is not to be fetched.

Key terms (short quotes):

- Use: "You can use Wizards’ IP (except for the restrictions listed in #3) to make Fan Content that you share with
  the community for free."
- Free access: "You can’t require payments, surveys, downloads, subscriptions, or email registration to access your
  Fan Content;" and "You can’t sell or license your Fan Content to any third parties for any type of compensation."
- Marks: "Don’t use Wizards’ logos and trademarks." The FAQ: "You cannot incorporate Wizards patents, game mechanics"
  … "without our prior written permission."
- Notices: "Don’t mess with the legal notices in our stuff." Video and music: "Don’t use Wizards’ Video or Music in
  your Fan Content."
- Required notice, in full: "[Title of your Fan Content] is unofficial Fan Content permitted under the Fan Content
  Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast.
  ©Wizards of the Coast LLC."
- AI: the policy page contains no clause on AI, artificial intelligence, generative AI or machine-generated content
  (the whole page was searched). A web search found no newer Wizards policy on AI in fan content; reports of AI rules
  concern Wizards' own products (Magic art, D&D publications), and a claimed 2026 "Policy Document v3.2.1" appears only
  on low-quality aggregator sites and could not be confirmed on any Wizards page. Not treated as binding here; to be
  rechecked before deployment.

**Conclusion:** permitted. The repository is public. Nothing in the policy forbids this kind of site or AI-assisted
fan writing; the About page discloses that entries were drafted with AI writing tools and checked by the editors.

## How the site complies

- Every page footer carries the required notice with the site's title ("Atlas of Toril is unofficial Fan Content
  permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property
  of Wizards of the Coast. ©Wizards of the Coast LLC."), in English and Chinese.
- Free: no payment, registration, survey, download or subscription; no advertising, sponsorship or donations; nothing
  is sold. (The policy would allow ads and sponsorship; the site takes none.)
- No Wizards logos, trademarks used as branding, official art, maps, fonts, video or music are hosted. The site's name
  is descriptive ("Atlas of Toril"), the icon is an original drawing.
- No game mechanics: no stat blocks, rules text, spells, alignments or challenge ratings (scripts/import-drafts.ts
  rejects drafts with rules vocabulary).
- The map is original: coastlines, borders and positions were written by the editors as coordinates from published
  descriptions (data/geography.ts); nothing was traced or digitised from an official map image.
- Entries are written in the editors' own words; no passage is copied from a book or wiki. Sources are cited by title.
- Setting lore (editorial claims), the editors' drawing (illustrative claims) and assumptions such as Toril's radius
  and Faerûn's placement on the globe are labelled separately on every entry.

## Other material

- Orbcraft (upstream GitHub release tarball; version in `package.json` and `bun.lock`) — the WorldOfOrbcraft library.
- Fonts: system fonts only.
