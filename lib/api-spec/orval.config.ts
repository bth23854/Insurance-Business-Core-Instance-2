import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "./openapi.yaml",
    output: {
      mode: "single",
      target: "../../lib/api-client-react/src/generated/api.ts",
      schemas: "../../lib/api-client-react/src/generated/api.schemas.ts",
      client: "react-query",
      httpClient: "fetch",
      override: {
        mutator: { path: "../../lib/api-client-react/src/custom-fetch.ts", name: "customFetch" },
      },
    },
  },
  apiZod: {
    input: "./openapi.yaml",
    output: {
      mode: "single",
      target: "../../lib/api-zod/src/generated/api.ts",
      client: "zod",
    },
  },
});
