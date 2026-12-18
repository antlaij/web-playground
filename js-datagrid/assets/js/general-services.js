/**
 * Version: 1.013
 */

let languages = { EN: "en", FR: "fr" };

/**
 * Global variable for Language on the page
 * Default value is 'en'
 */
let pageLanguage = languages.EN;

/**
 * Set pageLanguage with the language set in the html tag
 * <html  lang="en-ca">
 * or
 * <html  lang="fr-ca">
 */
(function () {
  let htmlEle = document.querySelector("html");
  if (htmlEle.hasAttribute("lang")) {
    let htmlLanguage = htmlEle.getAttribute("lang");
    if (/^(fr|fr-ca)$/i.test(htmlLanguage)) {
      pageLanguage = languages.FR;
    }
  }
})();

export { languages, pageLanguage };
