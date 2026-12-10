import { runStub } from "./_stub.mjs";
// Phase 4: discover outdoor kitchen builders per city from open datasets (Foursquare OS Places, Overture Maps),
// then verify them against state license boards and the contractors' own websites. No third-party ratings.
// Open datasets are downloaded files, so no provider API keys are needed.
runStub("contractors", ["DATABASE_URL"]);
