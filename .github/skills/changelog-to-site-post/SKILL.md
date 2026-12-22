---
name: changelog-to-site-post
description: Draft a website announcement from an approved dated site changelog entry.
---

# Draft a site update

Use the newest approved dated entry in `changelog.md` or the entry explicitly selected by the owner. Confirm the publication date and timezone, inspect recent `_posts/main/` announcements and verify affected routes. Check existing posts and generated URLs for duplicate coverage, filename and slug collisions. Stop if scope or date is unclear.

Write `_posts/main/YYYY-MM-DD-lowercase-kebab-slug.md`, matching the filename date to the publication date. Existing site posts use:

```yaml
---
layout: post
title: "A descriptive title"
author: ChefMooon
date: YYYY-MM-DD HH:MM:SS -0500
categories: misc
tags: site
site_version: "major.minor.patch"
---
```

Include `tags: site` on every site announcement. Set `site_version` on a release announcement to `version` from `_config.yml`; omit it for posts that do not announce a release. See the release-site skill for how it is shown.

Use the approved actual numeric UTC offset; avoid a future publication time that would exclude the post from the build. The expected URL is `/misc/YYYY/MM/DD/lowercase-kebab-slug.html`; the `main` directory is not part of it. The layout supplies title, date and author, so do not duplicate them in the body.

Lead with the clearest visitor benefit, group related changes in friendly first-person prose, and link to practical affected routes. Scale length to the news: previous announcements are short; a substantial update may need roughly 150-250 words. Avoid implementation details and unsupported claims. Link to issue reporting when useful. Images are optional; give any image alt text and verify its public asset URL.

For draft-only requests, prepare the text for review without creating a publishable post. Otherwise create the post on dev, then run a production build using the release-site checklist. Verify the generated article and metadata, expected URL, sitemap, All Updates listing and Home card when it falls within the newest five; check links and any images. Report a post outside the Home limit rather than treating its absence as a failure.
