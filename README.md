# Phalguni Kulkarni: portfolio (version 1)

Astro site with a Taisho-era night theme. Every project, achievement and event is a small JSON file, so adding something new never touches the design.

## Run it

```bash
npm install
npm run dev        # preview at http://localhost:4321
npm run build      # check that everything builds before you push
```

Push to GitHub and Vercel publishes automatically.

## Add something new (about 2 minutes)

Copy an existing file in the right folder, change the text, save, and push.

| To add | Folder | Copy this file |
| --- | --- | --- |
| Achievement or certification | `src/content/achievements/` | `icares-best-paper.json` or `cert-hci.json` |
| Event | `src/content/events/` | `yukthi-manthan.json` |
| Project | `src/content/projects/` | `chatlens.json` |

Rules (the build checks them and stops with a clear message if one is broken):

- **Achievements:** `category` must be `award`, `competition`, `leadership` or `certification`. `date` is `YYYY-MM-DD` and sets the order, newest first. `displayDate` is the text shown, such as `"Jan 2027"`. Set `"featured": true` to make one large and put it first.
- **Events:** `date` is optional. Events with no date appear at the bottom.
- **Projects:** `order` sets the position (1 is first). `groups` can be `ai`, `web`, `systems` and controls the filter buttons. `repo` and `live` must be full links starting with `https://`.

## Change other things

| What | Where |
| --- | --- |
| Name, tagline, bio, skills, links, numbers | `src/data/profile.json` |
| Resume file | Replace `public/Phalguni_Kulkarni_Resume.pdf`, keep the same name |
| Your photo instead of the illustration | Save it as `public/images/profile.jpg` (the About card switches to it) |
| Colors | The `:root` block at the top of `src/styles/global.css` |
| Character artwork | `src/components/Character.astro` |
| Link preview image | Replace `public/og-image.jpg` (1200 x 630) |

## Notes

- All artwork and the haori pattern are original. No official art, names or logos are used.
- The intro slash plays once per visit and is skipped for people who prefer reduced motion.
- Dates shown as just "2026" need a month. Edit `displayDate` and `date` in those files.
