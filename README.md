# Petalwake Studios

**Stories that awaken wonder.**

Petalwake Studios is an independent multidisciplinary creative studio exploring storytelling through film, animation, music, illustration, manga, and experimental digital media.

The studio combines original creative direction with web technology, human-directed AI-assisted development, and structured production workflows.

**Founded and directed by [Parker Chambliss](https://petalwakestudios.com/portfolio/).**

### Explore

- [Live Website](https://petalwakestudios.com)
- [Professional Portfolio](https://petalwakestudios.com/portfolio/)
- [The Last Winter (2026)](https://petalwakestudios.com/work/the-last-winter/)
- [LinkedIn](https://www.linkedin.com/in/parkerchambliss)

---

## About the Project

Petalwake Studios serves two complementary purposes.

**Creative Production**

A platform for developing and presenting original stories, animated films, manga, illustrations, music, and interactive digital experiences.

**Technical Development**

An independent environment for exploring modern web architecture, content management, deployment automation, software testing, AI-assisted implementation, and digital production workflows.

The website supports English and Japanese content, multimedia storytelling, interactive reading experiences, and private visitor correspondence.

Development is guided by a practical philosophy:

> Technology should support the creative vision, not replace it.

---

## Project Leadership

### Parker Chambliss

**IT Engineer | Technical Project Coordinator | Service Operations & AI-Assisted Development**

I founded and maintain Petalwake Studios as an independent creative and technical project alongside my professional work in managed IT services.

My background includes IT engineering, Apple technical operations, Microsoft 365 administration, project coordination, service delivery, and business process automation.

At Petalwake Studios, I apply those experiences to web development, creative production, technical experimentation, and structured AI-assisted workflows.

My responsibilities include:

- Creative direction and project planning
- Website architecture and technical decisions
- Development requirements and implementation oversight
- AI-assisted development orchestration
- Testing, troubleshooting, and validation
- Git-based version control
- Infrastructure and deployment management
- Bilingual content organization
- Creative production workflows
- Technical and operational documentation

AI tools assist with implementation, but human direction, review, and final acceptance remain central to the process.

**[Professional Portfolio & Online Résumé](https://petalwakestudios.com/portfolio/)**

---

## Technology Stack

Petalwake Studios is built using a modern web architecture with Cloudflare-based deployment and supporting services.

| Area | Technology |
|---|---|
| Web Framework | Astro 5 |
| Application Language | TypeScript |
| Frontend | HTML, CSS, Astro components |
| Hosting & Edge Runtime | Cloudflare Workers |
| Database | Cloudflare D1 |
| Content Management | Pages CMS |
| Bot Protection | Cloudflare Turnstile |
| Email Delivery | Resend |
| Version Control | Git and GitHub |
| Testing | TypeScript checks, project tests, Playwright |
| Deployment | Cloudflare Wrangler |
| Localization | English and Japanese |

The Cloudflare Worker deployment is configured through `wrangler.json` and `astro.config.mjs`.

The website uses the non-`www` domain as its canonical production host.

---

## Human-Directed AI Development

Petalwake Studios uses a human-in-the-loop development methodology.

AI-assisted tools support technical implementation, troubleshooting, documentation, and creative experimentation while project direction and final decisions remain under human control.

### Development Methodology

**1. Define**

Identify the creative or technical objective, requirements, constraints, and expected deliverables.

**2. Direct**

Translate requirements into structured instructions for AI-assisted implementation.

**3. Review**

Examine generated code, proposed changes, technical decisions, and creative outputs.

**4. Validate**

Test functionality, troubleshoot errors, and evaluate results against the original requirements.

**5. Refine**

Iterate through corrections and improvements until the deliverable meets its intended purpose.

**6. Maintain**

Preserve documentation, version history, and repeatable workflows for future development.

### Tools and Practices

Tools used across development and creative production include:

- Visual Studio Code
- Git and GitHub
- Microsoft Copilot
- GitHub Copilot
- Google Antigravity
- MCP tooling experiments
- Python scripting
- Blender
- DaVinci Resolve

AI-generated implementations are reviewed and tested rather than automatically accepted.

The goal is not autonomous development without oversight.

The goal is to combine human judgment, creative direction, and AI-assisted implementation to produce useful, maintainable deliverables.

---

## Studio Operations: PSOS v1.0

Petalwake Studios uses an Agile-inspired operating framework called **Petalwake Studios Operating System (PSOS) v1.0**.

The framework supports structured creative production and technical development.

Core areas include:

- Studio governance
- Project portfolio management
- Product backlogs
- Prioritization
- Agile-inspired planning
- Creative production procedures
- Technical documentation
- AI-agent operating guidance
- Task coordination
- Human review and acceptance

PSOS is intended to support practical project execution while preserving flexibility for creative work.

It is an independently developed operating framework, not a claim of formal enterprise Agile certification.

---

## Featured Creative Work

### The Last Winter (2026)

An original animated short developed through AI-assisted visual production under human creative direction.

The project combines cinematic storytelling, visual experimentation, editing, and iterative creative refinement.

- [View the Film](https://petalwakestudios.com/work/the-last-winter/)
- [Watch on YouTube](https://youtu.be/jdS6HNKDxRI)

### ISHI

An original bilingual illustrated narrative presented through a custom web reading experience.

The project combines visual storytelling, English/Japanese presentation, and interactive publishing.

- [Explore the Manga Collection](https://petalwakestudios.com/manga/)
- [View ISHI](https://petalwakestudios.com/featured-work/ishi/)

### Additional Creative Work

Petalwake Studios also develops:

- Original stories
- Digital artwork
- Animation projects
- Music and sound-based storytelling
- Experimental creative technology
- Interactive web experiences

[Explore Published Work](https://petalwakestudios.com/work/)

---

# Website Architecture & Operations

The following sections document the existing website structure, content-management conventions, deployment configuration, and verification procedures.

## Content Management

### Film and Creative Content

- Maintain verified film entries, descriptions, and YouTube URLs in `src/data/films.ts`.
- Keep production stages in `productionSteps`.
- Include only confirmed credits, release years, and project details.
- Add film thumbnails to `public/images/`.
- Reference thumbnails using their public paths in `FILMS`.

### Visual Assets

The homepage uses unbranded mountain-lake artwork with responsive WebP variants located at:

`public/images/petalwake-hero-*.webp`

Root-level concept boards and branded mockups are reference assets, not production backgrounds.

The original film thumbnail is retained as:

`the-last-winter-thumbnail-source.jpg`

The production website serves responsive WebP derivatives.

### Content Integrity

Creative project information should reflect verified production status.

Do not present unfinished work as published or released.

The Journal remains unpublished until genuine editorial content is available.

---

## Site Routes

The website supports English and Japanese routes.

| Route | Purpose |
|---|---|
| `/` and `/ja/` | Studio homepage |
| `/work/` and `/ja/work/` | Published films and creative work |
| `/work/the-last-winter/` | The Last Winter film page |
| `/manga/` and `/ja/manga/` | Manga collection |
| `/featured-work/ishi/` | ISHI bilingual reader |
| `/artwork/` and `/ja/artwork/` | Visual art gallery |
| `/discover-hope/` and `/ja/discover-hope/` | Discover Hope / 希望を見つける |
| `/for-tonight/` and `/ja/for-tonight/` | For Tonight / 今夜のために |
| `/letters/` and `/ja/letters/` | Letters / 手紙 |
| `/about/` and `/ja/about/` | Studio approach and values |
| `/privacy/` and `/ja/privacy/` | Privacy policy |
| `/portfolio/` | Professional portfolio |

Additional content routes include:

- `/for-tonight/when-you-feel-alone/`
- `/ja/for-tonight/when-you-feel-alone/`

### Legacy Redirects

Permanent redirects preserve access to older routes.

- `/gospel/` → `/discover-hope/`
- `/ja/gospel/` → `/ja/discover-hope/`
- `/contact/` → `/letters/`
- `/ja/contact/` → `/ja/letters/`
- `/films/the-last-winter/` → `/work/the-last-winter/`

Maintain these redirects when changing navigation or route structures.

---

## Letters & Private Correspondence

The Letters experience provides a private communication channel for visitors.

Available methods include:

- [LINE](https://line.me/ti/p/T5XCLqFt88)
- Private website letter form

Visitors may submit a message with a reply email address or anonymously without requesting a response.

Anonymous submissions use:

`wantsResponse: "no"`

### Technical Architecture

Private letters are:

1. Submitted through the website.
2. Validated by a Cloudflare Worker at `/api/contact`.
3. Checked using Cloudflare Turnstile.
4. Delivered through Resend.
5. Routed to a server-selected studio inbox.

Message contents are not stored in the website database.

See `PETALWAKE_FEATURE_SETUP.md` for:

- Provider configuration
- Required Worker secrets
- Rate limiting
- LINE asset verification
- Privacy and storage behavior
- Testing procedures

Do not commit private correspondence, credentials, API keys, or production secrets to the repository.

---

## Localization & Appearance

The website supports:

- English content
- Japanese content
- Responsive layouts
- System appearance
- Light mode
- Dark mode

Explicit language and appearance preferences are stored in browser `localStorage`.

Localization changes should preserve:

- Navigation consistency
- Route availability
- Metadata
- Accessibility
- Content meaning
- Japanese-language presentation

Japanese-facing content should be written appropriately for its audience rather than relying exclusively on literal translation.

---

## Search, SEO & Domain Configuration

### Canonical Domain

Production domain:

https://petalwakestudios.com

Sitemap:

https://petalwakestudios.com/sitemap-index.xml

The non-`www` domain is canonical.

### WWW Redirect

If the alternate host is enabled in Cloudflare, configure a permanent redirect:

From:

`https://www.petalwakestudios.com/*`

To:

`https://petalwakestudios.com/$1`

Do not serve duplicate content from both hosts.

### Google Search Console

After deployment:

1. Add a Domain property.
2. Verify ownership using the Cloudflare DNS TXT record.
3. Submit the sitemap.
4. Inspect homepage indexing.
5. Review Core Web Vitals.

For HTML-tag verification, add the token supplied by Google to:

`src/components/BaseHead.astro`

Do not use placeholder verification tokens.

### Bing Webmaster Tools

Add the Bing verification token to the same head component only after Bing provides the actual token.

### Structured Data

Use structured data only when the underlying publication information is verified.

The Last Winter page uses a verified YouTube link and click-to-load player.

Video structured data should not be added until the required publication metadata is verified.

---

## Development Commands

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the local Astro development server |
| `npm run build` | Create the production build |
| `npm run check` | Build, typecheck, and perform Wrangler dry-run checks |
| `npm run check:seo` | Validate generated HTML, sitemap, robots, metadata, and links |
| `npm run check:production` | Run production and SEO checks |
| `npm test` | Run project tests |
| `npm run deploy` | Deploy to Cloudflare |

### Recommended Local Verification

Before deploying changes:

```bash
npm run check
npm run check:seo
npm test
```

Run additional project-specific checks when relevant.

Browser-based testing may require Playwright dependencies.

Do not assume a successful build guarantees that all routes, interactive components, or production integrations work correctly.

---

## Deployment Practices

Development should follow a controlled process:

1. Review the current Git branch.
2. Inspect uncommitted changes.
3. Create or use an appropriate development branch.
4. Implement changes.
5. Review generated code and file modifications.
6. Run applicable tests.
7. Validate responsive behavior.
8. Check localization and accessibility.
9. Review deployment configuration.
10. Merge approved changes.
11. Deploy.
12. Validate the production website.

Maintain rollback awareness and preserve working functionality during iterative development.

---

## Privacy & Security

The repository and published website should not expose:

- Personal phone numbers
- Residential addresses
- Private correspondence
- API keys
- Authentication tokens
- Production secrets
- Confidential employer information

Public professional contact should use the studio's approved contact channels.

The public portfolio should not expose personal contact details through hidden HTML, structured data, or downloadable files.

See the website privacy policy for visitor-facing information about correspondence, Turnstile, Resend, Cloudflare Workers, and browser storage.

---

## Professional Portfolio

Petalwake Studios also serves as a practical record of independent technical and creative development.

The portfolio documents experience in:

- Web architecture
- Technical implementation
- AI-assisted development
- Creative direction
- Digital production
- Project documentation
- Human-in-the-loop workflows

**[View Parker Chambliss's Professional Portfolio](https://petalwakestudios.com/portfolio/)**

---

## Project Ownership

**Founder & Project Director:** Parker Chambliss

**Studio:** Petalwake Studios

**Website:** https://petalwakestudios.com

**Repository:** https://github.com/petalwakestudios-petalwakestudioscmyk/petalwake-studios

Petalwake Studios is an independent creative and technical project.

Its work is separate from Parker Chambliss's employment responsibilities at ACCi.

AI-assisted tools contribute to implementation and production under human direction, review, and validation.
