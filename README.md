# 🔥 Phorge

> Universal CLI scaffolding tool for quickly generating components, styles, tests, and boilerplate for Vue, React, Angular, and Svelte.

Phorge is a powerful command-line tool designed to streamline the development of Design Systems and component libraries across multiple frontend frameworks. With intelligent configuration and customizable templates, you can generate consistent, well-structured components with documentation, tests, and styles.

## ✨ Features

- 🚀 **Multi-Framework Support**: Vue 3, React, Angular, Svelte
- ⚙️ **Interactive Configuration**: Framework-specific setups with intelligent prompts
- 🎨 **Custom Templates**: Create and manage your own component templates
- 📚 **Documentation Generation**: Automatic docs for VuePress, VitePress, Docusaurus, Storybook
- 🧪 **Testing Integration**: Jest, Vitest, Cypress support out of the box
- 💄 **Style Preprocessors**: SCSS, PostCSS, Stylus, or plain CSS
- 🛠️ **Design System Ready**: Perfect for component libraries and design systems
- 📁 **Flexible Output**: Custom paths and directory structures

## 🚀 Quick Start

### Installation

```bash
npm install -g phorge
# or
yarn global add phorge
# or
pnpm install -g phorge
```

### Two Ways to Use Phorge

#### Option 1: Quick Start (No Configuration Required)

Jump straight into generating components with shorthand commands:

```bash
# Vue component with all features
phorge new component Button --vue3 --styles --tests --docs

# React component with SCSS
phorge new component Card --react --scss --tests

# Multiple Angular components
phorge new component Modal Dialog Alert --angular --styles --docs

# Svelte component with custom output
phorge new component NavBar --svelte --styles --outputDir ./src/ui
```

#### Option 2: Configure Once, Generate Many

Set up your preferences once and generate consistently:

```bash
# Initialize your project configuration
phorge init

# Then generate components using saved settings
phorge new component Button Card Modal Dialog
```

The interactive setup includes:

1. **Framework Selection**: Vue, React, Angular, or Svelte
2. **Documentation/SSG**: Framework-specific options (VuePress, VitePress, Docusaurus, etc.)
3. **Testing Framework**: Jest, Vitest, Cypress, or framework-specific defaults
4. **Style Preprocessor**: PostCSS, SCSS, Stylus, or CSS
5. **Custom Templating**: Option to use custom templates

### Mix & Match

You can always override saved configuration with command-line options:

```bash
# Override framework for one-off generation
phorge new component SpecialButton --react --styles --tests

# Use different style preprocessor
phorge new component StyledCard --postcss --tests --docs

# Skip certain file types
phorge new component SimpleButton --no-tests --no-docs
```

## 📋 Commands

### `phorge init`

Initialize Phorge configuration for your project.

```bash
phorge init           # Local configuration
phorge init --global  # Global configuration
```

### `phorge new <type> <names...>`

Generate new components, pages, or templates.

**Arguments:**
- `type`: Component type (component, page, template)
- `names`: One or more component names

**Framework Options:**
- `--vue3, --vue`: Use Vue 3 template
- `--react`: Use React template  
- `--angular`: Use Angular template
- `--svelte`: Use Svelte template

**Generation Options:**
- `--styles`: Generate style files
- `--no-styles`: Skip style files (override config)
- `--tests`: Generate test files
- `--no-tests`: Skip test files (override config)
- `--docs`: Generate documentation files
- `--no-docs`: Skip documentation files (override config)

**Style Preprocessor Options:**
- `--scss`: Use SCSS for styles
- `--postcss`: Use PostCSS for styles
- `--stylus`: Use Stylus for styles
- `--css`: Use plain CSS for styles

**Output Options:**
- `--outputDir <dir>`: Custom output directory
- `--customPath <path>`: Custom template path

**Examples:**

```bash
# No configuration required - specify everything inline
phorge new component Button --vue3 --scss --tests --docs

# Mixed frameworks in one command
phorge new component VueButton --vue3 --styles
phorge new component ReactButton --react --scss --tests

# Multiple components with shared options
phorge new component Card Modal Dialog --react --styles --tests --docs

# Override saved configuration
phorge new component QuickButton --no-tests --no-docs

# Custom styling options
phorge new component StyledCard --postcss --tests --outputDir ./components
```

### `phorge config`

Manage Phorge configuration.

```bash
phorge config         # Show current configuration
phorge config new     # Create new configuration
phorge config update  # Update existing configuration
phorge config reset   # Reset to defaults
```

### `phorge custom`

Manage custom templates.

```bash
phorge custom init                    # Initialize custom templates
phorge custom copy                    # Copy default templates to custom directory
phorge custom template --framework vue # Create/edit custom template
phorge custom edit --framework react   # Edit existing template
phorge custom list                     # List all custom templates
```

## ⚡ Shorthand Commands (No Configuration Required)

Phorge supports complete shorthand commands where you can specify everything inline without any prior configuration:

### Quick Component Generation

```bash
# Vue 3 component with SCSS and tests
phorge new component MyButton --vue3 --scss --tests

# React component with all features  
phorge new component UserCard --react --styles --tests --docs

# Angular component with PostCSS
phorge new component NavMenu --angular --postcss --tests --docs

# Svelte component, styles only
phorge new component LoadingSpinner --svelte --css --no-tests --no-docs
```

### Batch Generation with Different Frameworks

```bash
# Generate components for multiple frameworks
phorge new component Button --vue3 --scss --tests --outputDir ./vue-components
phorge new component Button --react --scss --tests --outputDir ./react-components
phorge new component Button --angular --scss --tests --outputDir ./angular-components
```

### Smart Defaults

When you specify a framework, Phorge automatically infers sensible defaults:

- **Vue**: VuePress docs, Vitest testing, SCSS styles
- **React**: Storybook docs, Jest testing, plain CSS
- **Angular**: Compodoc docs, Jasmine testing, SCSS styles  
- **Svelte**: Storybook docs, Vitest testing, plain CSS

You can always override these defaults with specific flags.

### Mix Configuration + Shorthand

If you have a saved configuration, you can still override specific options:

```bash
# Use saved config but change framework for this component
phorge new component SpecialCard --react --styles --tests

# Use saved config but skip tests and docs
phorge new component QuickButton --no-tests --no-docs

# Use saved config but change style preprocessor
phorge new component ThemedModal --postcss
```

## 🎯 Framework-Specific Features

### Vue.js
- **Component Types**: Vue 3 Composition API with `<script setup>`
- **Documentation**: VuePress, VitePress, VueDocs integration
- **Testing**: Vitest + Vue Test Utils, Jest + Vue Test Utils, Cypress
- **Styles**: Scoped styles with SCSS, PostCSS, or Stylus support

```bash
phorge init  # Select Vue
phorge new component HelloWorld --styles --tests
```

Generated structure:
```
HelloWorld/
├── HelloWorld.vue
├── HelloWorld.test.js
└── README.md
```

### React
- **Component Types**: Functional components with TypeScript support
- **Documentation**: Docusaurus, Storybook, Gatsby integration
- **Testing**: Jest + React Testing Library, Vitest + React Testing Library, Cypress
- **Styles**: CSS modules, styled-components, or traditional CSS

```bash
phorge new component Button --react --styles --tests --docs
```

Generated structure:
```
Button/
├── Button.tsx
├── Button.test.tsx
├── Button.css
├── Button.stories.tsx
└── README.md
```

### Angular
- **Component Types**: Angular components with CLI compatibility
- **Documentation**: Compodoc, Storybook integration  
- **Testing**: Jasmine + Karma, Jest, Cypress
- **Styles**: SCSS, CSS with Angular's ViewEncapsulation

### Svelte
- **Component Types**: Svelte components with TypeScript support
- **Documentation**: SvelteKit, Storybook integration
- **Testing**: Jest + Svelte Testing Library, Vitest + Svelte Testing Library, Cypress
- **Styles**: Built-in scoped styles with preprocessor support

## 🎨 Custom Templates

Phorge supports fully customizable templates using Mustache syntax.

### Initialize Custom Templates

```bash
phorge custom init
```

This creates a `phorge-templates` directory with the following structure:

```
phorge-templates/
├── vue/
│   ├── component.mustache
│   ├── test.mustache
│   ├── style.mustache
│   └── docs.md.mustache
├── react/
│   ├── component.tsx.mustache
│   ├── component.test.tsx.mustache
│   ├── component.css.mustache
│   └── docs.md.mustache
├── angular/
└── svelte/
```

### Template Variables

Available variables in your custom templates:

**Component Names:**
- `{{componentName}}` - PascalCase (Button)
- `{{camelCaseName}}` - camelCase (button)  
- `{{kebabCaseName}}` - kebab-case (button)
- `{{snakeCaseName}}` - snake_case (button)
- `{{displayName}}` - Human readable (Button)

**Configuration:**
- `{{framework}}` - Current framework
- `{{hasStyles}}` - Boolean: styles enabled
- `{{stylePreprocessor}}` - Style preprocessor (scss, postcss, etc.)
- `{{hasTests}}` - Boolean: tests enabled
- `{{testFramework}}` - Test framework (jest, vitest, etc.)

**Framework Booleans:**
- `{{isVue3}}` - Is Vue 3
- `{{isReact}}` - Is React
- `{{isAngular}}` - Is Angular  
- `{{isSvelte}}` - Is Svelte

### Example Custom Template

```mustache
<template>
  <div class="{{kebabCaseName}}">
    <h2>{{displayName}}</h2>
    <slot></slot>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// {{componentName}} component logic
const isActive = ref(false)
</script>

{{#if hasStyles}}
<style scoped lang="{{stylePreprocessor}}">
.{{kebabCaseName}} {
  padding: 1rem;
  
  {{#if stylePreprocessor}}
  // {{stylePreprocessor}} specific styles
  {{/if}}
}
</style>
{{/if}}
```

## 📚 Documentation Integration

Phorge automatically generates documentation and integration files for popular documentation frameworks.

### VuePress Integration

```bash
# Configure VuePress in your project
phorge config update  # Select VuePress

# Generate component with docs
phorge new component Button --docs
```

Generated files include:
- Component README.md
- VuePress config snippet
- Sidebar integration guide

### VitePress Integration

Similar to VuePress but optimized for VitePress configuration format.

### Docusaurus Integration

For React projects, generates Docusaurus-compatible documentation with:
- MDX documentation files
- Sidebar configuration snippets
- Component showcase examples

### Storybook Integration

Generates Storybook stories for interactive component documentation:

```bash
phorge new component Button --docs  # When Storybook is configured
```

Generates:
- `Button.stories.tsx` (React)
- `Button.stories.js` (Vue)

## ⚙️ Configuration

### Local vs Global Configuration

- **Local** (`.phorgerc.json`): Project-specific settings
- **Global** (`~/.phorge/config.json`): User-wide defaults

Local configuration takes precedence over global.

### Configuration File Structure

```json
{
  "framework": "vue",
  "docs": "vuepress",
  "testing": "vitest",
  "styles": "scss", 
  "customTemplating": false,
  "customTemplatesPath": null,
  "outputDir": "./src/components",
  "createdAt": "2025-12-19T...",
  "version": "0.1.0"
}
```

## 🛠️ Advanced Usage

### Custom VuePress Configuration

For complex VuePress setups, you can reference your existing configuration:

```javascript
// Your existing vuepress config (e.g., lib/helpers/vuepress-config.js)
module.exports = {
  title: 'My Design System',
  description: 'Component library documentation',
  themeConfig: {
    sidebar: {
      '/components/': [
        {
          title: 'Components',
          children: [
            '/components/button/',
            '/components/card/',
            // Phorge will suggest additions here
          ]
        }
      ]
    }
  }
}
```

Phorge will analyze your configuration and generate appropriate integration guides.

### Batch Component Generation

Generate entire component libraries:

```bash
# Generate design system components
phorge new component Button Card Modal Dialog Alert Badge --styles --tests --docs

# Generate page templates
phorge new page HomePage AboutPage ContactPage --docs
```

### Framework Migration

Easily migrate components between frameworks:

```bash
# Generate React version of Vue component
phorge new component Button --react --outputDir ./react-components

# Generate Angular version
phorge new component Button --angular --outputDir ./angular-components
```

## 🚦 Examples

### Complete Design System Component

```bash
# Initialize with Vue + VuePress + Vitest + SCSS
phorge init

# Generate a complete button component
phorge new component Button --styles --tests --docs
```

Generated files:
```
src/components/Button/
├── Button.vue           # Main component
├── Button.test.js       # Vitest tests
├── README.md           # Component documentation
├── .vuepress-config.js # VuePress integration
└── Button-integration.md # Setup instructions
```

### React Component Library

```bash
# Initialize with React + Storybook + Jest + SCSS
phorge init

# Generate multiple components
phorge new component Button Card Modal --styles --tests --docs
```

### Custom Templates Workflow

```bash
# 1. Initialize custom templates
phorge custom init

# 2. Copy defaults to customize
phorge custom copy

# 3. Edit Vue component template
phorge custom edit --framework vue

# 4. Generate with custom templates
phorge new component CustomButton
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by Vue CLI, Create React App, and Angular CLI
- Built with Commander.js, Inquirer, and Mustache
- Special thanks to the open source community

---

**Made with ❤️ for the frontend community**

*Phorge - Generate components, not boilerplate.*
