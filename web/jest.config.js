export default {
  // A pretend browser, because tests run in Node, which has no page to draw on
  testEnvironment: "jsdom",
  // Jest can't read TypeScript or JSX by itself, so SWC turns them into plain JavaScript
  transform: {
    "^.+\\.tsx?$": [
      "@swc/jest",
      {
        jsc: {
          parser: { syntax: "typescript", tsx: true },
          transform: { react: { runtime: "automatic" } },
        },
      },
    ],
  },
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.ts"],
};
