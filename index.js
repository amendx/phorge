import { runCli } from "./lib/run-cli.js";
 
async function main() {
  await runCli(process.argv);
}
 
main().catch((error) => {
  console.error("An unexpected error occurred:", error);
  process.exit(1);
});
