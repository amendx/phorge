import inquirer from 'inquirer';
import chalk from 'chalk';

/**
 * Framework selection prompts
 */
const FRAMEWORK_CHOICES = [
  { name: 'Vue.js', value: 'vue' },
  { name: 'React', value: 'react' },
  { name: 'Angular', value: 'angular' },
  { name: 'Svelte', value: 'svelte' }
];

/**
 * Docs/SSG options per framework
 */
const DOCS_OPTIONS = {
  vue: [
    { name: 'VuePress', value: 'vuepress' },
    { name: 'VitePress', value: 'vitepress' },
    { name: 'VueDocs', value: 'vuedocs' },
    { name: 'None', value: null }
  ],
  react: [
    { name: 'Docusaurus', value: 'docusaurus' },
    { name: 'Storybook', value: 'storybook' },
    { name: 'Gatsby', value: 'gatsby' },
    { name: 'None', value: null }
  ],
  angular: [
    { name: 'Compodoc', value: 'compodoc' },
    { name: 'Storybook', value: 'storybook' },
    { name: 'None', value: null }
  ],
  svelte: [
    { name: 'SvelteKit', value: 'sveltekit' },
    { name: 'Storybook', value: 'storybook' },
    { name: 'None', value: null }
  ]
};

/**
 * Testing options per framework
 */
const TESTING_OPTIONS = {
  vue: [
    { name: 'Jest + Vue Test Utils', value: 'jest' },
    { name: 'Vitest + Vue Test Utils', value: 'vitest' },
    { name: 'Cypress', value: 'cypress' },
    { name: 'None', value: null }
  ],
  react: [
    { name: 'Jest + React Testing Library', value: 'jest' },
    { name: 'Vitest + React Testing Library', value: 'vitest' },
    { name: 'Cypress', value: 'cypress' },
    { name: 'None', value: null }
  ],
  angular: [
    { name: 'Jasmine + Karma', value: 'jasmine' },
    { name: 'Jest', value: 'jest' },
    { name: 'Cypress', value: 'cypress' },
    { name: 'None', value: null }
  ],
  svelte: [
    { name: 'Jest + Svelte Testing Library', value: 'jest' },
    { name: 'Vitest + Svelte Testing Library', value: 'vitest' },
    { name: 'Cypress', value: 'cypress' },
    { name: 'None', value: null }
  ]
};

/**
 * Style preprocessor options
 */
const STYLE_CHOICES = [
  { name: 'PostCSS', value: 'postcss' },
  { name: 'SCSS/Sass', value: 'scss' },
  { name: 'Stylus', value: 'stylus' },
  { name: 'Plain CSS', value: 'css' }
];

/**
 * Main configuration prompts
 */
async function getInitialConfiguration() {
  console.log(chalk.blue('\n🔥 Welcome to Phorge Configuration!\n'));
  console.log(chalk.gray('Let\'s set up your development environment preferences.\n'));

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'framework',
      message: 'Which framework are you using?',
      choices: FRAMEWORK_CHOICES,
      default: 'vue'
    }
  ]);

  const { framework } = answers;

  // Framework-specific docs options
  const docsAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'docs',
      message: `Using docs/SSG? Which:`,
      choices: DOCS_OPTIONS[framework],
      default: DOCS_OPTIONS[framework][0]?.value
    }
  ]);

  // Framework-specific testing options
  const testingAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'testing',
      message: 'Using test files? Which:',
      choices: TESTING_OPTIONS[framework],
      default: TESTING_OPTIONS[framework][0]?.value
    }
  ]);

  // Style preprocessor options
  const styleAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'styles',
      message: 'Using Style pre-processors? Which:',
      choices: STYLE_CHOICES,
      default: 'css'
    }
  ]);

  // Custom templating option
  const customAnswer = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'customTemplating',
      message: 'Using custom templating?',
      default: false
    }
  ]);

  let customTemplatesPath = null;
  if (customAnswer.customTemplating) {
    const pathAnswer = await inquirer.prompt([
      {
        type: 'input',
        name: 'customTemplatesPath',
        message: 'Enter the path to your custom templates directory:',
        default: './phorge-templates',
        validate: (input) => {
          if (!input.trim()) {
            return 'Please enter a valid path';
          }
          return true;
        }
      }
    ]);
    customTemplatesPath = pathAnswer.customTemplatesPath;
  }

  // Output directory
  const outputAnswer = await inquirer.prompt([
    {
      type: 'input',
      name: 'outputDir',
      message: 'Default output directory for components:',
      default: './src/components',
      validate: (input) => {
        if (!input.trim()) {
          return 'Please enter a valid directory path';
        }
        return true;
      }
    }
  ]);

  return {
    framework,
    docs: docsAnswer.docs,
    testing: testingAnswer.testing,
    styles: styleAnswer.styles,
    customTemplating: customAnswer.customTemplating,
    customTemplatesPath,
    outputDir: outputAnswer.outputDir
  };
}

/**
 * Update configuration prompts
 */
async function getConfigurationUpdates(currentConfig) {
  console.log(chalk.blue('\n🔧 Update Phorge Configuration\n'));
  console.log(chalk.gray('Current configuration:\n'));
  
  // Display current config
  Object.entries(currentConfig).forEach(([key, value]) => {
    if (key !== 'createdAt' && key !== 'updatedAt' && key !== 'version') {
      console.log(chalk.gray(`  ${key}: ${value || 'None'}`));
    }
  });

  console.log('');

  const whatToUpdate = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'updates',
      message: 'What would you like to update?',
      choices: [
        { name: 'Framework', value: 'framework' },
        { name: 'Documentation/SSG', value: 'docs' },
        { name: 'Testing framework', value: 'testing' },
        { name: 'Style preprocessor', value: 'styles' },
        { name: 'Custom templating', value: 'customTemplating' },
        { name: 'Output directory', value: 'outputDir' }
      ]
    }
  ]);

  const updates = {};
  
  for (const field of whatToUpdate.updates) {
    if (field === 'framework') {
      const answer = await inquirer.prompt([
        {
          type: 'list',
          name: 'framework',
          message: 'Which framework?',
          choices: FRAMEWORK_CHOICES,
          default: currentConfig.framework
        }
      ]);
      updates.framework = answer.framework;
    }
    
    if (field === 'docs') {
      const framework = updates.framework || currentConfig.framework;
      const answer = await inquirer.prompt([
        {
          type: 'list',
          name: 'docs',
          message: 'Which docs/SSG?',
          choices: DOCS_OPTIONS[framework],
          default: currentConfig.docs
        }
      ]);
      updates.docs = answer.docs;
    }
    
    if (field === 'testing') {
      const framework = updates.framework || currentConfig.framework;
      const answer = await inquirer.prompt([
        {
          type: 'list',
          name: 'testing',
          message: 'Which testing framework?',
          choices: TESTING_OPTIONS[framework],
          default: currentConfig.testing
        }
      ]);
      updates.testing = answer.testing;
    }
    
    if (field === 'styles') {
      const answer = await inquirer.prompt([
        {
          type: 'list',
          name: 'styles',
          message: 'Which style preprocessor?',
          choices: STYLE_CHOICES,
          default: currentConfig.styles
        }
      ]);
      updates.styles = answer.styles;
    }
    
    if (field === 'customTemplating') {
      const answer = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'customTemplating',
          message: 'Enable custom templating?',
          default: currentConfig.customTemplating
        }
      ]);
      updates.customTemplating = answer.customTemplating;
      
      if (answer.customTemplating) {
        const pathAnswer = await inquirer.prompt([
          {
            type: 'input',
            name: 'customTemplatesPath',
            message: 'Custom templates directory path:',
            default: currentConfig.customTemplatesPath || './phorge-templates'
          }
        ]);
        updates.customTemplatesPath = pathAnswer.customTemplatesPath;
      } else {
        updates.customTemplatesPath = null;
      }
    }
    
    if (field === 'outputDir') {
      const answer = await inquirer.prompt([
        {
          type: 'input',
          name: 'outputDir',
          message: 'Default output directory:',
          default: currentConfig.outputDir
        }
      ]);
      updates.outputDir = answer.outputDir;
    }
  }

  return updates;
}

export {
  getInitialConfiguration,
  getConfigurationUpdates,
  FRAMEWORK_CHOICES,
  DOCS_OPTIONS,
  TESTING_OPTIONS,
  STYLE_CHOICES
};