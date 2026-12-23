import { getCollection } from "astro:content";
import type { Digest } from "./digest";

const load = async (): Promise<Digest[]> =>
  (await getCollection("digests")).map((entry) => entry.data).sort((a, b) => b.date.localeCompare(a.date));
let built: Promise<Digest[]> | undefined;

/**
 * Every edition, newest first. Every page's layout asks for the latest one, so a build reads the
 * collection once and shares it: reading it per page made builds grow with the square of the archive.
 * Treat the result as read-only. The dev server reloads it, so new data shows without a restart.
 */
export async function allDigests(): Promise<Digest[]> {
  return import.meta.env.DEV ? load() : (built ??= load());
}

export async function latestDigest(): Promise<Digest | undefined> {
  return (await allDigests())[0];
}

/** Neighbouring editions and the running issue number, counted from the first edition. */
export function editionContext(digests: Digest[], date: string) {
  const index = digests.findIndex((digest) => digest.date === date);
  return { prev: digests[index + 1]?.date, next: index > 0 ? digests[index - 1].date : undefined, issue: digests.length - index };
}
