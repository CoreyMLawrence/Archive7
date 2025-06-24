import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  icon: () => '🏠',
  fields: [
    defineField({
      name: 'title',
      title: 'Page Title',
      type: 'string',
      description: 'This appears in the browser tab and search results',
      initialValue: 'Ashton Gray | Medical Retail Development Reimagined',
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      description: 'This appears in search engine results',
      initialValue:
        'Ashton Gray - Medical Retail Development Reimagined. We build and own premier medical spaces so healthcare providers can focus on patients, not property.',
    }),

    // Site Images Section (global images used across the site)
    defineField({
      name: 'siteImages',
      title: 'Site Images',
      type: 'object',
      description: 'Global images used throughout the site',
      fields: [
        {
          name: 'favicon',
          title: 'Favicon',
          type: 'image',
          description: 'Site favicon (appears in browser tab)',
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alt text',
              initialValue: 'Ashton Gray Favicon',
            },
          ],
        },
        {
          name: 'logo',
          title: 'Main Logo',
          type: 'image',
          description: 'Main site logo used in header and footer',
          options: { collapsible: false, collapsed: false },
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alt text',
              initialValue: 'Ashton Gray Logo',
            },
          ],
        },
        {
          name: 'mobileMenuIcon',
          title: 'Mobile Menu Icon',
          type: 'image',
          description: 'Down arrow icon for mobile menu toggle',
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alt text',
              initialValue: 'Menu Toggle',
            },
          ],
        },
      ],
    }),

    // Header Section
    defineField({
      name: 'header',
      title: 'Header',
      type: 'object',
      fields: [
        {
          name: 'navigation',
          title: 'Navigation Menu',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'label', type: 'string', title: 'Menu Label' },
                {
                  name: 'anchor',
                  type: 'string',
                  title: 'Anchor Link (e.g., #solution)',
                },
                {
                  name: 'isButton',
                  type: 'boolean',
                  title: 'Style as Button',
                  initialValue: false,
                },
              ],
            },
          ],
          initialValue: [
            { label: 'OUR APPROACH', anchor: '#solution' },
            { label: 'OUR PARTNERS', anchor: '#partners' },
            { label: 'SERVICES', anchor: '#services' },
            { label: 'PROPERTIES', anchor: '#properties' },
            { label: 'CONTACT US', anchor: '#contact', isButton: true },
          ],
        },
      ],
    }),

    // Hero Section
    defineField({
      name: 'hero',
      title: 'Hero Section',
      type: 'object',
      fields: [
        {
          name: 'heading',
          title: 'Main Heading',
          type: 'object',
          fields: [
            {
              name: 'line1',
              type: 'string',
              title: 'Line 1',
              initialValue: 'BUILT FOR',
            },
            {
              name: 'line2',
              type: 'string',
              title: 'Line 2',
              initialValue: 'GROWTH',
            },
            {
              name: 'line3',
              type: 'string',
              title: 'Line 3 (Gradient)',
              initialValue: 'DESIGNED',
            },
            {
              name: 'line4',
              type: 'string',
              title: 'Line 4 (Gradient)',
              initialValue: 'FOR IMPACT',
            },
          ],
        },
        {
          name: 'subheading',
          title: 'Subheading',
          type: 'text',
          initialValue:
            'As the fastest growing medically-anchored developer and investment manager in the U.S. we merge retail convenience with medical necessity.',
        },
        {
          name: 'videos',
          title: 'Hero Videos',
          type: 'object',
          fields: [
            { name: 'mobile', type: 'file', title: 'Mobile Video (MP4)' },
            { name: 'tablet', type: 'file', title: 'Tablet Video (MP4)' },
            { name: 'desktop', type: 'file', title: 'Desktop Video (MP4)' },
            { name: 'poster', type: 'image', title: 'Video Poster Image' },
          ],
        },
        {
          name: 'backgroundImage',
          title: 'Hero Background Image',
          type: 'image',
          description:
            'Background image for the hero section (alternative to video)',
          options: {
            hotspot: true,
          },
          fields: [
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description: 'Important for accessibility and SEO',
            },
          ],
        },
        {
          name: 'profileImage',
          title: 'Profile/Feature Image',
          type: 'image',
          description: 'Main profile or feature image displayed in hero',
          options: {
            hotspot: true,
          },
          fields: [
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              description: 'Describe the image for screen readers',
            },
          ],
        },
      ],
    }),

    // Challenge Section
    defineField({
      name: 'challengeSection',
      title: 'Challenge Section',
      type: 'object',
      fields: [
        {
          name: 'highlightText',
          title: 'Highlight Text Sections',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'text', type: 'text', title: 'Text' },
                { name: 'order', type: 'number', title: 'Display Order' },
              ],
            },
          ],
          initialValue: [
            {
              text: "Healthcare is evolving and we're building the spaces that fuel its future.",
              order: 1,
            },
            {
              text: 'Our developments generate long-term value while expanding commerce opportunities.',
              order: 2,
            },
            {
              text: "We're shaping the next generation of retail healthcare real estate.",
              order: 3,
            },
          ],
        },
      ],
    }),

    // Our Approach Section
    defineField({
      name: 'approachSection',
      title: 'Our Approach Section',
      type: 'object',
      fields: [
        {
          name: 'sectionTitle',
          title: 'Section Title',
          type: 'string',
          initialValue: 'Our Approach',
        },
        {
          name: 'realEstateTab',
          title: 'Real Estate Tab',
          type: 'object',
          fields: [
            {
              name: 'tabLabel',
              type: 'string',
              title: 'Tab Label',
              initialValue: 'For Real Estate',
            },
            {
              name: 'accordionItems',
              title: 'Accordion Items',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'title', type: 'string', title: 'Title' },
                    { name: 'content', type: 'text', title: 'Content' },
                    { name: 'order', type: 'number', title: 'Order' },
                  ],
                },
              ],
              initialValue: [
                {
                  title: 'Real Estate Expertise',
                  content:
                    "With decades of industry expertise and real estate experience, we're committed to creating spaces where healthcare and retail thrive.",
                  order: 1,
                },
                {
                  title: 'Full-Service Developer',
                  content:
                    'As a vertically integrated developer we manage each step of the process from site selection and construction to long-term asset management.',
                  order: 2,
                },
                {
                  title: 'Driving Commerce',
                  content:
                    'We partner with national franchises, quick-service restaurants, banking institutions, medical groups, and regional users to deliver essential, high-growth locations for our tenants and partners.',
                  order: 3,
                },
              ],
            },
            {
              name: 'metrics',
              title: 'Metrics for Each Accordion Item',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    {
                      name: 'accordionIndex',
                      type: 'number',
                      title: 'Accordion Item Index (0, 1, 2)',
                    },
                    {
                      name: 'metric1Value',
                      type: 'string',
                      title: 'Metric 1 Value',
                    },
                    {
                      name: 'metric1Label',
                      type: 'string',
                      title: 'Metric 1 Label',
                    },
                    {
                      name: 'metric2Value',
                      type: 'string',
                      title: 'Metric 2 Value',
                    },
                    {
                      name: 'metric2Label',
                      type: 'string',
                      title: 'Metric 2 Label',
                    },
                    { name: 'tagline', type: 'string', title: 'Tagline' },
                  ],
                },
              ],
              initialValue: [
                {
                  accordionIndex: 0,
                  metric1Value: '#1',
                  metric1Label: 'Medtail Developer in the U.S.',
                  metric2Value: '$1B+',
                  metric2Label: 'Collective Execution',
                  tagline: 'Retail Healthcare Specialists',
                },
                {
                  accordionIndex: 1,
                  metric1Value: '150+',
                  metric1Label: 'Completed Developments',
                  metric2Value: '7+ YRS',
                  metric2Label: 'Founded in 2018',
                  tagline: 'Vertically Integrated Approach',
                },
                {
                  accordionIndex: 2,
                  metric1Value: '100+',
                  metric1Label: 'Active Properties',
                  metric2Value: '200+',
                  metric2Label: 'Active Tenants',
                  tagline: 'Essential High-Growth Locations',
                },
              ],
            },
          ],
        },
        {
          name: 'investorsTab',
          title: 'Investors Tab',
          type: 'object',
          fields: [
            {
              name: 'tabLabel',
              type: 'string',
              title: 'Tab Label',
              initialValue: 'For Investors',
            },
            {
              name: 'accordionItems',
              title: 'Accordion Items',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    { name: 'title', type: 'string', title: 'Title' },
                    { name: 'content', type: 'text', title: 'Content' },
                    { name: 'order', type: 'number', title: 'Order' },
                  ],
                },
              ],
              initialValue: [
                {
                  title: 'Why It Works',
                  content:
                    'We manage private investment vehicles available to accredited investors. Our investment strategies are offered through private placements with qualified investors through private funds focused on real estate.',
                  order: 1,
                },
                {
                  title: 'Proven Track Record',
                  content:
                    'Our founding team fuses total alignment, development expertise, and proven execution delivering overall excellence.',
                  order: 2,
                },
                {
                  title: 'Stable, Long-Term Assets',
                  content:
                    'Medically-anchored retail buildings with long-term leases spanning 10-15+ years, providing consistent returns and stability for investors seeking dependable income streams.',
                  order: 3,
                },
              ],
            },
            {
              name: 'metrics',
              title: 'Metrics for Each Accordion Item',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    {
                      name: 'accordionIndex',
                      type: 'number',
                      title: 'Accordion Item Index (0, 1, 2)',
                    },
                    {
                      name: 'metric1Value',
                      type: 'string',
                      title: 'Metric 1 Value',
                    },
                    {
                      name: 'metric1Label',
                      type: 'string',
                      title: 'Metric 1 Label',
                    },
                    {
                      name: 'metric2Value',
                      type: 'string',
                      title: 'Metric 2 Value',
                    },
                    {
                      name: 'metric2Label',
                      type: 'string',
                      title: 'Metric 2 Label',
                    },
                    { name: 'tagline', type: 'string', title: 'Tagline' },
                  ],
                },
              ],
              initialValue: [
                {
                  accordionIndex: 0,
                  metric1Value: '208k+ SF',
                  metric1Label: 'Medically-anchored retail',
                  metric2Value: '100%',
                  metric2Label: 'Current Occupancy',
                  tagline: 'Recession resistant stability',
                },
                {
                  accordionIndex: 1,
                  metric1Value: '$400M+',
                  metric1Label: 'total development',
                  metric2Value: '50+',
                  metric2Label: 'Property exits',
                  tagline: '<7% Average Disposition CAP Rate',
                },
                {
                  accordionIndex: 2,
                  metric1Value: '10+',
                  metric1Label: 'Year lease terms*',
                  metric2Value: '',
                  metric2Label: '',
                  tagline: 'Reliable, long-term tenants',
                },
              ],
            },
            {
              name: 'disclaimer',
              title: 'Disclaimer Text',
              type: 'text',
              initialValue:
                '**The information on this website is not an offer to sell or a solicitation of an offer to buy any securities. Investments are offered only through a private placement memorandum to accredited investors who meet certain eligibility requirements. This material is for informational purposes only and is intended for qualified and accredited investors. It does not constitute an offer, recommendation, or financial advice.',
            },
          ],
        },
      ],
    }),

    // Partners Section
    defineField({
      name: 'partnersSection',
      title: 'Partners Section',
      type: 'object',
      fields: [
        {
          name: 'sectionTitle',
          title: 'Section Title',
          type: 'string',
          initialValue: 'Our Trusted Partners',
        },
        {
          name: 'partnerLogos',
          title: 'Partner Logos',
          type: 'array',
          of: [
            {
              type: 'image',
              options: { collapsible: false, collapsed: false },
              fields: [
                { name: 'alt', type: 'string', title: 'Alt text' },
                { name: 'partnerName', type: 'string', title: 'Partner Name' },
              ],
            },
          ],
        },
      ],
    }),

    // Services Section - Unified Structure
    defineField({
      name: 'servicesSection',
      title: 'Services Section',
      type: 'object',
      description:
        'Complete services section content including main services and additional services',
      options: {
        collapsible: true,
        collapsed: false,
      },
      fields: [
        // Section Header
        {
          name: 'sectionTitle',
          title: 'Services Section Title',
          type: 'string',
          initialValue: 'Our Services',
          description: 'Main title for the entire services section',
        },

        // Main Services
        {
          name: 'mainServices',
          title: 'Main Services',
          type: 'object',
          options: {
            collapsible: true,
            collapsed: false,
          },
          fields: [
            {
              name: 'leasingService',
              title: 'Leasing Service',
              type: 'object',
              options: {
                collapsible: true,
                collapsed: false,
              },
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Leasing',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'pink', 'purple', 'cyan'] },
                  initialValue: 'blue',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'We know where growth starts',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    "Strong tenant mix is the heartbeat of any development. Our leasing approach combines decades of real estate expertise, targeted marketing, broker outreach, with a deep understanding of evolving consumer patterns to connect the right locations with the right tenants. Whether it's securing national brands, healthcare operators, or local users, our real estate team drives real growth with real results.",
                },
                {
                  name: 'layout',
                  type: 'string',
                  title: 'Layout Type',
                  options: {
                    list: ['card', 'spotlight', 'premium', 'immersive'],
                  },
                  initialValue: 'card',
                },
                {
                  name: 'image',
                  type: 'image',
                  title: 'Service Image',
                  description:
                    'Main image for leasing service (used for card layout)',
                  options: {
                    hotspot: true,
                    collapsible: false,
                    collapsed: false,
                  },
                  fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
                },
                {
                  name: 'order',
                  type: 'number',
                  title: 'Display Order',
                  initialValue: 1,
                },
              ],
            },
            {
              name: 'developmentService',
              title: 'Development Service',
              type: 'object',
              options: {
                collapsible: true,
                collapsed: false,
              },
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Development',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'pink', 'purple', 'cyan'] },
                  initialValue: 'pink',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Geared for growth',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'From vision to vertical, our integrated development team manages the full lifecycle from design, engineering, managing each project with a detail-driven approach ensuring every milestone is met with optimal precision.',
                },
                {
                  name: 'layout',
                  type: 'string',
                  title: 'Layout Type',
                  options: {
                    list: ['card', 'spotlight', 'premium', 'immersive'],
                  },
                  initialValue: 'spotlight',
                },
                {
                  name: 'mainImage',
                  type: 'image',
                  title: 'Main Image',
                  description: 'Large main image for spotlight layout',
                  options: { collapsible: false, collapsed: false },
                  fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
                },
                {
                  name: 'smallImage1',
                  type: 'image',
                  title: 'Small Image 1',
                  description: 'First small image for spotlight layout',
                  options: { collapsible: false, collapsed: false },
                  fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
                },
                {
                  name: 'smallImage2',
                  type: 'image',
                  title: 'Small Image 2',
                  description: 'Second small image for spotlight layout',
                  options: { collapsible: false, collapsed: false },
                  fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
                },
                {
                  name: 'order',
                  type: 'number',
                  title: 'Display Order',
                  initialValue: 2,
                },
              ],
            },
            {
              name: 'constructionService',
              title: 'Construction Service',
              type: 'object',
              options: {
                collapsible: true,
                collapsed: false,
              },
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Construction',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'pink', 'purple', 'cyan'] },
                  initialValue: 'purple',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Where expertise meets execution',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'With decades of construction expertise and development experience, our team manages every development from ground-up builds to final delivery with precision, speed, and budget control driving long-term value.',
                },
                {
                  name: 'layout',
                  type: 'string',
                  title: 'Layout Type',
                  options: {
                    list: ['card', 'spotlight', 'premium', 'immersive'],
                  },
                  initialValue: 'premium',
                },
                {
                  name: 'image',
                  type: 'image',
                  title: 'Service Image',
                  description:
                    'Main image for construction service (used for premium layout)',
                  options: { collapsible: false, collapsed: false },
                  fields: [{ name: 'alt', type: 'string', title: 'Alt text' }],
                },
                {
                  name: 'order',
                  type: 'number',
                  title: 'Display Order',
                  initialValue: 3,
                },
              ],
            },
            {
              name: 'siteSelectionService',
              title: 'Site Selection Service',
              type: 'object',
              options: {
                collapsible: true,
                collapsed: false,
              },
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Site Selection',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'pink', 'purple', 'cyan'] },
                  initialValue: 'cyan',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Uncovering value beyond the map',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'We identify locations where healthcare meets high-demand retail. Our team curates the most viable locations with data-driven insights, deep market intelligence, demographic and retail analysis to identify high-growth locations aligned with your business goals. We go beyond the map to uncover opportunities others overlook ensuring long-term success from the start.',
                },
                {
                  name: 'layout',
                  type: 'string',
                  title: 'Layout Type',
                  options: {
                    list: ['card', 'spotlight', 'premium', 'immersive'],
                  },
                  initialValue: 'immersive',
                },
                {
                  name: 'video',
                  type: 'file',
                  title: 'Service Video',
                  description:
                    'Video for site selection service (used for immersive layout)',
                  options: { accept: 'video/*' },
                },
                {
                  name: 'order',
                  type: 'number',
                  title: 'Display Order',
                  initialValue: 4,
                },
              ],
            },
          ],
        },

        // Additional Services
        {
          name: 'additionalServices',
          title: 'Additional Services',
          type: 'object',
          options: {
            collapsible: true,
            collapsed: false,
          },
          fields: [
            {
              name: 'sectionTitle',
              title: 'Additional Services Title',
              type: 'string',
              initialValue: 'Additional Services',
            },
            {
              name: 'propertyManagementService',
              title: 'Property Management Service',
              type: 'object',
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Property Management',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'purple', 'orange', 'green'] },
                  initialValue: 'blue',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Long term tenant relationships',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'We prioritize proactive maintenance, strong tenant relationships to increase tenant occupancy and overall asset quality.',
                },
              ],
            },
            {
              name: 'legalService',
              title: 'Legal Service',
              type: 'object',
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Legal',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'purple', 'orange', 'green'] },
                  initialValue: 'purple',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Keep moving forward',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'Delivering comprehensive support with acquisitions, leasing, compliance, entitlements and more. We coordinate and manage various aspects of the project such as purchase and sale agreements, divestitures, development contracts, lease negotiations, title reviews, to ensure each project continues moving forward with confidence with every step.',
                },
              ],
            },
            {
              name: 'financeService',
              title: 'Finance Service',
              type: 'object',
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Finance',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'purple', 'orange', 'green'] },
                  initialValue: 'orange',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Strategic financial planning',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'Our finance team structures capital stacks that fuel our development pipeline, streamline funding, while maximizing returns to meet our trusted tenant and investor needs. Creating long-term investment strategies that keep projects moving forward with confidence every step of the way.',
                },
              ],
            },
            {
              name: 'assetManagementService',
              title: 'Asset Management Service',
              type: 'object',
              fields: [
                {
                  name: 'tag',
                  type: 'string',
                  title: 'Service Tag',
                  initialValue: 'Asset Management',
                },
                {
                  name: 'tagColor',
                  type: 'string',
                  title: 'Tag Color Class',
                  options: { list: ['blue', 'purple', 'orange', 'green'] },
                  initialValue: 'green',
                },
                {
                  name: 'title',
                  type: 'string',
                  title: 'Service Title',
                  initialValue: 'Responsive, reliable, results driven',
                },
                {
                  name: 'description',
                  type: 'text',
                  title: 'Description',
                  initialValue:
                    'Our team of asset management specialists optimize the best return for the asset, decreasing expenses, and minimizing risk of market fluctuations impact risk, to increase asset value and overall success.',
                },
              ],
            },
          ],
        },
      ],
    }),

    // Properties Section
    defineField({
      name: 'propertiesSection',
      title: 'Properties Section',
      type: 'object',
      fields: [
        {
          name: 'sectionTitle',
          title: 'Section Title',
          type: 'string',
          initialValue: 'Properties',
        },
        {
          name: 'mapLegend',
          title: 'Map Legend Items',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'status', type: 'string', title: 'Status Key' },
                { name: 'label', type: 'string', title: 'Display Label' },
              ],
            },
          ],
          initialValue: [
            { status: 'available', label: 'Available' },
            { status: 'development', label: 'In Development' },
            { status: 'completed', label: 'Completed' },
          ],
        },
      ],
    }),

    // Contact Section
    defineField({
      name: 'contactSection',
      title: 'Contact Section',
      type: 'object',
      fields: [
        {
          name: 'sectionTitle',
          title: 'Section Title',
          type: 'string',
          initialValue: 'Contact Us',
        },
        {
          name: 'realEstateTab',
          title: 'Real Estate Tab',
          type: 'object',
          fields: [
            {
              name: 'tabLabel',
              type: 'string',
              title: 'Tab Label',
              initialValue: 'For Real Estate',
            },
            {
              name: 'tagline',
              type: 'string',
              title: 'Tagline',
              initialValue: 'For Real Estate',
            },
            {
              name: 'heading',
              type: 'string',
              title: 'Heading',
              initialValue: "Let's Talk",
            },
            {
              name: 'defaultMessage',
              type: 'text',
              title: 'Default Message',
              initialValue:
                "I'm interested one of your properties online and want to learn more.",
            },
          ],
        },
        {
          name: 'investorsTab',
          title: 'Investors Tab',
          type: 'object',
          fields: [
            {
              name: 'tabLabel',
              type: 'string',
              title: 'Tab Label',
              initialValue: 'For Investors',
            },
            {
              name: 'tagline',
              type: 'string',
              title: 'Tagline',
              initialValue: 'For Investors',
            },
            {
              name: 'heading',
              type: 'string',
              title: 'Heading',
              initialValue: 'Expand your opportunities',
            },
            {
              name: 'defaultMessage',
              type: 'text',
              title: 'Default Message',
              initialValue:
                'I am a qualified investor able to discuss potential investment opportunities.',
            },
          ],
        },
        {
          name: 'contactMethods',
          title: 'Contact Methods',
          type: 'object',
          fields: [
            {
              name: 'phone',
              type: 'string',
              title: 'Phone Number',
              initialValue: '(405) 300-4003',
            },
            {
              name: 'email',
              type: 'email',
              title: 'Email Address',
              initialValue: 'info@ashtongray.com',
            },
          ],
        },
        {
          name: 'privacyNotice',
          title: 'Privacy Notice',
          type: 'text',
          initialValue:
            'We respect your privacy. Your information will only be used to respond to your inquiry.',
        },
      ],
    }),

    // Footer Section
    defineField({
      name: 'footer',
      title: 'Footer',
      type: 'object',
      fields: [
        {
          name: 'logo',
          title: 'Footer Logo',
          type: 'image',
          options: { collapsible: false, collapsed: false },
        },
        {
          name: 'tagline',
          title: 'Company Tagline',
          type: 'string',
          initialValue:
            'The #1 fastest growing medtail developer in the United States.',
        },
        {
          name: 'quickLinks',
          title: 'Quick Links',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'label', type: 'string', title: 'Link Label' },
                { name: 'anchor', type: 'string', title: 'Anchor Link' },
              ],
            },
          ],
          initialValue: [
            { label: 'Our Approach', anchor: '#solution' },
            { label: 'Services', anchor: '#services' },
            { label: 'Properties', anchor: '#properties' },
            { label: 'Our Partners', anchor: '#partners' },
            { label: 'Contact Us', anchor: '#contact' },
          ],
        },
        {
          name: 'serviceLinks',
          title: 'Service Links',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'label', type: 'string', title: 'Link Label' },
                { name: 'anchor', type: 'string', title: 'Anchor Link' },
              ],
            },
          ],
          initialValue: [
            { label: 'Leasing', anchor: '#service-leasing' },
            { label: 'Development', anchor: '#service-development' },
            { label: 'Construction', anchor: '#service-construction' },
            { label: 'Site Selection', anchor: '#service-site-selection' },
            { label: 'Asset Management', anchor: '#service-asset-management' },
          ],
        },
        {
          name: 'locations',
          title: 'Office Locations',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [{ name: 'address', type: 'text', title: 'Address' }],
            },
          ],
          initialValue: [
            {
              address:
                '600 N. Robinson Ave, Suite 1000\nOklahoma City, OK 73102',
            },
            { address: '3102 Maple Ave, Suite 260\nDallas, TX 75201' },
          ],
        },
        {
          name: 'socialLinks',
          title: 'Social Media Links',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'platform', type: 'string', title: 'Platform Name' },
                { name: 'url', type: 'url', title: 'URL' },
                {
                  name: 'icon',
                  type: 'string',
                  title: 'FontAwesome Icon Class',
                },
              ],
            },
          ],
          initialValue: [
            {
              platform: 'Facebook',
              url: 'https://www.facebook.com/Ashton-Gray-429080484298518/',
              icon: 'fab fa-facebook-f',
            },
            {
              platform: 'LinkedIn',
              url: 'https://www.linkedin.com/company/ashton-gray/',
              icon: 'fab fa-linkedin-in',
            },
            {
              platform: 'Instagram',
              url: 'https://www.instagram.com/ashtongray_ok/',
              icon: 'fab fa-instagram',
            },
            {
              platform: 'YouTube',
              url: 'https://www.youtube.com/channel/UCNumqX4QmpkaXIZd_ckT9Cw',
              icon: 'fab fa-youtube',
            },
          ],
        },
        {
          name: 'legalLinks',
          title: 'Legal Links',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'label', type: 'string', title: 'Link Label' },
                { name: 'url', type: 'string', title: 'URL' },
              ],
            },
          ],
          initialValue: [
            { label: 'Privacy Policy', url: './privacy-policy/' },
            { label: 'Terms of Use', url: './terms-of-use/' },
          ],
        },
      ],
    }),
  ],

  preview: {
    select: {
      title: 'title',
    },
    prepare(selection) {
      return {
        title: selection.title || 'Homepage',
        subtitle: 'Website Homepage Content',
      };
    },
  },
});
