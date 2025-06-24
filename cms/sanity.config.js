import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemas';

export default defineConfig({
  name: 'ashton-gray-cms',
  title: 'Ashton Gray Content Management',

  projectId: 'yc5n5fy1',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Content')
          .items([
            // Homepage (singleton)
            S.listItem()
              .title('Homepage')
              .id('homepage')
              .child(
                S.document()
                  .schemaType('homepage')
                  .documentId('homepage')
                  .title('Homepage Content')
              ),

            // All other document types (if any are added later)
            ...S.documentTypeListItems().filter(
              (listItem) => !['homepage'].includes(listItem.getId())
            ),
          ]),
    }),
  ],

  schema: {
    types: schemaTypes,
  },

  // API configuration
  api: {
    projectId: 'yc5n5fy1',
    dataset: 'production',
  },

  // Studio configuration
  studio: {
    basePath: '/admin',
  },
});
