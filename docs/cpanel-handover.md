# WordCounterHere cPanel handover and launch checklist

## Current status: not launch-ready

The privacy policy and terms are **drafts**, not legal advice or final policies. They are marked noindex in the generated static HTML. The Google tag currently loads without a consent banner; Google Tag Manager, Google Analytics, Ads and AdSense configuration, applicable consent requirements, and hosting/email data practices have not been verified. Obtain legal and privacy review and implement appropriate consent controls before launch. Do not claim the site has no tracking or that third-party tags cannot access user content until the actual container and network behavior are audited.

## Build and deploy

1. Run `npm ci`, `npm test`, and `npm run build` on a supported Node installation. Review the build output in `dist/`.
2. Upload the **contents** of `dist/` (including hidden `.htaccess`, `contact-submit.php`, and the Google verification file) to the intended cPanel document root over HTTPS. Preserve route directories and asset paths.
3. Verify direct page loads, real 404 responses, missing assets, Google verification, and the sitemap on the live server. The Vite preview server does not execute PHP; it cannot prove email delivery.
4. Review and finalize policies with Omega Pi Technologies, then remove the draft labels/noindex only after approval and ensure consent/privacy links and settings accurately match the live services.

## Contact form

`contact-submit.php` requires PHP **8.0 or newer** and a functioning, configured PHP `mail()` transport. Configure the `CONTACT_FROM_EMAIL` server environment variable to a valid sender address authorized by the host, ideally on the site's domain. It is an address, not an email password. How to configure environment variables depends on the hosting provider. Do not commit passwords, SMTP credentials or API keys to the site or repository.

The form accepts same-origin POST requests from `https://wordcounterhere.com` or `https://www.wordcounterhere.com`, validates input, rejects an oversized request and includes a basic honeypot. It sends messages to `omegapitechnologies@gmail.com`; an HTTP success means only that PHP accepted the message for delivery, **not** that it reached the inbox. The provider must configure and test delivery (including SPF/DKIM where applicable), server-side rate limiting, abuse prevention, logging/retention and any required origin changes. The honeypot is not sufficient spam protection by itself.

If PHP, the sender variable or mail delivery is unavailable, the form reports an error and users can email the displayed address. Test a real message to the inbox, invalid inputs, failure behavior and spam controls on staging before launch. Do not configure a public SMTP password in client code.

## Privacy and Google services

- Inventory and review the actual Google Tag Manager container and its published tags; ensure document text, keystrokes, form message content and personally identifiable data are not collected or sent through analytics or advertising tags.
- Determine applicable consent requirements and configure a suitable consent mechanism, Google consent signals and withdrawal controls as required before enabling relevant tags. The current project does not provide these controls.
- Confirm hosting provider, server access logs, email providers, recipients, retention and applicable visitor rights. Update the draft privacy policy accordingly.
- Confirm the Search Console verification URL after deployment and complete verification in Google's interface. Verify the real domain and deployment environment rather than assuming GitHub push means the site is live.
- Test accessibility, browsers, mobile, content accuracy, network requests, storage behavior and performance against the product requirements. Some tool features remain incomplete.
