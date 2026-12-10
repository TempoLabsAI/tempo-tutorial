# Tempo tutorial

This is the sample project every new Tempo user opens first. If you are exploring
it inside Tempo, edit anything you like: none of the rules below apply to you.

## For pull requests to TempoLabsAI/tempo-tutorial

Every time you open a pull request, or push to one, rebuild the pre-built
libraries and push the result to the same pull request:

1. `npm ci`
2. `(cd tempo && npm ci)`
3. `npm run prebuilt:generate`
4. If anything under `tempo/prebuilt/` changed, commit it and push it to the pull
   request branch.

Do this for every pull request, including ones that only change a canvas or the
sample app. Most of the time step 3 changes nothing.

Why: Tempo shows these canvases from the files in `tempo/prebuilt/` while npm
install is still running. If they do not match the libraries the code imports,
new users wait for the full install instead. No workflow rebuilds or checks
these files, so this step is the only thing keeping them current. Before you
finish, `npm run prebuilt:check` must pass.

Other rules for this repository:

- npm only. No pnpm, yarn or bun, no `packageManager` field, no other lockfile.
  See "This project uses npm, on purpose" in `README.md`.
- Never edit files under `tempo/prebuilt/` by hand.
