/**
 * Title-tag fitting. Search results cut titles at about 60 characters, so the full title
 * (page title plus the " · GetOutdoorKitchen" template suffix when it is kept) must fit in 60.
 */
export const TITLE_MAX = 60;
export const TITLE_BRAND = "GetOutdoorKitchen";
const SUFFIX = " · " + TITLE_BRAND;

/** Full length of a title once the site template is applied. */
export const fullTitleLength = (t: { title: string; absolute: boolean }) => t.title.length + (t.absolute ? 0 : SUFFIX.length);

/**
 * Recipe title tag. Prefers "Name (method recipe) · GetOutdoorKitchen", then "Name recipe · GetOutdoorKitchen";
 * if the brand does not fit it drops the brand before dropping the word "recipe" or the method.
 */
export function recipeTitle(name: string, methodShort: string): { title: string; absolute: boolean } {
  const withMethod = name + " (" + methodShort.toLowerCase() + " recipe)";
  const plain = name + " recipe";
  const tries: { title: string; absolute: boolean }[] = [
    { title: withMethod, absolute: false },
    { title: plain, absolute: false },
    { title: withMethod, absolute: true },
    { title: plain, absolute: true },
  ];
  return tries.find((t) => fullTitleLength(t) <= TITLE_MAX) ?? { title: name.slice(0, TITLE_MAX), absolute: true };
}
