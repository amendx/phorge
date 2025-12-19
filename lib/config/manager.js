import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import chalk from 'chalk';

const CONFIG_FILE_NAME = '.phorgerc.json';
const GLOBAL_CONFIG_DIR = path.join(os.homedir(), '.phorge');
const GLOBAL_CONFIG_PATH = path.join(GLOBAL_CONFIG_DIR, 'config.json');

/**
 * Default configuration structure
 */
const DEFAULT_CONFIG = {
  framework: null,
  docs: null,
  testing: null,
  styles: null,
  customTemplating: false,
  customTemplatesPath: null,
  outputDir: './src/components',
  createdAt: new Date().toISOString(),
  version: '0.1.0'
};

/**
 * Get configuration file path (local or global)
 */
function getConfigPath(isGlobal = false) {
  if (isGlobal) {
    return GLOBAL_CONFIG_PATH;
  }
  return path.join(process.cwd(), CONFIG_FILE_NAME);
}

/**
 * Check if configuration exists
 */
async function configExists(isGlobal = false) {
  const configPath = getConfigPath(isGlobal);
  return await fs.pathExists(configPath);
}

/**
 * Load configuration from file
 */
async function loadConfig(isGlobal = false) {
  const configPath = getConfigPath(isGlobal);
  
  try {
    if (await fs.pathExists(configPath)) {
      const config = await fs.readJSON(configPath);
      return { ...DEFAULT_CONFIG, ...config };
    }
    return DEFAULT_CONFIG;
  } catch (error) {
    console.warn(chalk.yellow(`⚠️  Warning: Could not load config from ${configPath}`));
    return DEFAULT_CONFIG;
  }
}

/**
 * Save configuration to file
 */
async function saveConfig(config, isGlobal = false) {
  const configPath = getConfigPath(isGlobal);
  
  try {
    if (isGlobal) {
      await fs.ensureDir(GLOBAL_CONFIG_DIR);
    }
    
    const configToSave = {
      ...config,
      updatedAt: new Date().toISOString()
    };
    
    await fs.writeJSON(configPath, configToSave, { spaces: 2 });
    console.log(chalk.green(`✅ Configuration saved to ${configPath}`));
    return true;
  } catch (error) {
    console.error(chalk.red(`❌ Error saving configuration: ${error.message}`));
    return false;
  }
}

/**
 * Get current configuration (local takes precedence over global)
 */
async function getCurrentConfig() {
  // Try local config first
  if (await configExists(false)) {
    return await loadConfig(false);
  }
  
  // Fall back to global config
  if (await configExists(true)) {
    return await loadConfig(true);
  }
  
  // Return default config
  return DEFAULT_CONFIG;
}

/**
 * Validate configuration object
 */
function validateConfig(config) {
  const errors = [];
  
  if (config.framework && !['vue', 'react', 'angular', 'svelte'].includes(config.framework)) {
    errors.push(`Invalid framework: ${config.framework}`);
  }
  
  if (config.docs && config.framework === 'vue' && !['vuepress', 'vitepress', 'vuedocs'].includes(config.docs)) {
    errors.push(`Invalid docs option for Vue: ${config.docs}`);
  }
  
  if (config.testing && config.framework === 'vue' && !['jest', 'vue-test-utils', 'cypress'].includes(config.testing)) {
    errors.push(`Invalid testing option for Vue: ${config.testing}`);
  }
  
  if (config.styles && !['postcss', 'scss', 'stylus', 'css'].includes(config.styles)) {
    errors.push(`Invalid styles option: ${config.styles}`);
  }
  
  return errors;
}

/**
 * Merge configurations (local overrides global)
 */
function mergeConfigs(globalConfig, localConfig) {
  return {
    ...globalConfig,
    ...localConfig,
    // Always preserve local customTemplatesPath if it exists
    customTemplatesPath: localConfig.customTemplatesPath || globalConfig.customTemplatesPath
  };
}

export {
  DEFAULT_CONFIG,
  configExists,
  loadConfig,
  saveConfig,
  getCurrentConfig,
  validateConfig,
  mergeConfigs,
  getConfigPath,
  GLOBAL_CONFIG_DIR
};