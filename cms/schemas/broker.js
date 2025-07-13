export default {
  name: 'broker',
  title: 'Brokers',
  type: 'document',
  fields: [
    {
      name: 'firstName',
      title: 'First Name',
      type: 'string',
      description: 'First name of the broker',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'lastName',
      title: 'Last Name',
      type: 'string',
      description: 'Last name of the broker',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Job Title',
      type: 'string',
      description:
        'Professional title (e.g., Vice President, Real Estate Operations)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'photo',
      title: 'Profile Photo',
      type: 'image',
      description: 'Broker profile photo (will be saved as webp)',
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'email',
      title: 'Email Address',
      type: 'string',
      description: 'Broker email address',
      validation: (Rule) => Rule.required().email(),
    },
    {
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      description: 'Broker phone number (e.g., 405-300-4003)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'contact_info',
      title: 'Contact Message',
      type: 'text',
      description:
        'Custom message shown in broker section (e.g., "Ready to discuss this property? Contact Jenna directly.")',
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'title',
      media: 'photo',
    },
    prepare(selection) {
      const { title, subtitle, media } = selection;
      return {
        title,
        subtitle,
        media,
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
  ],
};
