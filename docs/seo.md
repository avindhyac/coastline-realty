# SEO deployment checklist

- Set `NEXT_PUBLIC_SERVER_URL` to the canonical production origin, including `https://` (no path). This controls canonicals, social cards and sitemaps. If unset, Vercel's production domain is used; local development falls back to localhost.
- Set `NEXT_PUBLIC_CONTACT_PHONE` to the verified business phone to include it in agency structured data. No placeholder number is emitted in JSON-LD.
- Deploy with the existing `build` / `postbuild` scripts so `next-sitemap` generates `robots.txt` and the sitemap index.
- Submit `/sitemap.xml` in Google Search Console. It references the page, post and property XML sitemaps. Property sitemap content refreshes within five minutes; page/post content also refreshes hourly, alongside existing publish invalidation.
- Check the production domain in Search Console, test a property URL in Google's Rich Results Test, and inspect rendered canonical/social metadata after deployment. Structured data does not guarantee a rich result or ranking.
- Keep property titles, descriptions, cities and image alt text accurate. CMS pages/posts can override generated titles, descriptions and social images using their SEO fields; replace any saved template copy there.

## Indexing rules

- Home, services, contact, property categories (buy/rent/lease), published properties and published CMS content are indexable.
- Filtered/keyword property results are `noindex, follow` and canonicalize to their category. The internal `/search` page is also `noindex, follow` and omitted from sitemaps.
- Occupied rentals remain indexable. Listing structured data marks them unavailable while preserving the monthly LKR price.
- Draft previews and Vercel preview deployments are `noindex`. Generated preview robots rules block crawling; admin, API and internal Next routes are excluded from production crawling.
- Default social cards use the coastal aerial poster. Property pages use their featured image when available, including externally hosted media URLs.
