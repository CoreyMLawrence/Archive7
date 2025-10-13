import { defineConfig } from 'sanity';
import { deskTool } from 'sanity/desk';
import { schemaTypes } from './schemas';
import { structure } from './deskStructure.js';

export default defineConfig({
  name: 'ashton-gray-cms',
  title: 'Ashton Gray Content Management',

  projectId: 'yc5n5fy1',
  dataset: 'production',
  basePath: '/admin',

  plugins: [
    deskTool({
      structure: structure,
    }),
  ],

  schema: {
    types: schemaTypes,
  },
});
