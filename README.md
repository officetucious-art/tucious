# FlowForge

FlowForge is a Trello-style work management website built as a polished static prototype for a company team. It gives you a shared board for planning, assigning, tracking, and shipping work without needing a backend to get started.

## What it includes

- A branded dashboard hero with portfolio metrics
- A task composer for new work items
- Four workflow lanes: Backlog, In progress, Review, and Done
- Drag-and-drop task movement between columns
- Per-card status updates, delete actions, and a detail dialog
- Search, priority filtering, and assignee filtering
- Local persistence with `localStorage`
- JSON export for the full board state
- Sample company data you can reload at any time

## Run it

You can open [index.html](/Users/jatinwalia/Documents/Playground 3/index.html) directly in a browser, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173
```

## Files

- [index.html](/Users/jatinwalia/Documents/Playground 3/index.html) - page structure, board templates, and task dialog
- [styles.css](/Users/jatinwalia/Documents/Playground 3/styles.css) - visual system, layout, responsive behavior, and motion
- [app.js](/Users/jatinwalia/Documents/Playground 3/app.js) - task state, filters, drag-and-drop, metrics, persistence, and export

## Good next steps

- Connect the board to a real backend and multi-user auth
- Add editable task details, comments, and attachments
- Introduce multiple boards for different teams or departments
- Add activity history, notifications, and due-date reminders
- Create admin settings for company branding and workflow rules

## GitHub Pages deployment

This project now includes [deploy-pages.yml](/Users/jatinwalia/Documents/Playground%203/.github/workflows/deploy-pages.yml) so it can deploy automatically from the `main` branch using GitHub Actions.

Once the project is pushed to a GitHub repository:

1. Open the repository Settings in GitHub.
2. Go to Pages.
3. Set the source to `GitHub Actions` if prompted.
4. Push to `main` or rerun the workflow.
