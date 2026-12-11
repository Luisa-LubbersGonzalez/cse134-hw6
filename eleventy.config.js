module.exports = function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy("style.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("dog-card.js");
    eleventyConfig.addPassthroughCopy("pictures");
    eleventyConfig.ignores.add("README.md");
    eleventyConfig.addPassthroughCopy("weather-now.js");
    eleventyConfig.addPassthroughCopy("planner.js");
};
