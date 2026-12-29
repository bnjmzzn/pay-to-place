// src/lib/server/filter.js

// !TODO name filter, used for usernames and building names
// 1. RegExpMatcher from "obscenity" with englishDataset.build() and englishRecommendedTransformers.
// 2. Also reject names containing a BLOCKED_STRINGS term (env, comma separated, ignore case and empty terms).
// 3. Return false if either matches.
export function isNameAllowed(name) {
    return true;
}
