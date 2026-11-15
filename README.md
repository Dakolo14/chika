# chika

Portfolio site for Chika: an old-desktop style site where icons open windows, 3D models and videos.

Next.js (App Router, TypeScript), react-three-fiber for 3D, hls.js for streamed video.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and pick a concept.

## Design concepts

| Route | Concept |
| --- | --- |
| `/concept-1` | **Void**: black desktop of floating 3D folders that open into windows (inspired by awge.com/artists) |
| `/concept-2` | **Classic Desktop**: grey bevelled windows, teal desktop, Start menu and taskbar |
| `/concept-3` | **Media Center Y2K**: video wallpaper, glossy windows, skinned player with a playlist |
| `/concept-4` | **Explorer 1-bit**: one maximised file explorer with folder tree and live preview |

All four render from the same content list in `src/lib/content.ts`.

## Project layout

```
src/lib/content.ts                 portfolio items (edit this to add work)
src/components/media/              VideoPlayer (MP4 + HLS), ModelViewer (GLB), Gallery, ItemContent
src/components/desktop/            shared window manager, draggable Window, icons, clock
src/app/concept-*/                 one folder per design concept
public/models/*.glb                placeholder models (scripts/make-placeholder-models.mjs)
public/video/*                     small placeholder loops
```

## Adding real work

**3D models (Blender).** File > Export > glTF 2.0, format *glTF Binary (.glb)*. Apply transforms, keep textures at 2K or below, and turn on Draco or Meshopt compression. Aim for under ~10 MB per model. Put the file in `public/models/` (or on a CDN) and point an item's `src` at it.

**4K video.** Don't commit or serve the master files (up to ~1 GB) directly. Upload them to a video streaming host, which transcodes to adaptive HLS so each visitor gets the quality their connection can handle, up to 4K:

- **Mux**: simplest developer setup, good player analytics.
- **Cloudflare Stream**: cheap flat pricing per minute stored and delivered.
- **Bunny Stream**: lowest cost, good for a personal portfolio.

Put the resulting `.m3u8` playback URL in the item's `src`. `VideoPlayer` already plays HLS (native on Safari/iOS, hls.js elsewhere). Short muted loops (wallpapers, previews) can stay as small MP4s in `public/video/`.
