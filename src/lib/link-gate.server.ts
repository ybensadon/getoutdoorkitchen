import { indexableCityStatuses } from "./contractors";
import { isRecipesHubIndexable } from "./recipes";
import { computeLinkGate, type LinkGate } from "./link-gate";

/** Current link gate. The city part is kept in memory for 15 minutes (cityStatuses), and is empty during `next build`. */
export async function getLinkGate(): Promise<LinkGate> {
  const cities = await indexableCityStatuses();
  return computeLinkGate({ indexableCities: cities.length, recipesHubIndexable: isRecipesHubIndexable() });
}
