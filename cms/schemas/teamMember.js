import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  icon: () => '👤',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: rule => rule.required()
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: rule => rule.required()
    }),
    defineField({
      name: 'position',
      title: 'Job Title/Position',
      type: 'string',
      validation: rule => rule.required()
    }),
    defineField({
      name: 'department',
      title: 'Department',
      type: 'string',
      options: {
        list: [
          {title: 'Executive', value: 'executive'},
          {title: 'Development', value: 'development'},
          {title: 'Construction', value: 'construction'},
          {title: 'Leasing', value: 'leasing'},
          {title: 'Finance', value: 'finance'},
          {title: 'Operations', value: 'operations'},
          {title: 'Marketing', value: 'marketing'},
        ]
      }
    }),
    defineField({
      name: 'bio',
      title: 'Biography',
      type: 'text',
      rows: 6
    }),
    defineField({
      name: 'shortBio',
      title: 'Short Bio',
      type: 'text',
      rows: 2,
      description: 'Brief description for team listings'
    }),
    defineField({
      name: 'headshot',
      title: 'Professional Headshot',
      type: 'image',
      options: {
        hotspot: true
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        }
      ]
    }),
    defineField({
      name: 'contact',
      title: 'Contact Information',
      type: 'object',
      fields: [
        {name: 'email', type: 'email', title: 'Email Address'},
        {name: 'phone', type: 'string', title: 'Phone Number'},
        {name: 'directLine', type: 'string', title: 'Direct Line'},
        {name: 'mobile', type: 'string', title: 'Mobile Phone'},
      ]
    }),
    defineField({
      name: 'social',
      title: 'Social Media',
      type: 'object',
      fields: [
        {name: 'linkedin', type: 'url', title: 'LinkedIn Profile'},
        {name: 'twitter', type: 'url', title: 'Twitter Profile'},
        {name: 'instagram', type: 'url', title: 'Instagram Profile'},
      ]
    }),
    defineField({
      name: 'experience',
      title: 'Years of Experience',
      type: 'number'
    }),
    defineField({
      name: 'education',
      title: 'Education',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {name: 'institution', type: 'string', title: 'Institution'},
            {name: 'degree', type: 'string', title: 'Degree'},
            {name: 'field', type: 'string', title: 'Field of Study'},
            {name: 'year', type: 'number', title: 'Graduation Year'},
          ]
        }
      ]
    }),
    defineField({
      name: 'certifications',
      title: 'Certifications & Licenses',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        layout: 'tags'
      }
    }),
    defineField({
      name: 'specialties',
      title: 'Areas of Expertise',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        layout: 'tags'
      }
    }),
    defineField({
      name: 'achievements',
      title: 'Notable Achievements',
      type: 'array',
      of: [{type: 'text'}]
    }),
    defineField({
      name: 'orderRank',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first'
    }),
    defineField({
      name: 'featured',
      title: 'Featured Team Member',
      type: 'boolean',
      description: 'Show prominently on team page',
      initialValue: false
    }),
    defineField({
      name: 'active',
      title: 'Active Employee',
      type: 'boolean',
      description: 'Currently employed',
      initialValue: true
    }),
  ],
  
  preview: {
    select: {
      title: 'name',
      subtitle: 'position',
      media: 'headshot',
      department: 'department'
    },
    prepare(selection) {
      const {title, subtitle, media, department} = selection
      return {
        title,
        subtitle: `${subtitle} • ${department || 'No department'}`,
        media
      }
    }
  },
  
  orderings: [
    {
      title: 'Display Order',
      name: 'orderRank',
      by: [
        {field: 'orderRank', direction: 'asc'},
        {field: 'name', direction: 'asc'}
      ]
    },
    {
      title: 'Department',
      name: 'department',
      by: [
        {field: 'department', direction: 'asc'},
        {field: 'orderRank', direction: 'asc'}
      ]
    },
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}]
    }
  ]
})
