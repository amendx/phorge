import chalk from 'chalk';
import path from 'path';
import { getCurrentConfig } from '../config/manager.js';
import { generateComponent, writeFiles } from '../generators/template.js';

/**
 * Infer documentation framework based on primary framework
 */
function inferDocsFramework(framework) {
  const defaults = {
    vue: 'vuepress',
    react: 'storybook',
    angular: 'compodoc',
    svelte: 'storybook'
  };
  return defaults[framework] || null;
}

/**
 * Infer testing framework based on primary framework
 */
function inferTestingFramework(framework) {
  const defaults = {
    vue: 'vitest',
    react: 'jest',
    angular: 'jasmine',
    svelte: 'vitest'
  };
  return defaults[framework] || null;
}

/**
 * Infer style framework based on primary framework and options
 */
function inferStyleFramework(framework, options = {}) {
  // Check for specific style options
  if (options.scss) return 'scss';
  if (options.postcss) return 'postcss';
  if (options.stylus) return 'stylus';
  if (options.css) return 'css';
  
  // Default style for each framework
  const defaults = {
    vue: 'scss',
    react: 'css',
    angular: 'scss',
    svelte: 'css'
  };
  return defaults[framework] || 'css';
}

/**
 * New command handler
 */
async function newCommand(type, names, options) {
  try {
    console.log(chalk.blue('🚀 Generating components...\n'));
    
    // Load configuration (optional)
    const baseConfig = await getCurrentConfig();
    
    // Determine framework from options or config
    let framework = null;
    if (options.vue3 || options.vue) framework = 'vue';
    else if (options.react) framework = 'react';
    else if (options.angular) framework = 'angular';
    else if (options.svelte) framework = 'svelte';
    else if (baseConfig.framework) framework = baseConfig.framework;
    
    // If no framework specified and no config, ask user to specify
    if (!framework) {
      console.log(chalk.red('❌ No framework specified!'));
      console.log(chalk.gray('Please specify a framework using one of these options:'));
      console.log(chalk.white('  --vue3, --vue    Use Vue 3'));
      console.log(chalk.white('  --react          Use React'));
      console.log(chalk.white('  --angular        Use Angular'));
      console.log(chalk.white('  --svelte         Use Svelte'));
      console.log(chalk.gray('\nOr run \'phorge init\' to set up default configuration.\n'));
      return;
    }
    
    // Create working config by merging base config with options
    const config = {
      framework,
      docs: options.docs !== undefined ? 
        (options.docs ? inferDocsFramework(framework) : null) : 
        baseConfig.docs,
      testing: options.tests !== undefined ? 
        (options.tests ? inferTestingFramework(framework) : null) : 
        baseConfig.testing,
      styles: options.styles !== undefined ? 
        (options.styles ? inferStyleFramework(framework, options) : null) : 
        baseConfig.styles,
      customTemplating: baseConfig.customTemplating || false,
      customTemplatesPath: baseConfig.customTemplatesPath,
      outputDir: baseConfig.outputDir || './src/components'
    };
    
    // Determine output directory
    let outputDir = config.outputDir;
    if (options.outputDir) {
      outputDir = path.resolve(options.outputDir);
    } else if (options.customPath) {
      outputDir = path.resolve(options.customPath);
    } else {
      outputDir = path.resolve(outputDir);
    }
    
    // Generation options - handle explicit true/false flags
    const generationOptions = {
      styles: options.styles === true || 
              options.scss || options.postcss || options.stylus || options.css ||
              (options.styles !== false && config.styles !== null),
      tests: options.tests === true || (options.tests !== false && config.testing !== null),
      docs: options.docs === true || (options.docs !== false && config.docs !== null),
      hasProps: false, // TODO: Add interactive prop definition
      hasEmits: false, // TODO: Add interactive emit definition
      hasMethods: false // TODO: Add interactive method definition
    };
    
    // Show configuration being used
    console.log(chalk.blue('📋 Configuration:'));
    console.log(chalk.gray(`  Framework: ${chalk.white(config.framework)}`));
    console.log(chalk.gray(`  Output Directory: ${chalk.white(outputDir)}`));
    console.log(chalk.gray(`  Generate Styles: ${generationOptions.styles ? chalk.green('Yes') : chalk.red('No')}${config.styles ? chalk.gray(` (${config.styles})`) : ''}`));
    console.log(chalk.gray(`  Generate Tests: ${generationOptions.tests ? chalk.green('Yes') : chalk.red('No')}${config.testing ? chalk.gray(` (${config.testing})`) : ''}`));
    console.log(chalk.gray(`  Generate Docs: ${generationOptions.docs ? chalk.green('Yes') : chalk.red('No')}${config.docs ? chalk.gray(` (${config.docs})`) : ''}`));
    
    // Show if configuration was inferred vs explicit
    const hasExplicitConfig = baseConfig.framework !== null;
    if (!hasExplicitConfig) {
      console.log(chalk.gray('  🔍 Configuration inferred from command line options'));
    } else {
      console.log(chalk.gray('  ⚙️ Using saved configuration with option overrides'));
    }
    console.log('');
    
    // Generate files for each component
    const allResults = [];
    
    for (const name of names) {
      console.log(chalk.blue(`Generating ${type}: ${chalk.white(name)}`));
      
      try {
        // Generate component files
        const files = await generateComponent(name, type, config, generationOptions);
        
        if (files.length === 0) {
          console.log(chalk.yellow(`⚠️  No files generated for ${name}`));
          continue;
        }
        
        // Create component directory
        const componentDir = path.join(outputDir, name);
        
        // Write files
        const results = await writeFiles(files, componentDir);
        allResults.push(...results);
        
        console.log(chalk.green(`✅ ${name} generated successfully\n`));
        
      } catch (error) {
        console.error(chalk.red(`❌ Failed to generate ${name}:`), error.message);
        allResults.push({
          success: false,
          componentName: name,
          error: error.message
        });
      }
    }
    
    // Summary
    console.log(chalk.blue('📊 Generation Summary:'));
    const successful = allResults.filter(r => r.success).length;
    const failed = allResults.filter(r => !r.success).length;
    
    console.log(chalk.green(`  ✅ Successful: ${successful}`));
    if (failed > 0) {
      console.log(chalk.red(`  ❌ Failed: ${failed}`));
    }
    
    // Show generated file types
    const fileTypes = [...new Set(allResults.filter(r => r.success).map(r => r.templateType))];
    if (fileTypes.length > 0) {
      console.log(chalk.gray(`  📄 File types: ${fileTypes.join(', ')}`));
    }
    
    console.log('');
    
    if (successful > 0) {
      console.log(chalk.green('🎉 Generation completed successfully!'));
      console.log(chalk.gray(`Files generated in: ${outputDir}`));
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error in new command:'), error.message);
    process.exit(1);
  }
}

export { newCommand };