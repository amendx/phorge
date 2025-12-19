import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import inquirer from 'inquirer';
import { getCurrentConfig, saveConfig } from '../config/manager.js';
import { getTemplatesDir } from '../generators/template.js';

const TEMPLATE_TYPES = ['component', 'test', 'style', 'docs'];
const FRAMEWORKS = ['vue', 'react', 'angular', 'svelte'];

/**
 * Custom templates command handler
 */
async function customCommand(action, options) {
  try {
    switch (action) {
      case 'template':
        await manageTemplate(options);
        break;
      case 'edit':
        await editTemplate(options);
        break;
      case 'list':
        await listTemplates(options);
        break;
      case 'init':
        await initCustomTemplates(options);
        break;
      case 'copy':
        await copyDefaultTemplates(options);
        break;
      default:
        console.log(chalk.red(`❌ Unknown custom action: ${action}`));
        console.log(chalk.gray('Available actions: template, edit, list, init, copy'));
        showCustomHelp();
    }
  } catch (error) {
    console.error(chalk.red('❌ Error in custom command:'), error.message);
    process.exit(1);
  }
}

/**
 * Show help for custom command
 */
function showCustomHelp() {
  console.log(chalk.blue('\n🔧 Custom Templates Help\n'));
  console.log(chalk.white('Available commands:'));
  console.log(chalk.gray('  phorge custom init                 - Initialize custom templates directory'));
  console.log(chalk.gray('  phorge custom copy                 - Copy default templates to custom directory'));
  console.log(chalk.gray('  phorge custom template --framework vue - Create/edit template'));
  console.log(chalk.gray('  phorge custom edit --framework vue    - Edit existing template'));
  console.log(chalk.gray('  phorge custom list                     - List all custom templates'));
  console.log('');
}

/**
 * Initialize custom templates directory
 */
async function initCustomTemplates(options) {
  const config = await getCurrentConfig();
  
  console.log(chalk.blue('🎨 Initialize Custom Templates\n'));
  
  // Get custom templates path
  let customPath = config.customTemplatesPath || './phorge-templates';
  
  if (!config.customTemplatesPath) {
    const pathAnswer = await inquirer.prompt([
      {
        type: 'input',
        name: 'customPath',
        message: 'Enter the path for your custom templates directory:',
        default: './phorge-templates',
        validate: (input) => {
          if (!input.trim()) {
            return 'Please enter a valid path';
          }
          return true;
        }
      }
    ]);
    customPath = pathAnswer.customPath;
  }
  
  const resolvedPath = path.resolve(customPath);
  
  try {
    // Create directory structure
    for (const framework of FRAMEWORKS) {
      const frameworkDir = path.join(resolvedPath, framework);
      await fs.ensureDir(frameworkDir);
      console.log(chalk.green(`✅ Created: ${frameworkDir}`));
    }
    
    // Create README
    const readmeContent = generateCustomTemplatesReadme();
    await fs.writeFile(path.join(resolvedPath, 'README.md'), readmeContent);
    
    // Update configuration
    const updatedConfig = {
      ...config,
      customTemplating: true,
      customTemplatesPath: customPath
    };
    
    await saveConfig(updatedConfig, false);
    
    console.log(chalk.green('\n✅ Custom templates directory initialized!'));
    console.log(chalk.gray(`Directory: ${resolvedPath}`));
    console.log(chalk.gray('\nNext steps:'));
    console.log(chalk.white('  1. Copy default templates: phorge custom copy'));
    console.log(chalk.white('  2. Edit templates: phorge custom edit --framework vue'));
    
  } catch (error) {
    throw new Error(`Failed to initialize custom templates: ${error.message}`);
  }
}

/**
 * Copy default templates to custom directory
 */
async function copyDefaultTemplates(options) {
  const config = await getCurrentConfig();
  
  if (!config.customTemplating || !config.customTemplatesPath) {
    console.log(chalk.red('❌ Custom templating is not enabled.'));
    console.log(chalk.gray('Run \'phorge custom init\' first.'));
    return;
  }
  
  console.log(chalk.blue('📋 Copying Default Templates\n'));
  
  const defaultTemplatesDir = path.resolve(new URL('../../templates', import.meta.url).pathname);
  const customTemplatesDir = path.resolve(config.customTemplatesPath);
  
  try {
    // Copy templates for each framework
    for (const framework of FRAMEWORKS) {
      const sourceDir = path.join(defaultTemplatesDir, framework);
      const targetDir = path.join(customTemplatesDir, framework);
      
      if (await fs.pathExists(sourceDir)) {
        await fs.copy(sourceDir, targetDir, {
          overwrite: true,
          filter: (src) => !src.includes('.DS_Store')
        });
        console.log(chalk.green(`✅ Copied ${framework} templates`));
      } else {
        console.log(chalk.yellow(`⚠️  No default templates found for ${framework}`));
      }
    }
    
    console.log(chalk.green('\n✅ Default templates copied successfully!'));
    console.log(chalk.gray(`Location: ${customTemplatesDir}`));
    
  } catch (error) {
    throw new Error(`Failed to copy templates: ${error.message}`);
  }
}

/**
 * Manage template creation/editing
 */
async function manageTemplate(options) {
  const { framework } = options;
  
  if (!framework) {
    console.log(chalk.red('❌ Framework option is required.'));
    console.log(chalk.gray('Example: phorge custom template --framework vue'));
    return;
  }
  
  if (!FRAMEWORKS.includes(framework)) {
    console.log(chalk.red(`❌ Unsupported framework: ${framework}`));
    console.log(chalk.gray(`Supported frameworks: ${FRAMEWORKS.join(', ')}`));
    return;
  }
  
  const config = await getCurrentConfig();
  
  if (!config.customTemplating) {
    console.log(chalk.yellow('⚠️  Custom templating is not enabled.'));
    const enable = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'enable',
        message: 'Would you like to enable custom templating?',
        default: true
      }
    ]);
    
    if (enable.enable) {
      await initCustomTemplates(options);
      return;
    } else {
      return;
    }
  }
  
  // Select template type to edit
  const templateAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'templateType',
      message: `Which ${framework} template would you like to edit?`,
      choices: TEMPLATE_TYPES.map(type => ({
        name: `${type} template`,
        value: type
      }))
    }
  ]);
  
  const templatePath = path.join(
    path.resolve(config.customTemplatesPath),
    framework,
    `${templateAnswer.templateType}.mustache`
  );
  
  // Check if template exists
  let templateContent = '';
  if (await fs.pathExists(templatePath)) {
    templateContent = await fs.readFile(templatePath, 'utf-8');
    console.log(chalk.blue(`\n📝 Editing: ${templatePath}\n`));
  } else {
    console.log(chalk.blue(`\n📝 Creating new template: ${templatePath}\n`));
    templateContent = getDefaultTemplateContent(framework, templateAnswer.templateType);
  }
  
  // Open in editor (simplified - just show instructions)
  console.log(chalk.yellow('📝 Template editing:'));
  console.log(chalk.gray(`1. Open the file in your editor: ${templatePath}`));
  console.log(chalk.gray('2. Edit the template using Mustache syntax'));
  console.log(chalk.gray('3. Available variables: {{componentName}}, {{displayName}}, {{framework}}, etc.'));
  
  // Create template file if it doesn't exist
  if (!await fs.pathExists(templatePath)) {
    await fs.ensureFile(templatePath);
    await fs.writeFile(templatePath, templateContent);
    console.log(chalk.green(`✅ Template created: ${templatePath}`));
  }
}

/**
 * Edit existing template
 */
async function editTemplate(options) {
  // This would open the template in the user's default editor
  // For now, we'll just redirect to the manage template function
  await manageTemplate(options);
}

/**
 * List all custom templates
 */
async function listTemplates(options) {
  const config = await getCurrentConfig();
  
  if (!config.customTemplating || !config.customTemplatesPath) {
    console.log(chalk.yellow('⚠️  Custom templating is not enabled.'));
    console.log(chalk.gray('Run \'phorge custom init\' to get started.'));
    return;
  }
  
  const customTemplatesDir = path.resolve(config.customTemplatesPath);
  
  if (!await fs.pathExists(customTemplatesDir)) {
    console.log(chalk.red('❌ Custom templates directory does not exist.'));
    console.log(chalk.gray(`Expected: ${customTemplatesDir}`));
    return;
  }
  
  console.log(chalk.blue('📋 Custom Templates\n'));
  console.log(chalk.gray(`Directory: ${customTemplatesDir}\n`));
  
  for (const framework of FRAMEWORKS) {
    const frameworkDir = path.join(customTemplatesDir, framework);
    
    if (await fs.pathExists(frameworkDir)) {
      console.log(chalk.white(`${framework}:`));
      
      const files = await fs.readdir(frameworkDir);
      const templateFiles = files.filter(file => file.endsWith('.mustache'));
      
      if (templateFiles.length === 0) {
        console.log(chalk.gray('  No templates found'));
      } else {
        for (const file of templateFiles) {
          const templateType = path.basename(file, '.mustache');
          const filePath = path.join(frameworkDir, file);
          const stats = await fs.stat(filePath);
          
          console.log(chalk.green(`  ✅ ${templateType} (${stats.size} bytes)`));
        }
      }
      console.log('');
    }
  }
}

/**
 * Generate README content for custom templates
 */
function generateCustomTemplatesReadme() {
  return `# Custom Phorge Templates

This directory contains your custom Phorge templates.

## Structure

Each framework has its own directory:
- \`vue/\` - Vue.js templates
- \`react/\` - React templates  
- \`angular/\` - Angular templates
- \`svelte/\` - Svelte templates

## Template Types

Each framework directory can contain:
- \`component.mustache\` - Main component template
- \`test.mustache\` - Test file template
- \`style.mustache\` - Style file template
- \`docs.mustache\` - Documentation template

## Template Syntax

Templates use Mustache syntax with these available variables:

### Component Variables
- \`{{componentName}}\` - PascalCase component name
- \`{{camelCaseName}}\` - camelCase version
- \`{{kebabCaseName}}\` - kebab-case version
- \`{{snakeCaseName}}\` - snake_case version
- \`{{displayName}}\` - Human readable name

### Configuration Variables
- \`{{framework}}\` - Current framework (vue, react, etc.)
- \`{{hasStyles}}\` - Boolean: styles enabled
- \`{{stylePreprocessor}}\` - Style preprocessor (scss, postcss, etc.)
- \`{{hasTests}}\` - Boolean: tests enabled
- \`{{testFramework}}\` - Test framework (jest, vitest, etc.)
- \`{{hasDocs}}\` - Boolean: docs enabled

### Framework Booleans
- \`{{isVue3}}\` - Is Vue 3
- \`{{isReact}}\` - Is React
- \`{{isAngular}}\` - Is Angular
- \`{{isSvelte}}\` - Is Svelte

## Editing Templates

Use: \`phorge custom edit --framework vue\`

## Example Template

\`\`\`mustache
<template>
  <div class="{{kebabCaseName}}">
    <h1>{{displayName}}</h1>
  </div>
</template>

<script setup>
// {{componentName}} component
</script>

{{#if hasStyles}}
<style scoped>
.{{kebabCaseName}} {
  padding: 1rem;
}
</style>
{{/if}}
\`\`\`
`;
}

/**
 * Get default template content for new templates
 */
function getDefaultTemplateContent(framework, templateType) {
  const templates = {
    vue: {
      component: `<template>
  <div class="{{componentName}}">
    <h1>{{displayName}}</h1>
  </div>
</template>

<script setup>
// {{componentName}} component
</script>

<style scoped>
.{{componentName}} {
  padding: 1rem;
}
</style>`,
      test: `import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import {{componentName}} from '../{{componentName}}.vue'

describe('{{componentName}}', () => {
  it('renders properly', () => {
    const wrapper = mount({{componentName}})
    expect(wrapper.text()).toContain('{{displayName}}')
  })
})`
    },
    react: {
      component: `import React from 'react'

const {{componentName}} = () => {
  return (
    <div className="{{componentName}}">
      <h1>{{displayName}}</h1>
    </div>
  )
}

export default {{componentName}}`,
      test: `import React from 'react'
import { render, screen } from '@testing-library/react'
import {{componentName}} from '../{{componentName}}'

describe('{{componentName}}', () => {
  it('renders without crashing', () => {
    render(<{{componentName}} />)
    expect(screen.getByText('{{displayName}}')).toBeInTheDocument()
  })
})`
    }
  };
  
  return templates[framework]?.[templateType] || `<!-- ${framework} ${templateType} template -->
{{componentName}} - {{displayName}}`;
}

export { customCommand };