# Radhika Daithankar's portfolio

The design is built on shot silk: cloth woven from two colours, so the colour you see changes with the angle. The homepage name is woven into a live piece of it, and each project comes with something to play with.

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:4517.

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Where things are

Content, in `src/data/`:

- `site.ts`: identity, contact, roles, education and the toolkit. `from` and `to` on a role or degree place its bar on the timeline. `toolkitUses` says where each tool was used.
- `projects.ts`: project facts, the Eve Compass case study and the notebooks.
- `journey.ts`: the six chapters of the story. Unreleased ideas stay labelled as explorations.
- `faq.ts`: the quick answers, also used for structured data.
- `silks.ts`: the four colourways. Page colours for each are in `src/app/globals.css` under the matching `data-silk` value.

Interface, in `src/components/`:

- `silk/`: the cloth. `shader.ts` lights the warp and weft threads separately, `loom.ts` runs it and simulates the pointer pressing on the cloth, and `Silk.tsx` mounts it. Text marked `data-woven` inside the same parent is woven in.
- `demos/`: one interactive piece per project, chosen in `ProjectDemo.tsx`. The same ones appear on the homepage and the project pages.
- `sections/`: the homepage, top to bottom.

`src/lib/stage.ts` is the shared canvas helper. It handles sizing, pausing offscreen and colour changes, so each demo only draws.

## The demos

| Project | What it does | What it is not |
| --- | --- | --- |
| Eve Compass | Drag between the teacher and parent screens; one thread for each of the 677 people at the school | Real school data: the screens use a demo school |
| Panda robot | A simplified arm follows whatever you draw, using inverse kinematics | The ROS package |
| Wheelchair | Tilt a hand and see the gesture, the motor command and the chair | The Arduino build or its classifier |
| ResNet18 & VGG13 | Two tiny networks read a digit as you draw it, one with skip connections and one without | The trained models from the project |
| GAN | Scrub from noise to digits through 100 epochs | Output saved from the original notebook |

Each demo says this on the page too. Keep those notes when changing the copy.

### Retraining the models

`public/models/` and `src/data/gan-epochs.json` come from the scripts in `scripts/train/`. They need Python with `torch`, `numpy` and `pillow`, and the four [MNIST](https://storage.googleapis.com/cvdf-datasets/mnist/) `.gz` files in one folder.

```bash
python scripts/train/digits.py <mnist folder> <output folder>
python scripts/train/gan.py <mnist folder> <output folder>
```

`gan.py` uses the same networks and settings as the public notebook. Copy `digits.bin`, `digits.json` and `gan-epochs.webp` to `public/models/`, and `gan-epochs.json` to `src/data/`.

## Updating project evidence

Projects accept optional `year`, `resultLine` and `media` fields, and roles accept an optional `impact` line. Leave unknown values undefined and the page omits them. Use verified outcomes, and include a baseline, period and source with any measured result. `schoolPeople` in `projects.ts` must match the totals in Eve Compass's `resultLine`.

Comments marked `TODO(...)` identify content awaiting confirmation. Keep drafting notes in comments; the export check rejects visible TODO text.

## Motion, colour and fallbacks

- The footer's Reduce motion button and the operating system setting both stop the cloth, the demos' opening moves and all transitions. The cloth is still drawn, as a still image. The choice is saved as `portfolio-motion-v1`.
- The chosen colourway is saved as `portfolio-silk-v1`. An inline script in the root layout applies both before first paint.
- Without WebGL 2 or JavaScript, the silk sections show a gradient with ordinary text. The headings are always real text.
- The cloth and the canvases pause offscreen. The cloth lowers its resolution if a device cannot keep up.
- When changing a colourway, check that the small ivory text keeps a contrast of at least 4.5:1 against the brightest folds, on a phone as well as a desktop.

## Production metadata

The production domain is `https://radhikakd.com`, with DNS managed through Cloudflare. Metadata and canonical links default to this origin. Set `NEXT_PUBLIC_SITE_URL` only to override it. Local development still runs at `http://localhost:4517`; setting the metadata domain does not deploy the site or configure DNS.

The custom domain is active. A Cloudflare Bulk Redirect rule forwards the project's Pages address and all deployment subdomains to `https://radhikakd.com`, preserving paths and query strings. Visitors use the custom domain even when they follow an older deployment link.

## Search discovery

The homepage and five project pages include canonical URLs, social metadata and structured data. `src/lib/seo.ts` defines the shared identity and project schema. `/robots.txt` and `/sitemap.xml` are generated during the static build.

See [the search launch checklist](docs/search-discovery.md) for domain activation, Search Console and Bing verification, and the profile links needed on Evaradh, CIS and LinkedIn. Search rankings and AI citations are not guaranteed.

## Stack

Next.js, React and TypeScript, with CSS modules and WebGL 2. The font is Ysabeau, self-hosted through `next/font`. There are no animation, 3D or styling libraries.

`public/social.jpg` is a still of the homepage at 1200 x 630. Replace it if the name, statement or default colourway changes.

## Cloudflare Pages

The portfolio is deployed as a static export. Build with `npm run build:pages`, which writes the upload to `out/`. The normal `npm run dev` workflow remains available on port 4517.

Deploy from this checkout using your existing Cloudflare login:

```bash
npm run build:pages
npm run check:export
npx wrangler@4.143.0 pages deploy out --project-name radhikakd --branch main --commit-dirty=true
```

This is a direct-upload Pages project. GitHub pushes do not automatically publish it. Run the build and deploy commands after future changes. `public/_headers` sets the security and cache headers.

Both build commands explicitly use Webpack. `check:export` checks the generated portfolio and CV for missing local links, anchors and assets, invalid structured data, missing canonical metadata, sitemap destinations and the PDF download. Run it after building and before uploading either site.

The `www` hostname redirects to the root domain with status 301, preserving paths and query strings. Its proxied DNS record exists only to run the Cloudflare redirect.

## CV subdomain

`https://cv.radhikakd.com/` serves a responsive web CV through a separate static Pages project, `radhikakd-cv`. The portfolio's CV navigation link opens it in a new browser tab. Experience, education, projects and skills are semantic HTML in `cv-site/index.html`. Styles and print rules live in `cv-site/styles.css`; `site.js` adds section highlighting and the print button. It keeps its own fonts and colours, from the portfolio's earlier design. The original PDF remains available as a download.

To update the web CV, edit its HTML content. Print CV prints this current web content; Original PDF downloads the supplied document, which is maintained separately. To update that document, replace `cv-site/Radhika-Daithankar-CV.pdf`, keeping its filename. Publish the CV separately:

```bash
npx wrangler@4.143.0 pages deploy cv-site --project-name radhikakd-cv --branch main --commit-dirty=true
```

The proxied `cv` CNAME points to `radhikakd-cv.pages.dev`. The existing `radhikakd_canonical` Bulk Redirect list also forwards this Pages address and its deployment subdomains to `https://cv.radhikakd.com/`, preserving paths and query strings. The portfolio and CV deployments are independent.

The CV stylesheet and script use versioned URLs. Bump their `v` query value when changing these assets so returning visitors receive the new version. Their cache headers also require revalidation.

## Content still to supply

These slots are comments and undefined values, never public placeholder text.

- [ ] Confirm the year of each project: `src/data/projects.ts`, `TODO(project-years)`.
- [ ] Describe the previous school workflow and its specific problems: `src/data/projects.ts`, `TODO(cis-problem)`.
- [ ] Supply a measured CIS result with baseline, period and source: `src/data/projects.ts`, `TODO(cis-results)`.
- [ ] Confirm AI data access, permissions, retention and safeguards: `src/data/projects.ts`, `TODO(cis-privacy)`.
- [ ] Confirm CIS Passport's scope and status: `src/data/projects.ts`, `TODO(cis-passport)`.
- [ ] Confirm the teacher AI training plan and status: `src/data/projects.ts`, `TODO(teacher-ai-training)`.
- [ ] Supply a walkthrough clip or GIF, still poster and alt text: `src/data/projects.ts`, `TODO(cis-walkthrough)`.
- [ ] Supply YORI hours saved or forecast accuracy with baseline, period and method: `src/data/site.ts`, `TODO(yori-impact)`.
