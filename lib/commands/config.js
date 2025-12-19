import chalk from 'chalk';
import inquirer from 'inquirer';
import { 
  configExists, 
  saveConfig, 
  getCurrentConfig, 
  validateConfig 
} from '../config/manager.js';
import { 
  getInitialConfiguration, 
  getConfigurationUpdates 
} from '../config/prompts.js';

/**
 * Config command handler
 */
async function configCommand(action, options) {
  const { global: isGlobal = false } = options;
  
  try {
    // If no action provided, show current config
    if (!action) {
      await showCurrentConfig();
      return;
    }
    
    if (action === 'new') {
      await createNewConfig(isGlobal);
    } else if (action === 'update') {
      await updateConfig(isGlobal);
    } else if (action === 'reset') {
      await resetConfig(isGlobal);
    } else if (action === 'show') {
      await showCurrentConfig();
    } else {
      console.log(chalk.red(`❌ Unknown config action: ${action}`));
      console.log(chalk.gray('Available actions: new, update, reset, show'));
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error in config command:'), error.message);
    process.exit(1);
  }
}

/**
 * Create new configuration
 */
async function createNewConfig(isGlobal) {
  console.log(chalk.blue('📝 Creating new configuration...\n'));
  
  // Check if config already exists
  if (await configExists(isGlobal)) {
    const configType = isGlobal ? 'global' : 'local';
    const overwrite = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `A ${configType} configuration already exists. Overwrite it?`,
        default: false
      }
    ]);
    
    if (!overwrite.overwrite) {
      console.log(chalk.gray('Configuration creation cancelled.'));
      return;
    }
  }
  
  // Get new configuration
  const config = await getInitialConfiguration();
  
  // Validate configuration
  const errors = validateConfig(config);
  if (errors.length > 0) {
    console.log(chalk.red('❌ Configuration validation failed:'));
    errors.forEach(error => console.log(chalk.red(`  - ${error}`)));
    return;
  }
  
  // Save configuration
  const success = await saveConfig(config, isGlobal);
  
  if (success) {
    const configType = isGlobal ? 'globally' : 'locally';
    console.log(chalk.green(`\n✅ New configuration created ${configType}!`));
  }
}

/**
 * Update existing configuration
 */
async function updateConfig(isGlobal) {
  console.log(chalk.blue('🔧 Updating configuration...\n'));
  
  // Check if config exists
  if (!await configExists(isGlobal)) {
    const configType = isGlobal ? 'global' : 'local';
    console.log(chalk.yellow(`⚠️  No ${configType} configuration found.`));
    
    const create = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'create',
        message: 'Would you like to create a new configuration?',
        default: true
      }
    ]);
    
    if (create.create) {
      await createNewConfig(isGlobal);
    }
    return;
  }
  
  // Load current config
  const currentConfig = await getCurrentConfig();
  
  // Get updates
  const updates = await getConfigurationUpdates(currentConfig);
  
  if (Object.keys(updates).length === 0) {
    console.log(chalk.gray('No changes made.'));
    return;
  }
  
  // Merge updates with current config
  const updatedConfig = { ...currentConfig, ...updates };
  
  // Validate updated configuration
  const errors = validateConfig(updatedConfig);
  if (errors.length > 0) {
    console.log(chalk.red('❌ Configuration validation failed:'));
    errors.forEach(error => console.log(chalk.red(`  - ${error}`)));
    return;
  }
  
  // Save updated configuration
  const success = await saveConfig(updatedConfig, isGlobal);
  
  if (success) {
    console.log(chalk.green('\n✅ Configuration updated successfully!'));
    console.log(chalk.blue('\nUpdated fields:'));
    Object.entries(updates).forEach(([key, value]) => {
      console.log(chalk.gray(`  ${key}: ${chalk.white(value || 'None')}`));
    });
  }
}

/**
 * Reset configuration to defaults
 */
async function resetConfig(isGlobal) {
  const configType = isGlobal ? 'global' : 'local';
  
  const confirm = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'reset',
      message: `Are you sure you want to reset the ${configType} configuration?`,
      default: false
    }
  ]);
  
  if (!confirm.reset) {
    console.log(chalk.gray('Reset cancelled.'));
    return;
  }
  
  // Create new configuration
  await createNewConfig(isGlobal);
}

/**
 * Show current configuration
 */
async function showCurrentConfig() {
  const config = await getCurrentConfig();
  
  console.log(chalk.blue('\n📋 Current Phorge Configuration\n'));
  
  if (!config.framework) {
    console.log(chalk.yellow('⚠️  No configuration found. Run \'phorge init\' to get started.\n'));
    return;
  }
  
  console.log(chalk.white('Framework:'), chalk.green(config.framework || 'Not set'));
  console.log(chalk.white('Documentation:'), chalk.green(config.docs || 'None'));
  console.log(chalk.white('Testing:'), chalk.green(config.testing || 'None'));
  console.log(chalk.white('Styles:'), chalk.green(config.styles || 'None'));
  console.log(chalk.white('Custom Templating:'), config.customTemplating ? chalk.green('Yes') : chalk.gray('No'));
  
  if (config.customTemplating && config.customTemplatesPath) {
    console.log(chalk.white('Templates Path:'), chalk.green(config.customTemplatesPath));
  }
  
  console.log(chalk.white('Output Directory:'), chalk.green(config.outputDir));
  
  if (config.createdAt) {
    console.log(chalk.gray('\nCreated:'), new Date(config.createdAt).toLocaleString());
  }
  
  if (config.updatedAt) {
    console.log(chalk.gray('Updated:'), new Date(config.updatedAt).toLocaleString());
  }
  
  console.log('');
}

export { configCommand };