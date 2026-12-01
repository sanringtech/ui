// The published @sanring/cli version, read from packages/cli/package.json at
// build time. The changesets "Version Packages" PR bumps that file, so the docs
// pick up the new version without a hand-edited constant.
//
// Only the `version` named import is used: esbuild tree-shakes the other
// top-level keys of the JSON module, so the rest of package.json never ships.
import { version } from '../../../../packages/cli/package.json';
import { cliVersionChangelog } from './pages/changelog/component-changelog';

export const cliVersion: string = version;

/** `true` when the version notes page has an entry for the current CLI version. */
export const cliVersionHasNotes = cliVersionChangelog.some((entry) => entry.version === cliVersion);

/** Fallback when the docs changelog has not caught up with a release yet. */
export const cliChangelogUrl = 'https://github.com/sanringtech/ui/blob/main/packages/cli/CHANGELOG.md';
