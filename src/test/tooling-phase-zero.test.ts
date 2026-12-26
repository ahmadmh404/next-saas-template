import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Phase zero foundation (spec 0001) is config-level work: the deliverables
 * are files that drive lint, format, hooks, CI, and agent context. These
 * tests pin those deliverables so a regression in the tooling is caught.
 */
const root = resolve(__dirname, "../..");

const read = (rel: string) => readFileSync(resolve(root, rel), "utf8");

describe("phase zero foundation · tooling config", () => {
  it("keeps bun as the only package manager with one lockfile", () => {
    expect(existsSync(resolve(root, "bun.lock"))).toBe(true);
    expect(existsSync(resolve(root, "package-lock.json"))).toBe(false);
    // AC-5
  });

  it("defines the typecheck, format and format:check scripts", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts.typecheck).toBe("tsc --noEmit");
    expect(pkg.scripts.format).toContain("prettier --write");
    expect(pkg.scripts["format:check"]).toContain("prettier --check");
    // AC-2, AC-1
  });

  it("installs prettier, eslint-config-prettier and lefthook as dev dependencies", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.devDependencies.prettier).toBeTruthy();
    expect(pkg.devDependencies["eslint-config-prettier"]).toBeTruthy();
    expect(pkg.devDependencies.lefthook).toBeTruthy();
    // AC-1, AC-3
  });

  it("configures Prettier with a config and ignores generated and local skills folders", () => {
    expect(existsSync(resolve(root, ".prettierrc"))).toBe(true);
    const ignore = read(".prettierignore");
    expect(ignore).toContain(".agents");
    expect(ignore).toContain("node_modules");
    // AC-1
  });

  it("wires eslint-config-prettier into the ESLint flat config and ignores local skills", () => {
    const config = read("eslint.config.mjs");
    expect(config).toContain("eslint-config-prettier");
    expect(config).toContain(".agents/**");
    // AC-1
  });

  it("runs lint, format check and typecheck on staged files in the lefthook pre-commit hook", () => {
    const hook = read("lefthook.yml");
    expect(hook).toContain("pre-commit:");
    expect(hook).toContain("eslint");
    expect(hook).toContain("prettier --check");
    expect(hook).toContain("typecheck");
    // AC-3
  });

  it("runs lint, typecheck and test in CI on push and pull request", () => {
    const ci = read(".github/workflows/ci.yml");
    expect(ci).toContain("push:");
    expect(ci).toContain("pull_request:");
    expect(ci).toContain("oven-sh/setup-bun");
    expect(ci).toContain("--frozen-lockfile");
    expect(ci).toContain("bun run lint");
    expect(ci).toContain("bun run typecheck");
    expect(ci).toContain("bun run test");
    // AC-4
  });

  it("keeps the agent skills and their lockfile out of version control", () => {
    const gitignore = read(".gitignore");
    expect(gitignore).toContain("/.agents/skills/");
    expect(gitignore).toContain("/skills-lock.json");
    // AC-6
  });

  it("records the installed agent skills and recommended MCP servers in AGENTS.md", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("## Agent skills");
    const skillLines = agents
      .split(/\r?\n/)
      .filter(
        (line) => line.startsWith("- [") && line.includes("(.agents/skills/"),
      );
    expect(skillLines.length).toBeGreaterThanOrEqual(40);
    expect(agents).toContain("MCP servers:");
    expect(agents).toContain("Stripe (recommended)");
    // AC-6, AC-7
  });

  it("describes the installed tooling reality in AGENTS.md", () => {
    const agents = read("AGENTS.md");
    expect(agents).toContain("## Tooling");
    expect(agents).toContain("Prettier");
    expect(agents).toContain("lefthook");
    expect(agents).toContain("GitHub Actions");
    expect(agents).toContain("bun.lock");
    // AC-8
  });
});
