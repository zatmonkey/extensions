# Newsflash

Corroborated news events for your command bar.

[Newsflash](https://newsflash.sh) crawls 260+ news sources and dedupes their articles into an **event graph**: one happening, the independent sources corroborating it, and a confidence score derived from how many distinct outlets reported it. This extension puts that graph a keystroke away.

## Commands

- **Search News** — search events by keyword or meaning (semantic search). Each result shows its corroboration count ("✔ 4" = four independent sources), category, summary, sources, and confidence.
- **Top Stories** — the most corroborated recent events (2+ independent sources), with an optional category filter.

From any event you can open the first underlying article or copy the event link.

## Setup

No setup required — the extension works without an API key on the free per-IP tier (about 50 requests/day, last 24 hours of history).

For higher limits and deeper history, add an API key in the extension preferences:

1. Get a free key at [newsflash.sh](https://newsflash.sh) (email verification, no credit card).
2. Paste it into the **API Key** preference. It is sent as a `Bearer` token.
