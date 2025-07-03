import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'headerSettings',
  title: 'Header & Navigation Settings',
  type: 'document',
  icon: () => '🧭',
  fields: [
    // Desktop Header Section
    defineField({
      name: 'desktopHeader',
      title: '🖥️ Desktop Header (Large Screens)',
      type: 'object',
      description: 'Header configuration for desktop and tablet screens (1050px and above)',
      options: {
        collapsible: true,
        collapsed: false
      },
      fields: [
        {
          name: 'logo',
          title: 'Desktop Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Logo displayed in the desktop header'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development',
              validation: rule => rule.required()
            },
            {
              name: 'link',
              title: 'Logo Link URL',
              type: 'string',
              initialValue: './',
              description: 'Where clicking the logo should navigate to'
            }
          ]
        },
        {
          name: 'navigationLinks',
          title: 'Desktop Navigation Links',
          type: 'array',
          description: 'Main navigation menu items (non-CTA links)',
          of: [
            {
              type: 'object',
              name: 'navLink',
              title: 'Navigation Link',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'Text displayed for this navigation link'
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  description: 'URL or anchor link (e.g., #contact, #services). Leave empty if this item has dropdown sub-items.'
                },
                {
                  name: 'hasDropdown',
                  title: 'Has Dropdown Menu',
                  type: 'boolean',
                  description: 'Enable this to show dropdown sub-items instead of direct link'
                },
                {
                  name: 'dropdownItems',
                  title: 'Dropdown Sub-Items',
                  type: 'array',
                  description: 'Sub-menu items shown in dropdown (only used when "Has Dropdown Menu" is enabled)',
                  hidden: ({parent}) => !parent?.hasDropdown,
                  of: [
                    {
                      type: 'object',
                      name: 'dropdownItem',
                      title: 'Dropdown Item',
                      fields: [
                        {
                          name: 'text',
                          title: 'Item Text',
                          type: 'string',
                          validation: rule => rule.required()
                        },
                        {
                          name: 'href',
                          title: 'Item URL',
                          type: 'string',
                          validation: rule => rule.required()
                        },
                        {
                          name: 'description',
                          title: 'Item Description (Optional)',
                          type: 'string',
                          description: 'Brief description shown under the item text'
                        }
                      ],
                      preview: {
                        select: {
                          title: 'text',
                          subtitle: 'href'
                        }
                      }
                    }
                  ]
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href',
                  hasDropdown: 'hasDropdown',
                  dropdownCount: 'dropdownItems.length'
                },
                prepare({title, subtitle, hasDropdown, dropdownCount}) {
                  return {
                    title: title,
                    subtitle: hasDropdown ? `Dropdown with ${dropdownCount || 0} items` : (subtitle || 'No URL set')
                  }
                }
              }
            }
          ],
          initialValue: [
            {text: 'OUR APPROACH', href: '#solution', hasDropdown: false},
            {text: 'OUR PARTNERS', href: '#partners', hasDropdown: false},
            {text: 'SERVICES', href: '#services', hasDropdown: false},
            {
              text: 'PROPERTIES', 
              hasDropdown: true,
              dropdownItems: [
                {text: 'Map', href: '/#properties', description: 'Interactive property map'},
                {text: 'All Properties', href: '/properties', description: 'Complete property listings'}
              ]
            }
          ]
        },
        {
          name: 'ctaButton',
          title: '🎯 Desktop CTA Button',
          type: 'object',
          description: 'The main call-to-action button in desktop header',
          fields: [
            {
              name: 'text',
              title: 'Button Text',
              type: 'string',
              initialValue: 'CONTACT US',
              validation: rule => rule.required(),
              description: 'Text for the desktop CTA button'
            },
            {
              name: 'href',
              title: 'Button URL',
              type: 'string',
              initialValue: '#contact',
              validation: rule => rule.required(),
              description: 'Where the CTA button should link to'
            }
          ]
        }
      ]
    }),

    // Mobile Menu Section
    defineField({
      name: 'mobileMenu',
      title: '📱 Mobile Menu (Small Screens)',
      type: 'object',
      description: 'Menu configuration for mobile and small screens (under 1050px)',
      options: {
        collapsible: true,
        collapsed: false
      },
      fields: [
        {
          name: 'logo',
          title: 'Mobile Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Logo displayed in the mobile menu bar'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development',
              validation: rule => rule.required()
            }
          ]
        },
        {
          name: 'menuIcon',
          title: 'Menu Toggle Icon',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Menu Icon Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Down arrow or hamburger icon to toggle mobile menu'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Menu Toggle',
              validation: rule => rule.required()
            }
          ]
        },
        {
          name: 'ctaButton',
          title: '🎯 Mobile CTA Button',
          type: 'object',
          description: 'The main call-to-action button shown in mobile menu bar',
          fields: [
            {
              name: 'text',
              title: 'Button Text',
              type: 'string',
              initialValue: 'CONTACT',
              validation: rule => rule.required(),
              description: 'Text for the mobile CTA button (keep short)'
            },
            {
              name: 'href',
              title: 'Button URL',
              type: 'string',
              initialValue: '#contact',
              validation: rule => rule.required(),
              description: 'Where the CTA button should link to'
            }
          ]
        },
        {
          name: 'navigationLinks',
          title: 'Mobile Navigation Links',
          type: 'array',
          description: 'Navigation menu items shown when mobile menu is expanded',
          of: [
            {
              type: 'object',
              name: 'mobileNavLink',
              title: 'Mobile Navigation Link',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'Text displayed for this navigation link'
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  description: 'URL or anchor link (e.g., #contact, #services). Leave empty if this item has dropdown sub-items.'
                },
                {
                  name: 'hasDropdown',
                  title: 'Has Dropdown Menu',
                  type: 'boolean',
                  description: 'Enable this to show dropdown sub-items instead of direct link'
                },
                {
                  name: 'dropdownItems',
                  title: 'Dropdown Sub-Items',
                  type: 'array',
                  description: 'Sub-menu items shown in dropdown (only used when "Has Dropdown Menu" is enabled)',
                  hidden: ({parent}) => !parent?.hasDropdown,
                  of: [
                    {
                      type: 'object',
                      name: 'mobileDropdownItem',
                      title: 'Mobile Dropdown Item',
                      fields: [
                        {
                          name: 'text',
                          title: 'Item Text',
                          type: 'string',
                          validation: rule => rule.required()
                        },
                        {
                          name: 'href',
                          title: 'Item URL',
                          type: 'string',
                          validation: rule => rule.required()
                        },
                        {
                          name: 'description',
                          title: 'Item Description (Optional)',
                          type: 'string',
                          description: 'Brief description shown under the item text'
                        }
                      ],
                      preview: {
                        select: {
                          title: 'text',
                          subtitle: 'href'
                        }
                      }
                    }
                  ]
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href',
                  hasDropdown: 'hasDropdown',
                  dropdownCount: 'dropdownItems.length'
                },
                prepare({title, subtitle, hasDropdown, dropdownCount}) {
                  return {
                    title: title,
                    subtitle: hasDropdown ? `Dropdown with ${dropdownCount || 0} items` : (subtitle || 'No URL set')
                  }
                }
              }
            }
          ],
          initialValue: [
            {text: 'HOME', href: './'},
            {text: 'OUR APPROACH', href: '#solution'},
            {text: 'OUR PARTNERS', href: '#partners'},
            {text: 'SERVICES', href: '#services'},
            {
              text: 'PROPERTIES', 
              hasDropdown: true,
              dropdownItems: [
                {text: 'Map', href: '/#properties', description: 'Interactive property map'},
                {text: 'All Properties', href: '/properties', description: 'Complete property listings'}
              ]
            },
            {text: 'CONTACT US', href: '#contact'}
          ]
        }
      ]
    })
  ],

  preview: {
    prepare() {
      return {
        title: 'Header & Navigation Settings',
        subtitle: 'Website header configuration'
      }
    }
  }
})
