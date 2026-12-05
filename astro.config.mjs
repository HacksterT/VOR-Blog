import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import imageVariants from './src/integrations/image-variants.mjs';

export default defineConfig({
  site: 'https://www.voiceofrepentance.com',
  output: 'static',
  // Astro 7 defaults compressHTML to 'jsx', which drops whitespace between inline
  // elements. true keeps the HTML-aware compression used through Astro 6.
  compressHTML: true,
  // Astro 7 renders Markdown with Satteri, which turns `--` into an en dash.
  // unified() keeps the remark/smartypants output (em dash) the site had on Astro 5.
  markdown: { processor: unified() },
  integrations: [sitemap(), imageVariants()],
  vite: {
    plugins: [tailwindcss()],
  },
});
