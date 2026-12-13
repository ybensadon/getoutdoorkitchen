import { permanentRedirect } from "next/navigation";

// The design-ideas gallery was a placeholder page. /ideas now permanently redirects (308) to the guides.
export default function IdeasPage() {
  permanentRedirect("/guides");
}
