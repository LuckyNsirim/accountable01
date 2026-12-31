import { test as base, expect } from "@playwright/test";
export { expect };
export const test = base.extend<{ audit: void }>({
  audit: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") problems.push(msg.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));
      await page.context().route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "127.0.0.1" || url.protocol === "data:")
          return route.continue();
        problems.push("External request " + url.origin);
        return route.abort();
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});
