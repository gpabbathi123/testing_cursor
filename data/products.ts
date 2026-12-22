import { assertCatalog, build } from "./build";
import { kids } from "./kids";
import { men } from "./men";
import { women } from "./women";

export const seeds = [...men, ...women, ...kids].map(build);

assertCatalog(seeds);
