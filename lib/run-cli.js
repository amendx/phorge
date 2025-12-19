import { program } from "commander";

async function runCli(argv) {
  program
    .name("phorge")
    .description(
      "A universal CLI scaffolding tool for quickly generating components, styles, tests, and boilerplate for Vue, React, Angular, and Svelte."
    )
    .version("0.1.0");

  const newComponent = program
    .command("new <type> <names...>") // <names...> = variadic argument
    .description("Create new components, pages, or templates")
    .action((type, names) => {
      console.log("Type:", type);
      console.log("Names:", names);

      names.forEach((name) => {
        console.log(`Generating ${type} named ${name}...`);
      });
    });
  await program.parseAsync(argv, { from: "user" });
}

export {
  runCli
};
