export default {
  name: 'property',
  title: 'Properties',
  type: 'document',
  fields: [
    {
      name: 'id',
      title: 'Property ID',
      type: 'string',
      description:
        'Unique identifier for the property (e.g., ag-avondale-haslet)',
      validation: (Rule) =>
        Rule.required()
          .regex(/^[a-z0-9-]+$/, {
            name: 'slug format',
            invert: false,
          })
          .error(
            'Property ID must be lowercase letters, numbers, and hyphens only'
          ),
    },
    {
      name: 'name',
      title: 'Property Name',
      type: 'string',
      description: 'Display name of the property',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'address',
      title: 'Address',
      type: 'string',
      description: 'Full address of the property',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'coordinates',
      title: 'Coordinates',
      type: 'object',
      fields: [
        {
          name: 'lat',
          title: 'Latitude',
          type: 'string',
          description: 'Latitude coordinate (as string for precision)',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'lng',
          title: 'Longitude',
          type: 'string',
          description: 'Longitude coordinate (as string for precision)',
          validation: (Rule) => Rule.required(),
        },
      ],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'availability',
      title: 'Availability',
      type: 'string',
      options: {
        list: [
          { title: 'Available', value: 'Available' },
          { title: 'Leased', value: 'Leased' },
          { title: 'Completed', value: 'Completed' },
        ],
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'size',
      title: 'Size',
      type: 'string',
      description: 'Total size of the property (e.g., 10,000 SF)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'available_space',
      title: 'Available Space',
      type: 'string',
      description: 'Available space range (e.g., 1,000-6,800 SF)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'co_tenants',
      title: 'Co-tenants',
      type: 'string',
      description: 'Current co-tenants or "TBD" if none',
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Detailed description of the property with bullet points',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'images',
      title: 'Property Images',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
          },
        },
      ],
      description: 'Array of property images for carousel display',
      validation: (Rule) =>
        Rule.required().min(1).error('At least one image is required'),
    },
    {
      name: 'brochure',
      title: 'Property Brochure',
      type: 'file',
      description: 'PDF brochure for the property',
      options: {
        accept: '.pdf',
      },
    },
    {
      name: 'broker',
      title: 'Assigned Broker',
      type: 'reference',
      to: [{ type: 'broker' }],
      description: 'Select the broker assigned to this property',
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'address',
      description: 'availability',
    },
    prepare(selection) {
      const { title, subtitle, description } = selection;
      return {
        title,
        subtitle,
        description: `Status: ${description}`,
      };
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
    {
      title: 'Name Z-A',
      name: 'nameDesc',
      by: [{ field: 'name', direction: 'desc' }],
    },
    {
      title: 'Availability',
      name: 'availability',
      by: [{ field: 'availability', direction: 'asc' }],
    },
  ],
};
