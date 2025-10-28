# Testing the Extension in VS Code

## Quick Testing Guide

### Step 1: Compile the Extension

Make sure the extension is compiled:

```bash
npm run compile
```

Or run the watch task (auto-compiles on save):

```bash
npm run watch
```

### Step 2: Open Extension Development Host

1. **Press F5** (or Run > Start Debugging)
2. A new VS Code window will open (titled **[Extension Development Host]**)
3. Wait for the extension to load (check the status bar for "TypeSpec Ready")

### Step 3: Test the Command Palette

In the **Extension Development Host** window:

1. **Press**: `Cmd+Shift+P` (macOS) or `Ctrl+Shift+P` (Windows/Linux)
2. **Type**: `TypeSpec`
3. **You should see**:
   - TypeSpec: Import from Figma (Interactive) ✨ **USE THIS ONE**
   - TypeSpec: Import Figma Design
   - TypeSpec: Generate Dual Spec (OpenAPI + MCP)
   - TypeSpec: Preview OpenAPI Spec
   - TypeSpec: Preview MCP Spec

### Step 4: Import a Figma Design

1. Run: **TypeSpec: Import from Figma (Interactive)**
2. Configure the webview form:
   - **AI Provider**: Choose OpenAI or Ollama
   - **Figma Token**: Your Figma personal access token
   - **Figma URL**: Paste your Figma design URL
   - **✅ Generate TypeScript Client**: (checked)
   - **☐ Create AEM Website**: (optional)
3. Click **Import Design**
4. Wait for AI analysis (30 seconds for OpenAI, 3-10 min for Ollama)
5. Confirm the analysis
6. Choose to compile or skip

## Troubleshooting

### Command Palette Not Working

**Issue**: Can't open command palette in Extension Development Host

**Solutions**:

1. **Check keyboard shortcut**:
   - macOS: `Cmd+Shift+P`
   - Windows/Linux: `Ctrl+Shift+P`

2. **Try menu**:
   - Click **View** → **Command Palette**

3. **Restart Extension Development Host**:
   - Close the Extension Development Host window
   - In your main VS Code window, press **F5** again

4. **Check for errors**:
   - In your main VS Code (not Extension Development Host)
   - Open **View** → **Output**
   - Select **Log (Extension Host)** from dropdown
   - Look for errors

### Extension Not Loading

**Issue**: Commands don't appear in palette

**Solutions**:

1. **Check compilation**:
   ```bash
   npm run compile
   ```

2. **Check activation**:
   - Look for "TypeSpec Figma Dual Emitter is ready!" notification
   - Check status bar for "TypeSpec Ready"

3. **View logs**:
   - In Extension Development Host: **Help** → **Toggle Developer Tools**
   - Check Console tab for errors

4. **Reinstall dependencies**:
   ```bash
   npm install --legacy-peer-deps
   npm run compile
   ```

### Webview Not Showing

**Issue**: Webview doesn't open after running command

**Solutions**:

1. **Check for popup blockers**:
   - Make sure VS Code can create new panels

2. **Check errors in console**:
   - Open Developer Tools in Extension Development Host
   - Look for JavaScript errors

3. **Restart extension**:
   - Close Extension Development Host
   - Press F5 again

### AI Analysis Fails

**OpenAI Issues**:
- Verify API key is correct
- Check OpenAI account has credits
- Try different model (gpt-4o-mini)

**Ollama Issues**:
- Ensure Ollama is running: `ollama serve`
- Check model is installed: `ollama list`
- Pull model if missing: `ollama pull llama3.2-vision`
- Verify Ollama is accessible: `curl http://localhost:11434/api/tags`

## Quick Test Workflow

### Using OpenAI (Fastest - ~30 seconds)

```bash
# 1. Start extension development
# In main VS Code:
npm run compile
# Press F5

# 2. In Extension Development Host:
# Cmd+Shift+P → "TypeSpec: Import from Figma (Interactive)"

# 3. Configure:
# - AI Provider: OpenAI
# - API Key: sk-...
# - Figma Token: figd_...
# - Figma URL: https://www.figma.com/design/YOUR_FILE_ID/Design
# - ✅ Generate TypeScript Client
# - ☐ Create AEM Website

# 4. Click Import Design
# Wait ~30 seconds for analysis

# 5. Confirm analysis
# Choose "Yes, Run Compilation"

# 6. Check results
# Open: test-output/your-project/
```

### Using Ollama (Free but slower - ~5 minutes)

```bash
# 0. Start Ollama first
ollama serve

# (In another terminal)
# 1. Start extension development
npm run compile
# Press F5

# 2. In Extension Development Host:
# Cmd+Shift+P → "TypeSpec: Import from Figma (Interactive)"

# 3. Configure:
# - AI Provider: Ollama
# - Model: llama3.2-vision
# - Figma Token: figd_...
# - Figma URL: https://www.figma.com/design/YOUR_FILE_ID/Design
# - ✅ Generate TypeScript Client
# - ☐ Create AEM Website

# 4. Click Import Design
# Wait 3-10 minutes for analysis (be patient!)

# 5. Confirm analysis
# Choose "Yes, Run Compilation"

# 6. Check results
# Open: test-output/your-project/
```

## Expected Results

After successful import and compilation:

```
test-output/
└── your-project/
    ├── main.tsp                    # TypeSpec specification
    ├── tspconfig.yaml              # TypeSpec config
    ├── package.json                # Project dependencies
    ├── tsconfig.json               # TypeScript config
    ├── README.md                   # Usage instructions
    ├── src/
    │   ├── server.ts              # REST API server
    │   └── mcp-server.ts          # MCP server
    ├── dist/                       # Compiled JavaScript
    │   └── src/
    │       ├── server.js          # (run: npm start)
    │       └── mcp-server.js      # (run: npm run mcp)
    ├── tsp-output/                 # Generated specs
    │   ├── openapi/
    │   │   └── openapi.yaml       # OpenAPI 3.0 spec
    │   └── typespec-mcp-server-js/
    │       ├── index.ts           # MCP tools
    │       └── schemas/           # Zod schemas
    ├── generated/                  # (if Generate Client checked)
    │   └── client/
    │       └── src/               # TypeScript client SDK
    └── website/                    # (if Create AEM Website checked)
        ├── blocks/
        ├── scripts/
        ├── styles/
        └── fstab.yaml
```

## Testing Generated Servers

### Test REST API

```bash
cd test-output/your-project
npm install --legacy-peer-deps
npm run build:ts
npm start

# In another terminal:
curl http://localhost:3000/products
```

### Test MCP Server

```bash
cd test-output/your-project
npm run mcp

# Or preview in VS Code:
# Cmd+Shift+P → "TypeSpec: Preview MCP"
```

### Test AEM Website (if generated)

```bash
cd test-output/your-project/website
npm install -g @adobe/aem-cli
aem up

# Open: http://localhost:3000
```

## Debugging Tips

### Enable Verbose Logging

In Extension Development Host, open Developer Tools:
- **Help** → **Toggle Developer Tools**
- Check **Console** tab for extension logs

### Check TypeSpec Compilation

```bash
cd test-output/your-project
npm run build
# Should show TypeSpec compilation progress
```

### Check TypeScript Compilation

```bash
cd test-output/your-project
npm run build:ts
# Should compile src/*.ts to dist/*.js
```

### View Generated OpenAPI

```bash
cat test-output/your-project/tsp-output/openapi/openapi.yaml
```

### View Generated MCP Tools

```bash
cat test-output/your-project/tsp-output/typespec-mcp-server-js/tools.ts
```

## Common Errors

### "No workspace folder found"

**Fix**: Open a folder in Extension Development Host before running commands:
```
File → Open Folder → Select any folder
```

### "Figma token not found"

**Fix**: Enter your Figma personal access token in the webview form

### "Failed to render Figma design"

**Fix**: 
- Check Figma token is valid
- Verify Figma file ID is correct
- Ensure Figma file is accessible (not private)

### "AI analysis failed"

**Fix**:
- OpenAI: Check API key and credits
- Ollama: Ensure `ollama serve` is running
- Check network connection

### "TypeScript compilation errors"

**Fix**:
```bash
cd test-output/your-project
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npm run build:ts
```

## Quick Reference

### Extension Commands

| Command | Description | Shortcut |
|---------|-------------|----------|
| TypeSpec: Import from Figma (Interactive) | Open webview import UI | - |
| TypeSpec: Import Figma Design | Quick command import | - |
| TypeSpec: Generate Dual Spec | Compile TypeSpec | - |
| TypeSpec: Preview OpenAPI | View OpenAPI spec | - |
| TypeSpec: Preview MCP | View MCP spec | - |

### Generated Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Compile TypeSpec → OpenAPI + MCP |
| `npm run build:ts` | Compile TypeScript → JavaScript |
| `npm run build:all` | Run both builds |
| `npm start` | Start REST API server (port 3000) |
| `npm run mcp` | Start MCP server (stdio) |

### File Locations

| Path | Description |
|------|-------------|
| `main.tsp` | TypeSpec specification |
| `tsp-output/openapi/openapi.yaml` | Generated OpenAPI spec |
| `tsp-output/typespec-mcp-server-js/` | Generated MCP code |
| `dist/src/server.js` | Compiled REST API |
| `dist/src/mcp-server.js` | Compiled MCP server |
| `generated/client/` | TypeScript client SDK |
| `website/` | AEM Franklin website |

---

**Need more help?** Check:
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Complete setup guide
- [USAGE.md](./USAGE.md) - Detailed usage instructions
- [SHAREPOINT_SETUP.md](./SHAREPOINT_SETUP.md) - SharePoint integration
