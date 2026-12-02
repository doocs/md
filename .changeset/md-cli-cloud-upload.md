---
"@doocs/md-cli": patch
---

Fix uploads to uniCloud storage (`spaceId` / `clientSecret`): the image was never sent, so the returned link pointed to a file that did not exist. A failed upload now falls back to the local file link.
