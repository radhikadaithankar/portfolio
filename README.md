# Radhika Daithankar's portfolio

A cinematic site in two themes, dark by default and light on request. Each has one green accent, Geist throughout, and a stage light behind the project screens. The opening scene shows real projects running, and each project below has a demo to try.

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

- `site.ts`: identity, portrait, contact, roles, education and the toolkit. The portrait is `public/images/radhika-daithankar.webp`, Radhika's GitHub profile photo.
- `projects.ts`: project facts, the Eve Compass case study and its extra app screens, and `moreCode`, the other public repositories.
- `journey.ts`: the six chapters of the story. Unreleased ideas stay labelled as explorations.
- `faq.ts`: the quick answers, also used for structured data.

Interface, in `src/components/`:

- `HeroScreens.tsx`: the opening scene. The robot arm and the generated digits are the real demos in `backdrop` mode, and the screens lean towards the pointer. On phones the two sit under the app screens.
- `demos/`: one interactive piece per project, chosen in `ProjectDemo.tsx`. The same ones appear on the homepage and the project pages. `SchoolHours.tsx` and `TrafficWatch.tsx` are on the homepage only. The homepage has no job history: that is the CV’s part.
- `StoryScene.tsx`: the six illustrations in My story, drawn as SVG layers that drift apart on scroll.
- `Toolbox.tsx`: the row of tools and methods. Give each new toolkit item an entry in `src/data/skill-icons.ts`.
- `sections/`: the homepage, top to bottom.

Colours, type sizes and spacing are tokens at the top of `src/app/globals.css`. `--second` and `--third` are only for demos that need to tell groups apart, and `--glow` is the stage light.

`src/lib/stage.ts` is the shared canvas helper. It handles sizing and pausing offscreen, so each demo only draws.

## The demos

| Project          | What it does                                                                             | What it is not                                  |
| ---------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Eve Compass      | Drag between the teacher and parent screens                                              | Real school data: the screens use a demo school |
| Panda robot      | A simplified arm follows whatever you draw, using inverse kinematics                     | The ROS package                                 |
| Wheelchair       | Tilt a hand and see the gesture, the motor command and the chair                         | The Arduino build                               |
| ResNet18 & VGG13 | Two tiny networks read a digit as you draw it, one with skip connections and one without | The trained models from the project             |
| GAN              | Scrub from noise to digits through 100 epochs                                            | Output saved from the original notebook         |

Each demo says this on the page too. Keep those notes when changing the copy.

### Retraining the models

`public/models/` and `src/data/gan-epochs.json` come from the scripts in `scripts/train/`. They need Python with `torch`, `numpy` and `pillow`, and the four [MNIST](https://storage.googleapis.com/cvdf-datasets/mnist/) `.gz` files in one folder.

```bash
python scripts/train/digits.py <mnist folder> <output folder>
python scripts/train/gan.py <mnist folder> <output folder>
```

`gan.py` uses the same networks and settings as the public notebook. Copy `digits.bin`, `digits.json` and `gan-epochs.webp` to `public/models/`, and `gan-epochs.json` to `src/data/`.

### The school website and the traffic clip

`public/images/school/` holds the first screen of chintamani-school.org at 15 times of day, wide and tall. The number in each name is minutes past midnight, and matches `hours` in `SchoolHours.tsx`. Take them again when that website changes.

`src/data/traffic-boxes.json` is VisionTrack's output for `public/media/traffic.mp4`. `scripts/traffic-boxes.py` makes it again and names the clip and its licence.

## Updating project evidence

Projects accept optional `year`, `resultLine` and `media` fields. Leave unknown values undefined and the page omits them. Use verified outcomes, and include a baseline, period and source with any measured result. `schoolNumbers` in `projects.ts` must match the totals in Eve Compass's `resultLine` and `measurableResult`.

Comments marked `TODO(...)` identify content awaiting confirmation. Keep drafting notes in comments; the export check rejects visible TODO text.

## Themes

Dark is the default. The switch in the header changes to light and saves the choice in a `theme` cookie. The cookie is set for `radhikakd.com` and its subdomains, so the CV site opens in the same theme. The site does not follow the device's light or dark setting.

Every colour that differs between themes is a token in `src/app/globals.css`: the dark value in `:root` and the light value under `[data-theme="light"]`. Add a colour as a pair in both places, not as a value in a component. The canvas demos read the same tokens through `src/lib/stage.ts` and repaint when the theme changes. The story illustrations and the social image are pictures and stay the same in both themes.

`src/lib/theme-preference.ts` applies the change. Where the browser supports view transitions, the new theme spreads out from the switch.

## Motion and fallbacks

The opening scene rises into the light, the screens follow the pointer, and each demo brightens as it scrolls into view. The footer's Reduce motion button and the operating system setting both turn all of this off, along with the demos' opening moves. The choice is saved as `portfolio-motion-v1`. An inline script in the root layout applies it, and the saved theme, before first paint. Canvases pause offscreen. All text is in the exported HTML and readable without JavaScript. A button or input does nothing until scripts run, so each one carries the `needs-script` class, or sits inside an element that does, and is hidden where scripts cannot run. `npm run check:export` fails on one that is not.

## Production metadata

The production domain is `https://radhikakd.com`, with DNS managed through Cloudflare. Metadata and canonical links default to this origin. Set `NEXT_PUBLIC_SITE_URL` only to override it. Local development still runs at `http://localhost:4517`; setting the metadata domain does not deploy the site or configure DNS.

The custom domain is active. A Cloudflare Bulk Redirect rule forwards the project's Pages address and all deployment subdomains to `https://radhikakd.com`, preserving paths and query strings. Visitors use the custom domain even when they follow an older deployment link.

## Search discovery

The homepage and five project pages include canonical URLs, social metadata and structured data. `src/lib/seo.ts` defines the shared identity and project schema. `/robots.txt` and `/sitemap.xml` are generated during the static build.

After a deployment, `npm run indexnow` tells Bing and the other IndexNow search engines which pages to read again. Google does not take part. Use Search Console for Google.

See [the search launch checklist](docs/search-discovery.md) for domain activation, Search Console and Bing verification, and the profile links needed on Evaradh, CIS and LinkedIn. Search rankings and AI citations are not guaranteed.

## Stack

Next.js, React and TypeScript, with CSS modules. The font is Geist, self-hosted through `next/font`. There are no animation, 3D or styling libraries.

`public/social.jpg` is the link preview for the homepage: a still of it at 1200 x 630. Each project has its own in `public/social/<slug>.jpg`, a capture of the top of its page in the dark theme with the site header hidden. Replace them when a name, statement or demo changes.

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

`https://cv.radhikakd.com/` serves a responsive web CV through a separate static Pages project, `radhikakd-cv`. The portfolio's CV navigation link opens it in a new browser tab. Experience, education, projects and skills are semantic HTML in `cv-site/index.html`. Styles and print rules live in `cv-site/styles.css`; `site.js` adds section highlighting and the print button. It uses the portfolio's font, colours and two themes. `cv-site/styles.css` repeats the colour tokens from `src/app/globals.css`, so change both together. `theme.js` reads the shared `theme` cookie before first paint, and `site.js` holds the switch. Print is always black on white. The original PDF remains available as a download.

To update the web CV, edit its HTML content. Print CV prints this current web content. Download PDF serves `cv-site/Radhika-Daithankar-CV.pdf`, which is that same page printed to A4 with headless Chrome, so print it again after changing the CV and keep the filename. Publish the CV separately:

```bash
npx wrangler@4.143.0 pages deploy cv-site --project-name radhikakd-cv --branch main --commit-dirty=true
```

The proxied `cv` CNAME points to `radhikakd-cv.pages.dev`. The existing `radhikakd_canonical` Bulk Redirect list also forwards this Pages address and its deployment subdomains to `https://cv.radhikakd.com/`, preserving paths and query strings. The portfolio and CV deployments are independent.

The CV stylesheet and script use versioned URLs. Bump their `v` query value when changing these assets so returning visitors receive the new version. Their cache headers also require revalidation.

## Content still to supply

Only Radhika can supply these. The slots are comments and undefined values, never public placeholder text.

Project facts, in `src/data/projects.ts`:

- [ ] The year of each project: `TODO(project-years)`.
- [ ] ResNet18 and VGG13: the test accuracy of each network and what the comparison showed. Radhika does not remember them, so the page gives no result. Add one only if the notebook or a report turns up.
- [ ] Panda robot: where the work was done. It ran in simulation on Linux and drew a square.
- [ ] Gesture-controlled wheelchair: which sensor read the hand and which Arduino boards (she said “Uno Nano”). It was a team IoT project for a real wheelchair and used Bluetooth.
- [ ] Gesture-controlled wheelchair: her own part in the team and how many people were in it.
- [ ] Gesture-controlled wheelchair: whether a trained model was part of it. Her CV said machine learning. Asked twice, she named no model and called it an IoT project, so the site and CV no longer say machine learning.
- [ ] Code or photos for the three projects above. Only the GAN links to its code.
- [ ] Eve Compass: why 7,162 attendance marks over 59 days is fewer than 290 students a day would give. Radhika does not know. The production database would answer it.
- [ ] Whether Atlas and VisionTrack should become full projects, and in what words. VisionTrack has a demo on the homepage. Atlas is listed under More code in the words of its own README.

Roles, in `src/data/site.ts`:

- [ ] YORI hours saved or forecast accuracy, with baseline, period and method, for the CV.

Media:

- [ ] A portrait she is happy with. The site uses her GitHub profile photo.
- [ ] A sharper Eve Compass video, and a capture of the AI assistant after its greeting is fixed: see `docs/eve-app-screens.md`.
- [ ] A testimonial from the school, if she wants one.

Decided on 23 December 2026: no photos on the portfolio for now, so My story keeps its drawings.
