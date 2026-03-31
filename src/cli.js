const { Command } = require('commander');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ENVMAN_DIR = path.join(os.homedir(), '.env-manager');
const PROFILES_FILE = path.join(ENVMAN_DIR, 'profiles.json');

const program = new Command();

function ensureDir() {
  if (!fs.existsSync(ENVMAN_DIR)) {
    fs.mkdirSync(ENVMAN_DIR, { recursive: true });
  }
}

function loadProfiles() {
  ensureDir();
  if (!fs.existsSync(PROFILES_FILE)) return {};
  return JSON.parse(fs.readFileSync(PROFILES_FILE, 'utf8'));
}

function saveProfiles(profiles) {
  ensureDir();
  fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2));
}

program
  .name('envman')
  .description('Environment variable manager')
  .version('1.0.0');

program
  .command('init [name]')
  .description('Initialize env profile')
  .option('-f, --file <file>', 'Source .env file', '.env')
  .action((name, options) => {
    const profiles = loadProfiles();
    const profileName = name || 'default';

    if (!fs.existsSync(options.file)) {
      console.log(chalk.red(`❌ File not found: ${options.file}`));
      return;
    }

    const content = fs.readFileSync(options.file, 'utf8');
    const vars = {};
    
    content.split('\n').forEach(line => {
      const match = line.match(/^([^#=]+)=(.*)$/);
      if (match) {
        vars[match[1].trim()] = match[2].trim();
      }
    });

    profiles[profileName] = vars;
    saveProfiles(profiles);
    console.log(chalk.green(`✅ Profile saved: ${profileName}`));
    console.log(chalk.gray(`   ${Object.keys(vars).length} variables`));
  });

program
  .command('list')
  .description('List all profiles')
  .action(() => {
    const profiles = loadProfiles();
    const names = Object.keys(profiles);

    if (names.length === 0) {
      console.log(chalk.gray('No profiles'));
      return;
    }

    console.log(chalk.cyan('\n📋 Profiles:\n'));
    names.forEach(name => {
      const count = Object.keys(profiles[name]).length;
      console.log(`  ${name.padEnd(20)} ${count} variables`);
    });
    console.log();
  });

program
  .command('show <name>')
  .description('Show profile variables')
  .action((name) => {
    const profiles = loadProfiles();
    const profile = profiles[name];

    if (!profile) {
      console.log(chalk.red(`❌ Profile not found: ${name}`));
      return;
    }

    console.log(chalk.cyan(`\n📋 ${name}:`));
    Object.entries(profile).forEach(([key, value]) => {
      const masked = value.length > 8 ? value.substring(0, 4) + '****' : '****';
      console.log(`  ${key}=${masked}`);
    });
    console.log();
  });

program
  .command('apply <name>')
  .description('Apply profile to current directory')
  .option('-o, --output <file>', 'Output file', '.env')
  .action((name, options) => {
    const profiles = loadProfiles();
    const profile = profiles[name];

    if (!profile) {
      console.log(chalk.red(`❌ Profile not found: ${name}`));
      return;
    }

    const lines = Object.entries(profile).map(([key, value]) => `${key}=${value}`);
    fs.writeFileSync(options.output, lines.join('\n'));
    console.log(chalk.green(`✅ Applied ${name} to ${options.output}`));
  });

program
  .command('delete <name>')
  .description('Delete profile')
  .action((name) => {
    const profiles = loadProfiles();
    if (!profiles[name]) {
      console.log(chalk.red(`❌ Profile not found: ${name}`));
      return;
    }

    delete profiles[name];
    saveProfiles(profiles);
    console.log(chalk.green(`✅ Deleted: ${name}`));
  });

program
  .command('export <name>')
  .description('Export profile to file')
  .option('-o, --output <file>', 'Output file')
  .action((name, options) => {
    const profiles = loadProfiles();
    const profile = profiles[name];

    if (!profile) {
      console.log(chalk.red(`❌ Profile not found: ${name}`));
      return;
    }

    const output = options.output || `${name}.env`;
    const lines = Object.entries(profile).map(([key, value]) => `${key}=${value}`);
    fs.writeFileSync(output, lines.join('\n'));
    console.log(chalk.green(`✅ Exported to ${output}`));
  });

program.parse();
