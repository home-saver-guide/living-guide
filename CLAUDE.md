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
