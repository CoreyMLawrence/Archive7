module.exports = function (eleventyConfig) {
  // Copy static assets
  eleventyConfig.addPassthroughCopy('src/css');
  eleventyConfig.addPassthroughCopy('src/js');
  eleventyConfig.addPassthroughCopy('src/images');
  eleventyConfig.addPassthroughCopy('src/videos');
  eleventyConfig.addPassthroughCopy('src/fonts');
  eleventyConfig.addPassthroughCopy('src/customer-logos');
  eleventyConfig.addPassthroughCopy('src/logos');
  eleventyConfig.addPassthroughCopy('src/map');
  eleventyConfig.addPassthroughCopy('src/favicon.ico');

  // Copy Sanity assets (downloaded at build time)
  eleventyConfig.addPassthroughCopy('src/sanity-images');
  eleventyConfig.addPassthroughCopy('src/sanity-videos');

  // Copy components (including tracking scripts)
  eleventyConfig.addPassthroughCopy('components');

  // Watch for changes in CSS and JS
  eleventyConfig.addWatchTarget('src/css/');
  eleventyConfig.addWatchTarget('src/js/');

  // ========================================
  // BLOG FILTERS AND COLLECTIONS
  // ========================================

  // Date formatting filter
  eleventyConfig.addFilter('formatDate', function(date, format = 'long') {
    if (!date) return '';
    const d = new Date(date);
    if (format === 'long') {
      return d.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } else if (format === 'short') {
      return d.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } else if (format === 'iso') {
      return d.toISOString();
    }
    return d.toLocaleDateString('en-US');
  });

  // Portable Text to HTML filter
  eleventyConfig.addFilter('portableTextToHtml', function(blocks) {
    if (!blocks || !Array.isArray(blocks)) return '';
    
    let html = '';
    
    blocks.forEach(block => {
      if (block._type === 'block') {
        // Handle text blocks
        const style = block.style || 'normal';
        const children = block.children || [];
        
        let text = '';
        children.forEach(child => {
          if (child._type === 'span') {
            let content = child.text || '';
            
            // Apply marks
            if (child.marks && child.marks.length > 0) {
              child.marks.forEach(mark => {
                if (mark === 'strong') content = `<strong>${content}</strong>`;
                if (mark === 'em') content = `<em>${content}</em>`;
                if (mark === 'code') content = `<code>${content}</code>`;
              });
            }
            
            text += content;
          }
        });
        
        // Wrap in appropriate tag
        if (style === 'h2') html += `<h2>${text}</h2>\n`;
        else if (style === 'h3') html += `<h3>${text}</h3>\n`;
        else if (style === 'h4') html += `<h4>${text}</h4>\n`;
        else if (style === 'blockquote') html += `<blockquote>${text}</blockquote>\n`;
        else html += `<p>${text}</p>\n`;
      } else if (block._type === 'image') {
        // Handle inline images
        const alt = block.alt || '';
        const caption = block.caption || '';
        const localPath = block.localPath || '';
        
        if (localPath) {
          html += `<figure class="blog-image">`;
          html += `<img src="/${localPath}" alt="${alt}" loading="lazy" />`;
          if (caption) html += `<figcaption>${caption}</figcaption>`;
          html += `</figure>\n`;
        }
      } else if (block._type === 'object' && block.code) {
        // Handle code blocks
        const code = block.code || '';
        const language = block.language || 'text';
        const filename = block.filename || '';
        
        html += `<div class="code-block">`;
        if (filename) html += `<div class="code-filename">${filename}</div>`;
        html += `<pre><code class="language-${language}">${this.escapeHtml(code)}</code></pre>`;
        html += `</div>\n`;
      }
    });
    
    return html;
  });

  // Escape HTML helper
  eleventyConfig.addFilter('escapeHtml', function(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  });

  // Excerpt filter
  eleventyConfig.addFilter('excerpt', function(content, length = 200) {
    if (!content) return '';
    if (content.length <= length) return content;
    return content.substring(0, length).trim() + '...';
  });

  // Reading time filter
  eleventyConfig.addFilter('readingTime', function(wordCount) {
    if (!wordCount || wordCount === 0) return '1 min read';
    const minutes = Math.ceil(wordCount / 200);
    return `${minutes} min read`;
  });

  // Limit filter for arrays
  eleventyConfig.addFilter('limit', function(array, limit) {
    if (!Array.isArray(array)) return array;
    return array.slice(0, limit);
  });

  // Get posts by category
  eleventyConfig.addFilter('postsByCategory', function(posts, categoryId) {
    if (!posts || !categoryId) return [];
    return posts.filter(post => 
      post.categories && post.categories.some(cat => cat._id === categoryId)
    );
  });

  // Get posts by author
  eleventyConfig.addFilter('postsByAuthor', function(posts, authorId) {
    if (!posts || !authorId) return [];
    return posts.filter(post => post.author && post.author._id === authorId);
  });

  return {
    dir: {
      input: 'src',
      output: '_site',
      includes: '_includes',
      data: '_data',
    },
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    dataTemplateEngine: 'njk',
  };
};
