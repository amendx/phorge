import fs from 'fs-extra';
import path from 'path';
import Mustache from 'mustache';
import chalk from 'chalk';
import { getCurrentConfig } from '../config/manager.js';

const TEMPLATES_DIR = path.join(process.cwd(), 'templates');
const DEFAULT_TEMPLATES_DIR = path.resolve(new URL('../../templates', import.meta.url).pathname);

/**
 * Get template directory based on configuration
 */
function getTemplatesDir(config) {
  if (config.customTemplating && config.customTemplatesPath) {
    return path.resolve(config.customTemplatesPath);
  }
  return DEFAULT_TEMPLATES_DIR;
}

/**
 * Get template file path
 */
function getTemplatePath(framework, templateType, templatesDir) {
  let templateFile;
  
  if (templateType === 'test') {
    templateFile = `component.test.js.mustache`;
  } else {
    templateFile = `${templateType}.mustache`;
  }
  return path.join(templatesDir, framework, templateFile);
}

/**
 * Read template file
 */
async function readTemplate(templatePath) {
  try {
    return await fs.readFile(templatePath, 'utf-8');
  } catch (error) {
    throw new Error(`Template not found: ${templatePath}`);
  }
}

/**
 * Generate component name variations
 */
function generateNameVariations(name) {
  const pascalCase = name.charAt(0).toUpperCase() + name.slice(1);
  const camelCase = name.charAt(0).toLowerCase() + name.slice(1);
  const kebabCase = name.replace(/([A-Z])/g, '-$1').toLowerCase();
  const snakeCase = name.replace(/([A-Z])/g, '_$1').toLowerCase();
  
  return {
    original: name,
    pascalCase,
    camelCase,
    kebabCase,
    snakeCase,
    displayName: pascalCase
  };
}

/**
 * Generate template context
 */
function generateTemplateContext(name, type, config, options = {}) {
  const names = generateNameVariations(name);
  
  return {
    componentName: names.pascalCase,
    camelCaseName: names.camelCase,
    kebabCaseName: names.kebabCase,
    snakeCaseName: names.snakeCase,
    displayName: names.displayName,
    type,
    framework: config.framework,
    hasStyles: options.styles !== false && (config.styles || options.styles),
    stylePreprocessor: config.styles === 'css' ? null : config.styles,
    styleScoped: config.framework === 'vue',
    hasTests: options.tests !== false && (config.testing || options.tests),
    testFramework: config.testing,
    hasDocs: options.docs !== false && (config.docs || options.docs),
    docsFramework: config.docs,
    isVue3: config.framework === 'vue',
    isReact: config.framework === 'react',
    isAngular: config.framework === 'angular',
    isSvelte: config.framework === 'svelte',
    // Additional options
    hasSlot: type === 'component',
    hasProps: options.hasProps || false,
    hasEmits: options.hasEmits || false,
    hasMethods: options.hasMethods || false,
    hasState: options.hasState || false,
    hasEffect: options.hasEffect || false,
    props: options.props || [],
    emits: options.emits || [],
    methods: options.methods || [],
    events: options.events || []
  };
}

/**
 * Render template with context
 */
function renderTemplate(template, context) {
  return Mustache.render(template, context);
}

/**
 * Get output file extension
 */
function getFileExtension(framework, templateType, config) {
  switch (templateType) {
    case 'component':
      switch (framework) {
        case 'vue': return '.vue';
        case 'react': return config.typescript ? '.tsx' : '.jsx';
        case 'angular': return '.component.ts';
        case 'svelte': return '.svelte';
        default: return '.js';
      }
    case 'test':
      switch (framework) {
        case 'vue': return '.test.js';
        case 'react': return config.typescript ? '.test.tsx' : '.test.jsx';
        case 'angular': return '.component.spec.ts';
        case 'svelte': return '.test.js';
        default: return '.test.js';
      }
    case 'style':
      return config.styles === 'css' ? '.css' : `.${config.styles}`;
    case 'docs':
      return '.md';
    default:
      return '.js';
  }
}

/**
 * Generate single file
 */
async function generateFile(name, type, templateType, config, options = {}) {
  const templatesDir = getTemplatesDir(config);
  const templatePath = getTemplatePath(config.framework, templateType, templatesDir);
  
  if (!await fs.pathExists(templatePath)) {
    console.warn(chalk.yellow(`⚠️  Template not found: ${templatePath}`));
    return null;
  }
  
  const template = await readTemplate(templatePath);
  const context = generateTemplateContext(name, type, config, options);
  const content = renderTemplate(template, context);
  
  const extension = getFileExtension(config.framework, templateType, config);
  const fileName = `${context.componentName}${extension}`;
  
  return {
    fileName,
    content,
    templateType
  };
}

/**
 * Generate all files for a component
 */
async function generateComponent(name, type, config, options = {}) {
  const files = [];
  
  try {
    // Generate main component file
    const componentFile = await generateFile(name, type, 'component', config, options);
    if (componentFile) files.push(componentFile);
    
    // Generate test file if enabled
    if (options.tests !== false && config.testing) {
      const testFile = await generateFile(name, type, 'test', config, options);
      if (testFile) files.push(testFile);
    }
    
    // Generate style file if enabled and framework supports it
    if (options.styles !== false && config.styles && ['react', 'angular'].includes(config.framework)) {
      const styleFile = await generateFile(name, type, 'style', config, options);
      if (styleFile) files.push(styleFile);
    }
    
    // Generate docs file if enabled
    if (options.docs !== false && config.docs) {
      const { generateDocs, generateSSGIntegration } = await import('./docs.js');
      
      const docsFile = await generateDocs(name, type, config, options);
      if (docsFile) files.push(docsFile);
      
      // Generate SSG-specific integration files
      const ssgFiles = await generateSSGIntegration(name, config, '');
      files.push(...ssgFiles);
    }
    
    return files;
  } catch (error) {
    throw new Error(`Failed to generate component: ${error.message}`);
  }
}

/**
 * Write files to filesystem
 */
async function writeFiles(files, outputDir) {
  const results = [];
  
  for (const file of files) {
    const outputPath = path.join(outputDir, file.fileName);
    
    try {
      await fs.ensureDir(path.dirname(outputPath));
      await fs.writeFile(outputPath, file.content, 'utf-8');
      results.push({
        success: true,
        path: outputPath,
        templateType: file.templateType
      });
      
      console.log(chalk.green(`✅ Generated: ${outputPath}`));
    } catch (error) {
      results.push({
        success: false,
        path: outputPath,
        error: error.message,
        templateType: file.templateType
      });
      
      console.error(chalk.red(`❌ Failed to write: ${outputPath} - ${error.message}`));
    }
  }
  
  return results;
}

export {
  generateComponent,
  generateFile,
  writeFiles,
  generateNameVariations,
  generateTemplateContext,
  getTemplatesDir
};