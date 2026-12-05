import { fileURLToPath } from 'node:url';
import { writeVariants } from '../lib/imgvariants.mjs';

export default function imageVariants() {
  return {
    name: 'vor-image-variants',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const files = await writeVariants(`${process.cwd()}/public`, outDir);
        logger.info(`wrote ${files.length} responsive WebP variants`);
      },
    },
  };
}
