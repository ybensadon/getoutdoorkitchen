import { runStub } from "./_stub.mjs";
// Phase 2: search Unsplash, Pexels and Pixabay per page type; store license + attribution; editor approves.
runStub("photos", ["DATABASE_URL", "UNSPLASH_ACCESS_KEY", "PEXELS_API_KEY", "PIXABAY_API_KEY"]);
