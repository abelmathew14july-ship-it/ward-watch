# GitHub setup (done by the maintainer)

1. Create the repository. Public, MIT licence.
2. Add all files from this pack, including hidden ones (`.github`, `.agents`, `.nvmrc`, `.gitignore`, `.gitleaks.toml`, `.prettierrc`, `.prettierignore`). Commit to `main`.
3. Settings -> Branches: protect `main`. Require a pull request, 1 approval, passing status checks and include administrators.
4. Edit `.github/CODEOWNERS` and replace `@YOUR-GITHUB-USERNAME`.
5. Create labels: `task`, `firmware`, `backend`, `frontend`, `security`, `hardware-needed`, `safety-critical`, `good first issue`, `help wanted`.
6. Create one Issue per task with the GitHub CLI:
   ```
   for f in tasks/TASK-*.md; do
     gh issue create --title "$(head -1 "$f" | sed 's/^# //')" --body-file "$f" --label task
   done
   ```
7. Create a GitHub Project with Backlog, In progress, In review, Done and add the issues.
8. Enable Discussions.
9. Settings -> Code security: enable secret scanning, push protection and Dependabot alerts.
10. Add the contact for private vulnerability reports to `docs/SECURITY.md`.
11. Install the third-party skills listed in `.agents/skills/README.md` and update `skills-lock.json`.
