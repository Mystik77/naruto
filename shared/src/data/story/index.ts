// Story registry. To add a chapter: create chapterN.ts next to this file and add it below.
import type { Chapter, Stage } from "../../types";
import { chapter1 } from "./chapter1";

export const CHAPTERS: readonly Chapter[] = [chapter1];

/** Every stage, in story order. */
export const STAGES: readonly Stage[] = CHAPTERS.flatMap((c) => c.stages);

export const STAGE_BY_ID: ReadonlyMap<string, Stage> = new Map(STAGES.map((s) => [s.id, s]));
