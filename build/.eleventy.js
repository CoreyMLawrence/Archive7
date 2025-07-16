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
