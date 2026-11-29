# Portfolio Content Architecture

Portfolio project records are stored as structured JSON files separated from presentation components.

## Adding a Selected Work Project / Case Study

1. Create a new JSON file in `content/portfolio/projects/` (e.g., `04-new-project.json`).
2. Set `"publicationStatus": "published"` when ready to appear on `/portfolio/` and generate `/portfolio/<slug>/` + `/ja/portfolio/<slug>/`. Set `"draft"` to keep it out of public builds.
3. Provide concise `landingMeta` (up to 3 key/value items) for the `/portfolio/` landing card, and keep extended stack, attribution (`contributions`), technical notes, and status/limitations inside the dedicated case study.
4. Explicitly separate Parker Chambliss's personal direction, architecture decisions, and review (`contributions.humanItems`) from any generative or AI-assisted elements (`contributions.aiItems`), and document collaboration context and experimental/incomplete areas honestly.

## Current Explorations

Active research directions live in `CURRENT_EXPLORATIONS` in `src/data/portfolio.ts` with restrained, accurate status labels (`researching`, `planned-research`, `early-exploration`, `ongoing-research`, `future-direction`). Do not present unbuilt directions as finished case studies.
