# Portfolio Content Architecture

Portfolio entries are stored as structured JSON files separated from presentation components.

## Adding a Selected Work Project / Case Study

1. Create a new JSON file in `content/portfolio/projects/` (e.g., `04-new-project.json`).
2. Set `"publicationStatus": "published"` when ready to appear on `/portfolio/` and generate `/portfolio/<slug>/` + `/ja/portfolio/<slug>/`. Set `"draft"` to keep it out of public builds.
3. Explicitly separate human creative direction / technical implementation (`contributions.humanItems`) from any generative or AI-assisted elements (`contributions.aiItems`).

## Adding an Experiment to the Experimental Lab

1. Create a new JSON file in `content/portfolio/experiments/` (e.g., `01-kinetic-ink-study.json`).
2. Use one of the supported categories:
   - `generative-video`
   - `interactive-environments`
   - `procedural-worlds`
   - `ai-workflow-experiments`
   - `visual-systems`
   - `emerging-media`
3. Use one of the supported statuses:
   - `concept`
   - `in-progress`
   - `prototype`
   - `completed`
4. Set `"publicationStatus": "published"` to display it in Section C (Experimental Lab).
