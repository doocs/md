# Video provider contracts

[`providers.ts`](../apps/web/src/lib/video/providers.ts) makes browser requests directly to the configured service. An endpoint is a trusted **API base including its version**, not a complete generation URL. Use HTTPS (HTTP is allowed for loopback development only), with no username, password, query or fragment. The service must allow the editor origin and its request headers through CORS. If necessary, use a trusted, provider-specific proxy that returns the final response without redirecting authenticated requests. Changing the endpoint changes who receives the key.

## Request lifecycle

- `providers` supplies model suggestions and compatible dropdown values, not an exhaustive capability matrix. Empty option lists mean there is no preset for the field. Custom gateways require the user to supply the model and base URL.
- `submitVideo(input, signal)` submits **once**. Do not automatically retry a timed-out submission: the provider may already have charged for it. `queryVideo(input, id, signal)` reads one status; the caller owns polling and backoff. Aborting either call does not cancel a remote job.
- Keep the returned `id` unchanged, together with the original provider, endpoint, model and whether an image was present. For status reads, any nonempty `image` marker is sufficient for an image job. Do not persist the image or `apiKey` with the job. Resolve credentials only for the original endpoint.
- `VideoResult.status` is `pending`, `succeeded` or `failed`. `progress` is a percentage when available. A successful result includes an HTTP(S) URL, never inline bytes or a browser object URL. Terminal failures return a translation key, not a provider payload. HTTP errors, invalid responses and local validation failures reject the call.

## Wire formats

Requests use JSON and `Authorization: Bearer …` unless noted. Image inputs are base64 JPEG, PNG or WebP data URLs, or HTTP(S) URLs. Provider-specific dimensions, file limits and format restrictions still apply. Use publicly accessible HTTPS URLs when the service fetches the image.

### Ark · Seedance 2.0

[`POST /contents/generations/tasks`](https://docs.volcengine.com/docs/ark/create-video-generation-task-api) with `content` text and optional `image_url` first frame. [GET the task](https://docs.volcengine.com/docs/ark/get-video-generation-task-api) at `/{id}` under the submission path; read `content.video_url`.

### Wan

[`POST /services/aigc/video-generation/video-synthesis`](https://help.aliyun.com/en/model-studio/text-to-video-api-reference) with `X-DashScope-Async: enable`. The adapter switches the model suffix between `-t2v` and `-i2v`. Wan 2.7 uses resolution and ratio for text and [`input.media` for images](https://help.aliyun.com/en/model-studio/image-to-video-general-api-reference). Wan 2.6 uses `size` for text and `input.img_url` for images. Image ratio follows the frame.

`GET /tasks/{task_id}` → `output.video_url`. Use a matching regional key; the workspace-specific base is `https://{WorkspaceId}.cn-beijing.maas.aliyuncs.com/api/v1` for Beijing.

### SiliconFlow

[`POST /video/submit`](https://docs.siliconflow.cn/docs/api/video-submit-post) with `MiniMaxAI/MiniMax-H3`. The first frame requires a **public URL** in `images`; the adapter does not upload local files to third parties. [`POST /video/status`](https://docs.siliconflow.cn/docs/api/video-status-post) with `{ requestId }` → `results.videos[0].url`.

### Kling

Supply a [pre-signed JWT](https://app.klingai.com/global/dev/document-api), not a secret key. `POST /videos/text2video` with an aspect ratio or `/videos/image2video` with a URL or raw base64. Use JPEG or PNG for Kling. `GET` the same mode path plus `/{task_id}` → `data.task_result.videos[0].url`. Renew expired JWTs outside the browser.

### MiniMax · Hailuo

[`POST /video_generation`](https://platform.minimax.io/docs/api-reference/video-generation-i2v) with optional `first_frame_image`. The preset uses `768P` for both 6 and 10 seconds. [`GET /query/video_generation?task_id=…`](https://platform.minimax.io/docs/api-reference/video-generation-query), then [`GET /files/retrieve?file_id=…`](https://platform.minimax.io/docs/api-reference/video-generation-download) → `file.download_url`.

### Google Gemini (`veo`)

Use `x-goog-api-key` for authentication. Remote images are fetched anonymously and encoded inline. The [Gemini API retired Veo 3.1 previews](https://ai.google.dev/gemini-api/docs/video), so the preset uses [Gemini Omni](https://ai.google.dev/gemini-api/docs/omni).

- `gemini-omni-*` uses `POST /interactions`, `background: true` and URI delivery. [Google retains background interactions](https://ai.google.dev/gemini-api/docs/interactions). `GET /interactions/{id}` → `model_output` video. If Google returns inline bytes, retain only the private interaction URL and retrieve the bytes again on demand.
- Other model names select the legacy Gemini Veo `POST /models/{model}:predictLongRunning` contract for compatible endpoints. Images use `instances[0].image.inlineData` with `mimeType` and `data`. This is distinct from [Vertex AI](https://docs.cloud.google.com/gemini/platform/models/video/generate-videos-from-an-image), which uses `bytesBase64Encoded` and different authentication and polling. Gemini Veo polls the operation `name` and reads `response.generateVideoResponse.generatedSamples[0].video.uri`.

### Custom Videos API

[OpenAI retired Sora 2](https://developers.openai.com/api/docs/deprecations). Supply a compatible gateway and model. `POST /videos` as multipart form data: `model`, `prompt`, `seconds`, `size`, optional `input_reference` file. Match image dimensions to output. Remote images must allow browser CORS. `GET /videos/{id}` returns `status`, optional `progress`, and an optional direct `url`. When complete without a direct URL, use authenticated `GET /videos/{id}/content`.

## Downloads and testing

`isPrivateVideo(input, url)` identifies authenticated downloads, not general sharing permissions. `downloadVideo(input, url, signal)` returns a `Blob`. Only Google file-download and interaction resources and custom `/videos/{id}/content` paths under the exact configured API base receive credentials. Authenticated requests reject redirects. Other URLs are fetched without API headers, cookies or a referrer. Video hosts must allow cross-origin reads for downloads and assembly even if playback works. Signed CDN links can grant temporary access: treat them as sensitive and download promptly.

Run `pnpm --filter @md/web exec vitest run src/lib/video/providers.test.ts` from the repository root. The tests mock `fetch`; they require no credentials and submit no paid jobs.
