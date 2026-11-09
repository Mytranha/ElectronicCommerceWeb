# Git workflow

Branches:
- `main`: stable/release-ready code
- `develop`: integration branch
- `feature/<short-name>`: individual work
- `fix/<short-name>`: bug fixes

Typical workflow:
```bash
git switch develop
git pull origin develop
git switch -c feature/product-list
# code and test
git status
git add frontend/src
git commit -m "feat(frontend): add product list"
git push -u origin feature/product-list
```
Open a PR into `develop`, request review, resolve feedback, and merge only after checks pass. Release from `develop` to `main` when the team agrees the build is ready.

Commit prefixes: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
