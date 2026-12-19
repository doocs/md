# Video provider contracts

[`providers.ts`](../apps/web/src/lib/video/providers.ts) talks to Volcengine Ark from the browser. An endpoint is a trusted **API base including its version**, not a complete generation URL. Use HTTPS (HTTP is allowed for loopback development only), with no username, password, query or fragment. The service must allow the editor origin and its request headers through CORS. If necessary, use a trusted proxy that returns the final response without redirecting authenticated requests. Changing the endpoint changes who receives the key.

## Request lifecycle

- `providers.ark` supplies the current Seedance model IDs and the duration, ratio and resolution values each model accepts. Users can still type an Endpoint ID.
- `submitVideo(input, signal)` submits **once**. Do not automatically retry a timed-out submission: the provider may already have charged for it. `queryVideo(input, id, signal)` reads one status; the caller owns polling and backoff. Aborting either call does not cancel a remote job.
- Keep the returned `id` unchanged, together with the original endpoint, model and whether an image was present. For status reads, any nonempty `image` marker is sufficient for an image job. Do not persist the image or `apiKey` with the job. Resolve credentials only for the original endpoint.
- `VideoResult.status` is `pending`, `succeeded` or `failed`. A successful result includes an HTTP(S) URL, never inline bytes or a browser object URL. Terminal failures keep the provider error text after redacting the API key. HTTP errors reject with that same provider message when the response body includes one.

## Wire format

Requests use JSON and `Authorization: Bearer …`. Image inputs are base64 JPEG, PNG or WebP data URLs, or HTTP(S) URLs.

### Ark · Seedance

[`POST /contents/generations/tasks`](https://docs.volcengine.com/docs/ark/create-video-generation-task-api) with `content` text and optional `image_url` first frame. [GET the task](https://docs.volcengine.com/docs/ark/get-video-generation-task-api) at `/{id}` under the submission path; read `content.video_url` and, on failure, `error.message`.

Preset models, newest first:

| Model ID                           | Duration | Resolution            |
| ---------------------------------- | -------- | --------------------- |
| `doubao-seedance-2-6-261215`       | 5–30 s   | 720p, 1080p, 4K       |
| `doubao-seedance-2-5-260628`       | 5–30 s   | 480p, 720p, 1080p, 4K |
| `doubao-seedance-2-5-flash-261115` | 5–30 s   | 480p, 720p            |
| `doubao-seedance-2-0-260128`       | 5–15 s   | 480p, 720p, 1080p, 4K |
| `doubao-seedance-2-0-fast-260128`  | 5–15 s   | 480p, 720p            |
| `doubao-seedance-2-0-mini-260615`  | 5–15 s   | 480p, 720p            |

Seedance 2.5 and 2.6 first-frame jobs send `ratio: adaptive`. Text-to-video keeps the selected aspect ratio.

## Downloads and testing

`downloadVideo(input, url, signal)` returns a `Blob` for assembly. Ark result URLs currently omit CORS headers, so the studio first tries a direct read, then a same-origin `/video-media` proxy, the matching Cloudflare preview worker, or md-api `/media`. The proxy accepts only credential-free HTTPS `volces.com` URLs. Signed CDN links can grant temporary access: treat them as sensitive and download promptly.

Run `pnpm --filter @md/web exec vitest run src/lib/video/providers.test.ts` from the repository root. The tests mock `fetch`; they require no credentials and submit no paid jobs.
