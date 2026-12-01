# Trustworthy AI for Healthcare

Academic site for NSF Award 2602903, led by Tuskegee University in collaboration with the University of North Texas. The site uses a small, dependency-free Node.js static generator. It renders eight standalone HTML pages to `dist/` and deploys them through GitHub Actions.

## Edit content on GitHub

Open the relevant JSON file under `content/`, click the pencil, and create a branch and pull request. Keep the quoting and commas valid. All repository history is public, including drafts committed to branches. Use institutional storage for confidential files and keep them out of the repository.

| File | How to update |
| --- | --- |
| `project.json` | Update award details, institution URLs, the approved project contacts, or the homepage photo and credit. Only add a designated public project email. |
| `news.json` | Add an object with `date` (YYYY-MM-DD), `type`, `title`, `summary`, and optional `url`. The two most recent entries appear on Home. |
| `publications.json` | Add only verified publications. Fields are `year` (number), `topic`, `type`, `title`, `authors`, and `venue`. Optional fields are `url`, `doi`, `pdf`, `code`, `dataset`, and `bibtex`. Entries are grouped by year and topic. |
| `team.json` | Add or remove a person in the matching group's `people` array. Supply `name`, `role`, and `institution`. Optional approved fields are `title`, `interests`, `photo`, and `url`. Obtain approval before listing students or photos. |
| `research.json` | Update `label`, `title`, `summary`, and `tasks`. Keep existing `id` values to preserve links. |
| `education.json` | Edit any card's `title` and `text`. |
| `resources.json` | Add approved public items with `type`, `title`, `summary`, and an HTTPS `url`. |

## Design and local preview

Use Node.js 22 or newer. No package installation is required.

```sh
npm test
npm run dev
```

Open `http://127.0.0.1:4173/`. Restart the preview after editing content. Alternatively run `npm run build` and serve `dist/` with a local HTTP server. The build checks internal routes, static assets, and link anchors.

Edit CSS variables in `assets/site.css` for colors and fonts. Shared layout, metadata, navigation, and content renderers are in `scripts/build.mjs`. `assets/site.js` only handles mobile navigation. The homepage photo uses responsive sizes from Pexels and the page includes photographer credit.

## GitHub Pages and contributors

Use the organization-owned public repository named `nsf-eir-healthcare-ai.github.io`. In repository **Settings → Pages**, choose **GitHub Actions**. The workflow checks pull requests and deploys approved updates after merge to `main`. Verify the first deployment in **Actions** and open the URL reported by the `github-pages` environment.

Use individual GitHub accounts. Organization owners administer membership. Grant repository write access to contributors who maintain content and reserve admin access for maintainers. Review pull requests for accuracy, public-release approval, link validity, and accessibility. Require checks and review through branch rules where available. Keep at least two maintainers who can recover the organization.

For a future custom domain, configure DNS and HTTPS in **Settings → Pages** and set the repository Actions variable `SITE_URL` to the canonical HTTPS origin without a trailing slash. The site uses root-relative URLs for organization-level hosting.

## Content awaiting confirmation

Add a designated project inbox and the verified NSF award record link when confirmed. Add publications, resources, student profiles, and institutional headshots only when approved. The existing kickoff listing is based on the confirmed November 30, 2026 project event.
