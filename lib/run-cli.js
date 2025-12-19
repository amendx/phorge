import { program } from "commander";
import chalk from "chalk";
import { initCommand } from "./commands/init.js";
import { newCommand } from "./commands/new.js";
import { configCommand } from "./commands/config.js";
import { customCommand } from "./commands/custom.js";

async function runCli(argv) {
  try {
    program
      .name("phorge")
      .description(
        chalk.blue("🔥 A universal CLI scaffolding tool for quickly generating components, styles, tests, and boilerplate for Vue, React, Angular, and Svelte.")
      )
      .version("0.1.0");

    // Init command - First time setup
    program
      .command("init")
      .description("Initialize Phorge configuration for the current project")
      .option("-g, --global", "Configure globally")
      .action(initCommand);

    // New command - Generate components
    program
      .command("new <type> <names...>")
      .description("Create new components, pages, or templates")
      .option("--vue3, --vue", "Use Vue 3 template")
      .option("--react", "Use React template")
      .option("--angular", "Use Angular template")
      .option("--svelte", "Use Svelte template")
      .option("--styles", "Generate style files")
      .option("--no-styles", "Skip style files")
      .option("--tests", "Generate test files") 
      .option("--no-tests", "Skip test files")
      .option("--docs", "Generate documentation files")
      .option("--no-docs", "Skip documentation files")
      .option("--scss", "Use SCSS for styles")
      .option("--postcss", "Use PostCSS for styles")
      .option("--stylus", "Use Stylus for styles")
      .option("--css", "Use plain CSS for styles")
      .option("--outputDir <dir>", "Output directory")
      .option("--customPath <path>", "Custom template path")
      .action(newCommand);

    // Config command - Update configurations
    program
      .command("config")
      .description("Update Phorge configuration")
      .argument("[action]", "Action: new, update, show, reset")
      .option("-g, --global", "Configure globally")
      .action(configCommand);

    // Custom command - Manage custom templates
    program
      .command("custom")
      .description("Manage custom templates")
      .argument("<action>", "Action: template, edit, list")
      .option("--framework <framework>", "Target framework")
      .action(customCommand);

    await program.parseAsync(argv, { from: "user" });
  } catch (error) {
    console.error(chalk.red("❌ Error:"), error.message);
    process.exit(1);
  }
}

export { runCli };
