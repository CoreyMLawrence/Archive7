import { defineConfig } from 'sanity';
import { deskTool } from 'sanity/desk';
import { schemaTypes } from './schemas';
import { FooterIcon } from './schemas/footer.js';

export default defineConfig({
  name: 'ashton-gray-cms',
  title: 'Ashton Gray Content Management',

  projectId: 'yc5n5fy1',
  dataset: 'production',
  basePath: '/admin',

  plugins: [
    deskTool({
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

            // Header & Navigation (singleton)
            S.listItem()
              .title('Header & Navigation')
              .id('headerSettings')
              .child(
                S.document()
                  .schemaType('headerSettings')
                  .documentId('headerSettings')
                  .title('Header & Navigation Settings')
              ),

            // Footer (singleton)
            S.listItem()
              .title('Footer')
              .id('footer')
              .icon(FooterIcon)
              .child(
                S.document()
                  .schemaType('footer')
                  .documentId('footer')
                  .title('Footer Content')
              ),

            // All other document types (if any are added later)
            ...S.documentTypeListItems().filter(
              (listItem) =>
                !['homepage', 'headerSettings', 'footer'].includes(
                  listItem.getId()
                )
            ),
          ]),
    }),
  ],

  schema: {
    types: schemaTypes,
  },
});
