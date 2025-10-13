export const structure = (S) =>
  S.list()
    .title('Content')
    .items([
      // Singleton documents (Homepage, Header, Footer)
      S.listItem()
        .title('Homepage')
        .id('homepage')
        .child(S.document().schemaType('homepage').documentId('homepage')),

      S.listItem()
        .title('Header Settings')
        .id('headerSettings')
        .child(
          S.document().schemaType('headerSettings').documentId('headerSettings')
        ),

      S.listItem()
        .title('Footer')
        .id('footer')
        .child(S.document().schemaType('footer').documentId('footer')),

      S.divider(),

      // Properties and Brokers (keep existing structure)
      S.listItem()
        .title('Properties')
        .icon(() => '🏢')
        .child(S.documentTypeList('property').title('Properties')),

      S.listItem()
        .title('Brokers')
        .icon(() => '👔')
        .child(S.documentTypeList('broker').title('Brokers')),

      S.divider(),

      // NEW: Blog section grouped together
      S.listItem()
        .title('Blog')
        .icon(() => '📝')
        .child(
          S.list()
            .title('Blog')
            .items([
              // Blog Settings singleton
              S.listItem()
                .title('Blog Settings')
                .id('blogSettings')
                .icon(() => '⚙️')
                .child(
                  S.document()
                    .schemaType('blogSettings')
                    .documentId('blogSettings')
                ),

              S.divider(),

              // Posts organized by status
              S.listItem()
                .title('All Posts')
                .icon(() => '📰')
                .child(
                  S.documentTypeList('post')
                    .title('All Posts')
                    .defaultOrdering([
                      { field: 'publishedAt', direction: 'desc' },
                    ])
                ),

              S.listItem()
                .title('Published Posts')
                .icon(() => '✅')
                .child(
                  S.documentList()
                    .title('Published Posts')
                    .filter(
                      '_type == "post" && publishedAt < now() && !(_id in path("drafts.**"))'
                    )
                    .defaultOrdering([
                      { field: 'publishedAt', direction: 'desc' },
                    ])
                ),

              S.listItem()
                .title('Draft Posts')
                .icon(() => '✏️')
                .child(
                  S.documentList()
                    .title('Draft Posts')
                    .filter('_type == "post" && _id in path("drafts.**")')
                    .defaultOrdering([
                      { field: '_createdAt', direction: 'desc' },
                    ])
                ),

              S.listItem()
                .title('Scheduled Posts')
                .icon(() => '📅')
                .child(
                  S.documentList()
                    .title('Scheduled Posts')
                    .filter(
                      '_type == "post" && publishedAt > now() && !(_id in path("drafts.**"))'
                    )
                    .defaultOrdering([
                      { field: 'publishedAt', direction: 'asc' },
                    ])
                ),

              S.listItem()
                .title('Featured Posts')
                .icon(() => '⭐')
                .child(
                  S.documentList()
                    .title('Featured Posts')
                    .filter(
                      '_type == "post" && featured == true && !(_id in path("drafts.**"))'
                    )
                    .defaultOrdering([
                      { field: 'publishedAt', direction: 'desc' },
                    ])
                ),

              S.listItem()
                .title('Pillar Content')
                .icon(() => '📚')
                .child(
                  S.documentList()
                    .title('Pillar Content')
                    .filter(
                      '_type == "post" && pillarContent == true && !(_id in path("drafts.**"))'
                    )
                    .defaultOrdering([
                      { field: 'publishedAt', direction: 'desc' },
                    ])
                ),

              S.divider(),

              // Authors
              S.listItem()
                .title('Authors')
                .icon(() => '👤')
                .child(
                  S.documentTypeList('author')
                    .title('Authors')
                    .defaultOrdering([{ field: 'name', direction: 'asc' }])
                ),

              // Categories
              S.listItem()
                .title('Categories')
                .icon(() => '🏷️')
                .child(
                  S.documentTypeList('category')
                    .title('Categories')
                    .defaultOrdering([{ field: 'order', direction: 'asc' }])
                ),
            ])
        ),

      S.divider(),

      // Tracking scripts (keep existing structure)
      S.listItem()
        .title('Tracking Scripts')
        .child(S.documentTypeList('trackingScript').title('Tracking Scripts')),
    ]);
