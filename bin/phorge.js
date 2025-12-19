#!/usr/bin/env node

import { runCli } from "../lib/run-cli.js";

async function main(argv) {
  try {
    await runCli(argv);
  } catch (error) {
    console.error("Error:", error.message || error);
    process.exit(1);
  }
}

main(process.argv.slice(2));
