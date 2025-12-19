import fs from 'fs-extra';
import path from 'path';
import Mustache from 'mustache';
import chalk from 'chalk';
import { getCurrentConfig } from '../config/manager.js';
import { getTemplatesDir, generateTemplateContext } from './template.js';

/**
 * Generate documentation for components
 */
async function generateDocs(name, type, config, options = {}) {
  const templatesDir = getTemplatesDir(config);
  const docsTemplatePath = path.join(templatesDir, config.framework, 'docs.md.mustache');
  
  if (!await fs.pathExists(docsTemplatePath)) {
    console.warn(chalk.yellow(`⚠️  Docs template not found: ${docsTemplatePath}`));
    return null;
  }
  
  const template = await fs.readFile(docsTemplatePath, 'utf-8');
  const context = generateDocsContext(name, type, config, options);
  const content = Mustache.render(template, context);
  
  return {
    fileName: 'README.md',
    content,
    templateType: 'docs'
  };
}

/**
 * Generate documentation context with additional variables
 */
function generateDocsContext(name, type, config, options = {}) {
  const baseContext = generateTemplateContext(name, type, config, options);
  
  // Add documentation-specific variables
  const docsContext = {
    ...baseContext,
    fileExtension: getFrameworkFileExtension(config.framework),
    testExtension: getTestFileExtension(config.framework),
    styleExtension: getStyleFileExtension(config.styles),
    hasStyleFile: config.styles && ['react', 'angular'].includes(config.framework),
    // Documentation framework specific
    isVuepress: config.docs === 'vuepress',
    isVitepress: config.docs === 'vitepress',
    isDocusaurus: config.docs === 'docusaurus',
    isStorybook: config.docs === 'storybook'
  };
  
  return docsContext;
}

/**
 * Get file extension for framework
 */
function getFrameworkFileExtension(framework) {
  switch (framework) {
    case 'vue': return 'vue';
    case 'react': return 'tsx';
    case 'angular': return 'component.ts';
    case 'svelte': return 'svelte';
    default: return 'js';
  }
}

/**
 * Get test file extension
 */
function getTestFileExtension(framework) {
  switch (framework) {
    case 'vue': return 'test.js';
    case 'react': return 'test.tsx';
    case 'angular': return 'component.spec.ts';
    case 'svelte': return 'test.js';
    default: return 'test.js';
  }
}

/**
 * Get style file extension
 */
function getStyleFileExtension(stylePreprocessor) {
  if (!stylePreprocessor || stylePreprocessor === 'css') return 'css';
  return stylePreprocessor;
}

/**
 * Generate SSG-specific integration files
 */
async function generateSSGIntegration(componentName, config, outputDir) {
  if (!config.docs) return [];
  
  const integrationFiles = [];
  
  switch (config.docs) {
    case 'vuepress':
      integrationFiles.push(await generateVuepressConfig(componentName, config, outputDir));
      break;
    case 'vitepress':
      integrationFiles.push(await generateVitepressConfig(componentName, config, outputDir));
      break;
    case 'docusaurus':
      integrationFiles.push(await generateDocusaurusConfig(componentName, config, outputDir));
      break;
    case 'storybook':
      integrationFiles.push(await generateStorybookStory(componentName, config, outputDir));
      break;
  }
  
  return integrationFiles.filter(file => file !== null);
}

/**
 * Generate VuePress configuration snippet
 */
async function generateVuepressConfig(componentName, config, outputDir) {
  const configContent = `// VuePress configuration for ${componentName}
// Add this to your .vuepress/config.js

module.exports = {
  // ... existing config
  themeConfig: {
    sidebar: {
      '/components/': [
        {
          title: 'Components',
          children: [
            // ... existing components
            '/components/${componentName.toLowerCase()}/'
          ]
        }
      ]
    }
  }
}`;

  return {
    fileName: '.vuepress-config.js',
    content: configContent,
    templateType: 'vuepress-config'
  };
}

/**
 * Generate VitePress configuration snippet
 */
async function generateVitepressConfig(componentName, config, outputDir) {
  const configContent = `// VitePress configuration for ${componentName}
// Add this to your .vitepress/config.js

export default {
  // ... existing config
  themeConfig: {
    sidebar: [
      {
        text: 'Components',
        items: [
          // ... existing components
          { text: '${componentName}', link: '/components/${componentName.toLowerCase()}' }
        ]
      }
    ]
  }
}`;

  return {
    fileName: '.vitepress-config.js',
    content: configContent,
    templateType: 'vitepress-config'
  };
}

/**
 * Generate Docusaurus configuration snippet
 */
async function generateDocusaurusConfig(componentName, config, outputDir) {
  const configContent = `// Docusaurus configuration for ${componentName}
// Add this to your sidebars.js

module.exports = {
  docs: [
    {
      type: 'category',
      label: 'Components',
      items: [
        // ... existing components
        'components/${componentName.toLowerCase()}'
      ],
    },
  ],
};`;

  return {
    fileName: '.docusaurus-sidebar.js',
    content: configContent,
    templateType: 'docusaurus-config'
  };
}

/**
 * Generate Storybook story
 */
async function generateStorybookStory(componentName, config, outputDir) {
  let storyContent;
  
  if (config.framework === 'vue') {
    storyContent = `import ${componentName} from './${componentName}.vue';

export default {
  title: 'Components/${componentName}',
  component: ${componentName},
  argTypes: {
    // Define arg types here
  },
};

const Template = (args) => ({
  components: { ${componentName} },
  setup() {
    return { args };
  },
  template: '<${componentName} v-bind="args" />',
});

export const Default = Template.bind({});
Default.args = {
  // Default props
};`;
  } else if (config.framework === 'react') {
    storyContent = `import React from 'react';
import { ComponentStory, ComponentMeta } from '@storybook/react';
import ${componentName} from './${componentName}';

export default {
  title: 'Components/${componentName}',
  component: ${componentName},
  argTypes: {
    // Define arg types here
  },
} as ComponentMeta<typeof ${componentName}>;

const Template: ComponentStory<typeof ${componentName}> = (args) => <${componentName} {...args} />;

export const Default = Template.bind({});
Default.args = {
  // Default props
};`;
  }
  
  if (!storyContent) return null;
  
  const extension = config.framework === 'react' ? '.stories.tsx' : '.stories.js';
  
  return {
    fileName: `${componentName}${extension}`,
    content: storyContent,
    templateType: 'storybook-story'
  };
}

/**
 * Generate custom documentation based on user's VuePress config reference
 */
async function generateCustomVuepressIntegration(componentName, config, customConfigPath) {
  // This would read the user's custom vuepress config
  // and generate integration based on their specific setup
  // For now, we'll create a basic template
  
  try {
    let customConfig = {};
    if (await fs.pathExists(customConfigPath)) {
      const configContent = await fs.readFile(customConfigPath, 'utf-8');
      // Parse the config (this would need more sophisticated parsing for JS files)
      // For now, we'll just create a basic integration
    }
    
    const integrationContent = `// Custom VuePress integration for ${componentName}
// Based on your custom configuration

// 1. Add component documentation to: docs/components/${componentName.toLowerCase()}.md
// 2. Update your VuePress config to include the component in sidebar
// 3. Register component globally if needed:

// In your .vuepress/enhanceApp.js:
export default ({
  Vue, // the version of Vue being used in the VuePress app
  options, // the options for the root Vue instance
  router, // the router instance for the app
  siteData // site metadata
}) => {
  // Register ${componentName} globally
  Vue.component('${componentName}', () => import('../components/${componentName}.vue'))
}`;

    return {
      fileName: `${componentName}-vuepress-integration.md`,
      content: integrationContent,
      templateType: 'custom-vuepress-integration'
    };
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Could not generate custom VuePress integration: ${error.message}`));
    return null;
  }
}

export {
  generateDocs,
  generateSSGIntegration,
  generateCustomVuepressIntegration,
  generateDocsContext
};