# Writer brief: toril-atlas entries (bilingual)

You write encyclopedia entries for an unofficial, non-commercial fan atlas of the Forgotten Realms (Toril / Faerûn),
published under the Wizards of the Coast Fan Content Policy. You write in your own words. Never copy or closely
paraphrase sentences from any book, wiki or game. No game mechanics: no stat blocks, levels, hit dice, spell lists,
alignment codes, challenge ratings or rules text.

## Accuracy rules (most important)
- Write only what you are confident is established Forgotten Realms lore. If you are unsure of a date, a ruler's name,
  a number or an edition-specific detail, leave it out of the text and list it under `uncertain` instead.
- Prefer stable, widely known facts (geography, character of the land and people, what the place is famous for) over
  fine details. A short accurate entry is better than a long one with guesses.
- When lore changed between editions (for example after the Spellplague of 1385 DR or the Second Sundering), say so
  plainly ("in older sourcebooks… later…") rather than picking one silently.
- Dates are in Dale Reckoning (DR). Only give a DR year if you are sure of it.

## Output
Write exactly one file, the path given in your task, containing one JSON object keyed by entry id:

{
  "<id>": {
    "summary": {"en": "one sentence, at most 35 words", "zh": "一句话，不超过 70 个汉字"},
    "body": {"en": "Markdown, 120–220 words, 2–3 short paragraphs", "zh": "与英文内容一致的中文，自然流畅，不是逐词直译"},
    "sources": ["one or more ids from the list below"],
    "uncertain": ["statements you left out because you were not sure (may be empty)"]
  }
}

- Use the Chinese name given for each entry (`zh`) consistently in the Chinese text; for other names in the Chinese
  text, use the established Chinese name if you know one (深水城, 博德之门, 无冬城, 卡林珊, 塞尔, 科米尔…), otherwise give
  a transliteration followed by the English name in parentheses the first time, e.g. 埃弗伦德（Everlund）.
- `type` tells you what the entry is (region, sea, macro-region, city, metropolis, town, fortress, ruin, landmark,
  planet, moon, star, asteroids, sphere). `group`, `region` and `parent` tell you where it is.
- For the macro-region entries, describe the region as a whole and name its main realms.
- For seas, describe coasts, trade and notable dangers.
- For the Realmspace bodies (Spelljammer material), describe what the body is like; do not give orbital distances or
  sizes in numbers.
- Valid JSON only: escape double quotes inside strings, no trailing commas, no comments.

## Source ids (cite the ones your knowledge of that entry rests on)
- `frcs-1987` Forgotten Realms Campaign Set (TSR, 1987)
- `frcs-2001` Forgotten Realms Campaign Setting (Wizards of the Coast, 2001)
- `ghr-2007` Grand History of the Realms (Wizards of the Coast, 2007)
- `frcg-2008` Forgotten Realms Campaign Guide (Wizards of the Coast, 2008)
- `scag-2015` Sword Coast Adventurer's Guide (Wizards of the Coast, 2015)
- `toa-2017` Tomb of Annihilation (Wizards of the Coast, 2017) — Chult
- `bgdia-2019` Baldur's Gate: Descent into Avernus (Wizards of the Coast, 2019)
- `realmspace-1991` Realmspace (TSR, 1991) — Spelljammer accessory
- `sjaais-2022` Spelljammer: Adventures in Space (Wizards of the Coast, 2022)
- (The Forgotten Realms Wiki is not a source: its robots.txt could not be read, see docs/licensing.md.)
