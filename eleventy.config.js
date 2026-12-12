module.exports = async function (eleventyConfig) {
    const { HtmlBasePlugin } = await import("@11ty/eleventy");
    eleventyConfig.addPlugin(HtmlBasePlugin);
    eleventyConfig.addPassthroughCopy("style.css");
    eleventyConfig.addPassthroughCopy("theme.js");
    eleventyConfig.addPassthroughCopy("form.js");
    eleventyConfig.addPassthroughCopy("dog-card.js");
    eleventyConfig.addPassthroughCopy("weather-now.js");
    eleventyConfig.addPassthroughCopy("planner.js");
    eleventyConfig.addPassthroughCopy("pictures");
    eleventyConfig.ignores.add("README.md");
};

module.exports.config = {
    pathPrefix: "/cse134-hw6/"
};