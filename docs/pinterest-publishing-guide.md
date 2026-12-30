# Pinterest publishing guide

## Export the Pin details

```
npm run pinterest:export
```

This writes `pinterest-out/pins.csv`: title, description, alt text, board, keywords, destination, image name and status. Nothing is sent to Pinterest.

To save the 1000×1500 images too, start the site and run:

```
npm run pinterest:export -- --images --base-url http://localhost:3000
```

## Order of work

1. Deploy, then open each destination on a phone.
2. Resolve the link restriction first. See [pinterest-domain-audit.md](pinterest-domain-audit.md).
3. Edit the six existing Pins marked "update link on existing Pin" and paste their new destination.
4. Publish new Pins gradually, a few a day.

## Rules that keep the account healthy

- Link each Pin to its own palette, never to the homepage.
- Use the image from the CSV. It has the same colors as the page.
- Use the direct `https://colorbase.in/...` link: no shorteners, redirects or tracking parameters.
- Adjust a description before reusing it on a second Pin.
- Skip every row marked "Not ready".
