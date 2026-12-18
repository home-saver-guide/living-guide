# Writing rules for scheduled posts

## Amazon links (English and Japanese posts)
Add an `amazon_picks` list to the front matter with 3–4 generic product categories the post discusses:

```yaml
amazon_picks:
  - label: "Door draft stoppers"   # shown to readers, in the post's language
    query: "door draft stopper"    # Amazon search phrase, in the post's language
```

- The layout turns these into tagged Amazon search links and adds the required Amazon Associate statement. It only shows them when that language has a tag in `_config.yml` (en is set; ja is not yet). Add picks to Japanese posts anyway.
- Never write Amazon URLs, tracking tags, or specific product/ASIN links in the body. No brand names in queries unless the post is about that brand. Never claim a specific product is the best or that we tested it.
- For English and Japanese, prefer topics where readers would naturally buy something (tools, appliances, supplies).
- Korean posts use Coupang via the layout; no amazon_picks.

## Pinterest pins (English posts)
`en/pinterest.xml` is an RSS feed that Pinterest reads to publish Pins automatically, linking to the post. Every English post gets an `image:` line and a `pin:` block in the front matter:

```yaml
image: /assets/pins/en/<post file name without .md>-1.jpg
pin:
  kicker: "Winter home tips"   # 2–3 word category
  headline: "..."              # ≤ 50 chars, keyword-first short version of the title
  sub: "..."                   # ≤ 80 chars
  points:                      # 3–4 items, ≤ 40 chars each, from the post's sections
    - "..."
  hook: "..."                  # ≤ 50 chars curiosity line for the second Pin
  hook_sub: "..."              # ≤ 80 chars
  description: "..."           # 250–450 chars, phrases people would search on Pinterest; no hashtags, prices or brands
```

- Then run `node _tools/pins/make_pins.js` from the repo root and commit the new JPGs in `assets/pins/en/`. It fails if the text doesn't fit; shorten it and rerun.
- Pin 1 goes out with the post; pin 2 is added to the feed once the post is 3+ days old.
- Pin text states only what the post says. Pins link to our post, never to Amazon.
