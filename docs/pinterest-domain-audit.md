# Pinterest domain audit: colorbase.in

Checked on 30 December 2026 with read-only requests to the live site, the repository and the public Pinterest profile. Pinterest's crawler was imitated by user agent only, so firewall rules based on Pinterest's own IP addresses could not be tested.

**The restriction has not been confirmed as removed.** Nothing found on the site clearly explains it.

## Confirmed issues

| Issue | Effect |
| --- | --- |
| `http://www` takes two redirects: to `https://www`, then to `https://colorbase.in` | Minor. Direct links are not affected |
| Images were sent with `max-age=0` because a catch-all header rule overrode the image rule | Slow repeat views and extra crawler requests |
| Profile website is saved as `http://colorbase.in` | Every profile click starts with a redirect |
| Site linked to Pinterest through a `pin.it` short link | Less clear than the full profile URL |
| Pins had no matching page: the site had no page for the palette shown | Likely to look irrelevant to visitors and reviewers |

## Fixed in the codebase (live after you deploy)

- Header order, so images are cached for 7 days.
- Pinterest profile link now uses the full URL.
- Six live Pins have a page with the same artwork, names, codes and order.
- Every palette has a direct HTTPS page, its own share image and a 1000×1500 Pin image.
- Vulnerable dependencies updated.

## Checked and fine

- HTTP redirects to HTTPS, and `www` redirects to the main domain, on the server and not with JavaScript.
- `robots.txt` allows all public pages. No blocking robots meta tag or `X-Robots-Tag` was seen.
- A Pinterest user agent and an iPhone browser received the same HTML, with the main text included.
- 12 quick requests as Pinterestbot all returned 200, with no 403 or 429.
- Share images and photos are public. Unknown pages return a real 404.
- The page loads no scripts from unknown domains in its HTML. The code adds only Google Analytics and AdSense. There are no ad redirects or popups in the code.
- Pinterest's public profile data shows `colorbase.in` with `domain_verified: true`.

## Needs hosting or account settings

1. **Hostinger:** redirect `http://www` straight to `https://colorbase.in` to remove the extra step.
2. **Hostinger CDN → Security:** keep "I'm under attack" off, and allow `Pinterestbot` if a bot allowlist is offered. Past logs show the CDN has returned 429 to other crawlers.
3. **Pinterest → Settings → Edit profile:** change the website to `https://colorbase.in`. Check that the claim remains.
4. **AdSense:** turn off full-screen vignette ads, at least for `/inspiration/*`. They cover the page people came to see.

## Needs Pinterest support

1. Try to save `https://colorbase.in/inspiration/desert-sunset` after deployment and take a screenshot of the exact message.
2. Submit it through the Pinterest Help Center as a blocked link. Suggested text:

> My claimed website, colorbase.in, appears to be blocked when I add it to Pins. The site provides free color palettes and design tools. Each Pin links directly to a page showing the same palette, over HTTPS, with no redirects. Please review the domain and tell me which guideline applies if the block is correct. Example: https://colorbase.in/inspiration/desert-sunset

3. Wait for the answer before publishing many new Pins. Do not use another domain or a redirect to get around the block.

## Could not be verified

- Whether the block exists now, its reason and its date. This needs your Pinterest login.
- Firewall rules applied to Pinterest's real IP addresses.
- Google Safe Browsing status. Check it at https://transparencyreport.google.com/safe-browsing/search?url=colorbase.in
- What AdSense shows to real visitors in each country.
- How Pins are linked today, since the public data does not include destinations.
