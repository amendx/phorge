import chalk from 'chalk';
import { configExists, saveConfig, getCurrentConfig } from '../config/manager.js';
import { getInitialConfiguration } from '../config/prompts.js';

/**
 * Initialize Phorge configuration
 */
async function initCommand(options) {
  const { global: isGlobal = false } = options;
  
  try {
    console.log(chalk.blue('🚀 Initializing Phorge...\n'));
    
    // Check if config already exists
    if (await configExists(isGlobal)) {
      const configType = isGlobal ? 'global' : 'local';
      console.log(chalk.yellow(`⚠️  A ${configType} configuration already exists.`));
      console.log(chalk.gray(`Use 'phorge config update' to modify existing configuration.\n`));
      
      // Show current config
      const currentConfig = await getCurrentConfig();
      console.log(chalk.blue('Current configuration:'));
      Object.entries(currentConfig).forEach(([key, value]) => {
        if (key !== 'createdAt' && key !== 'updatedAt' && key !== 'version') {
          console.log(chalk.gray(`  ${key}: ${chalk.white(value || 'None')}`));
        }
      });
      
      return;
    }
    
    // Get configuration from user
    const config = await getInitialConfiguration();
    
    // Save configuration
    const success = await saveConfig(config, isGlobal);
    
    if (success) {
      const configType = isGlobal ? 'globally' : 'locally';
      console.log(chalk.green(`\n✅ Phorge has been configured ${configType}!`));
      console.log(chalk.gray('\nYou can now use:'));
      console.log(chalk.white('  phorge new component Button Card Modal'));
      console.log(chalk.white('  phorge new page HomePage AboutPage'));
      console.log(chalk.white('  phorge config update'));
      console.log(chalk.white('  phorge custom template --framework vue'));
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error during initialization:'), error.message);
    process.exit(1);
  }
}

export { initCommand };