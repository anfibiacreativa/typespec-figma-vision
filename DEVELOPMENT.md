# TypeSpec Figma Dual Emitter - Extension Development

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Compile the extension:**
   ```bash
   npm run compile
   ```

3. **Run in development mode:**
   - Press `F5` in VS Code
   - This opens an Extension Development Host window
   - Test your commands there

4. **Watch for changes:**
   ```bash
   npm run watch
   ```

## Development Workflow

### Adding a New Command

1. Create command handler in `src/commands/`
2. Register in `src/extension.ts`
3. Add to `package.json` contributions
4. Test in Extension Development Host

### Testing the Extension

1. Open Extension Development Host (F5)
2. Open a folder/workspace
3. Run commands via Command Palette (`Cmd+Shift+P`)
4. Check Debug Console for logs

### Building for Production

```bash
npm run compile
npm run package
```

This creates a `.vsix` file you can:
- Install locally: `code --install-extension typespec-figma-dual-emitter-0.1.0.vsix`
- Share with others
- Publish to VS Code Marketplace

## Project Structure

```
src/
├── extension.ts              # Main entry point, activation
├── commands/                 # Command implementations
│   ├── generateDualSpec.ts   # Compile TypeSpec
│   ├── importFigma.ts        # Fetch & convert Figma
│   ├── previewOpenAPI.ts     # Swagger UI preview
│   └── previewMCP.ts         # JSON preview
├── utils/                    # Helper functions
│   ├── runTypeSpec.ts        # TypeSpec compiler wrapper
│   ├── figmaToTypeSpec.ts    # Conversion logic
│   └── fileUtils.ts          # File operations
└── webviews/                 # HTML templates
    ├── openapi.html
    ├── mcp.html
    └── figmaImport.html
```

## Key Dependencies

- `@typespec/compiler` - TypeSpec compilation
- `axios` - HTTP requests to Figma API
- `vscode` - VS Code Extension API

## TypeSpec Configuration

The extension expects a TypeSpec project with:
- `main.tsp` or `index.tsp` entry point
- Configured emitters in `tspconfig.yaml`

Example `tspconfig.yaml`:
```yaml
emit:
  - "@typespec/openapi3"
  - "@typespec/mcp"
options:
  "@typespec/openapi3":
    output-file: openapi.yaml
  "@typespec/mcp":
    output-file: mcp.json
```

## Debugging

1. Set breakpoints in TypeScript files
2. Press F5 to start debugging
3. Extension Host window opens with debugger attached
4. Check Debug Console for output

## Common Issues

### TypeSpec compiler not found
```bash
npm install @typespec/compiler
```

### Figma API 403 errors
- Check your Personal Access Token
- Verify file permissions in Figma

### Preview not working
- Ensure specs are generated first
- Check file paths in configuration

## Publishing

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Run `npm run package`
4. Publish: `vsce publish`

## Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [TypeSpec Documentation](https://typespec.io)
- [Figma API](https://www.figma.com/developers/api)
