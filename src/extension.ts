import * as vscode from 'vscode';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { generateDualSpec } from './commands/generateDualSpec';
import { importFigmaCommand } from './commands/importFigma';
import { previewOpenAPI } from './commands/previewOpenAPI';
import { previewMCP } from './commands/previewMCP';
import { renderFigmaDesign, downloadImageAsBase64 } from './utils/figmaImageRenderer';
import { analyzeDesignWithAI, AIModelConfig, DesignAnalysis, Operation, Entity } from './utils/aiVisionAnalyzer';
import { generateTypeSpecFromAnalysis } from './utils/intelligentTypeSpecGenerator';
import { scaffoldTypeSpecProject } from './utils/projectScaffolder';

const execPromise = promisify(exec);

/**
 * Extension activation entry point
 * Called when VS Code activates the extension
 */
export function activate(context: vscode.ExtensionContext) {
  console.log('TypeSpec Figma Dual Emitter extension is now active');

  // Status bar item to show compilation status
  const statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    100
  );
  statusBarItem.text = '$(check) TypeSpec Ready';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('typespec.generateDualSpec', async () => {
      await generateDualSpec(context, statusBarItem);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('typespec.importFigma', async () => {
      await importFigmaCommand(context, statusBarItem);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('typespec.previewOpenAPI', async () => {
      await previewOpenAPI(context);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('typespec.previewMCP', async () => {
      await previewMCP();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('typespec.importFigmaInteractive', async () => {
      await showInteractiveFigmaImport(context, statusBarItem);
    })
  );

  // Watch for .tsp file changes and auto-compile if enabled
  const watcher = vscode.workspace.createFileSystemWatcher('**/*.tsp');
  
  watcher.onDidChange(async (_uri) => {
    const config = vscode.workspace.getConfiguration('typespec');
    const autoCompile = config.get<boolean>('autoCompileOnSave', true);
    
    if (autoCompile) {
      statusBarItem.text = '$(sync~spin) Compiling TypeSpec...';
      try {
        await generateDualSpec(context, statusBarItem, true); // silent mode
      } catch (error) {
        statusBarItem.text = '$(error) TypeSpec Error';
      }
    }
  });

  context.subscriptions.push(watcher);

  vscode.window.showInformationMessage('TypeSpec Figma Dual Emitter is ready!');
}

/**
 * Show interactive webview for Figma import
 */
async function showInteractiveFigmaImport(
  context: vscode.ExtensionContext,
  statusBarItem: vscode.StatusBarItem
) {
  const panel = vscode.window.createWebviewPanel(
    'figmaImport',
    'Import from Figma',
    vscode.ViewColumn.One,
    {
      enableScripts: true,
      retainContextWhenHidden: true
    }
  );

  // Get stored token if available
  const storedToken = await context.secrets.get('figma-token') || '';

  panel.webview.html = getInteractiveFigmaHTML(storedToken);

  // Handle messages from the webview
  panel.webview.onDidReceiveMessage(
    async (message) => {
      switch (message.command) {
        case 'import': {
          const { token, modelProvider, openaiKey, ollamaModel, customUrl, customKey, customModel, generateClient, createAemWebsite } = message;
          let fileId = message.fileId;
          
          // Extract file ID from full Figma URL if needed
          if (fileId && fileId.includes('figma.com')) {
            const match = fileId.match(/figma\.com\/(design|file)\/([a-zA-Z0-9]+)/);
            if (match) {
              fileId = match[2];
            } else {
              vscode.window.showErrorMessage('Invalid Figma URL. Please provide a valid Figma file URL or ID.');
              return;
            }
          }
          
          // Store tokens securely
          if (token) {
            await context.secrets.store('figma-token', token);
          }
          if (openaiKey) {
            await context.secrets.store('openai-key', openaiKey);
          }

          // Close panel
          panel.dispose();
          
          // Build model config based on provider
          const modelConfig: AIModelConfig = {
            model: 'gpt-4o'
          };
          
          if (modelProvider === 'openai') {
            modelConfig.apiKey = openaiKey;
            modelConfig.model = 'gpt-4o';
          } else if (modelProvider === 'ollama') {
            // Check if Ollama is running
            try {
              const response = await fetch('http://localhost:11434/api/tags');
              if (!response.ok) {
                throw new Error('Ollama not responding');
              }
            } catch (err) {
              vscode.window.showErrorMessage(
                'Ollama is not running or not installed.\n\n' +
                'Install Ollama from https://ollama.ai and run: ollama serve',
                'Open Ollama Website'
              ).then(action => {
                if (action === 'Open Ollama Website') {
                  vscode.env.openExternal(vscode.Uri.parse('https://ollama.ai'));
                }
              });
              statusBarItem.text = '$(error) Ollama not available';
              return;
            }
            
            modelConfig.baseURL = 'http://localhost:11434/v1';
            modelConfig.model = ollamaModel || 'llama3.2-vision';
          } else if (modelProvider === 'custom') {
            modelConfig.baseURL = customUrl;
            modelConfig.apiKey = customKey;
            modelConfig.model = customModel;
          }
          
          // Analysis and generation loop (allows retry)
          let confirmedAnalysis: DesignAnalysis | undefined;
          
          while (!confirmedAnalysis) {
            try {
              statusBarItem.text = '$(sync~spin) Rendering Figma design...';
              const { images, error } = await renderFigmaDesign(fileId, token);
              if (error || Object.keys(images).length === 0) {
                vscode.window.showErrorMessage(`Failed to render Figma design: ${error}`);
                return;
              }

              const firstImageUrl = Object.values(images)[0];
              statusBarItem.text = '$(sync~spin) Downloading design image...';
              const imageBase64 = await downloadImageAsBase64(firstImageUrl);

              statusBarItem.text = '$(sync~spin) Analyzing design with AI...';
              
              // Add cancellable progress notification
              let cancelled = false;
            const cancelPromise = vscode.window.withProgress(
              {
                location: vscode.ProgressLocation.Notification,
                title: 'Analyzing design with AI...',
                cancellable: true
              },
              async (progress, token) => {
                token.onCancellationRequested(() => {
                  cancelled = true;
                });
                
                // Progress updates every 10 seconds
                let elapsed = 0;
                const progressInterval = setInterval(() => {
                  elapsed += 10;
                  const minutes = Math.floor(elapsed / 60);
                  const seconds = elapsed % 60;
                  progress.report({ 
                    message: `Still analyzing... (${minutes}:${seconds.toString().padStart(2, '0')}) - Can take 1-10 min` 
                  });
                }, 10000);
                
                // Add timeout wrapper (10 minutes max for slower models)
                const analysisPromise = analyzeDesignWithAI(imageBase64, modelConfig);
                const timeoutPromise = new Promise((_, reject) => 
                  setTimeout(() => {
                    clearInterval(progressInterval);
                    reject(new Error('AI analysis timed out after 10 minutes. The model may be overloaded. Try again or use a different model.'));
                  }, 600000)
                );
                const cancelCheckPromise = new Promise((_, reject) => {
                  const interval = setInterval(() => {
                    if (cancelled) {
                      clearInterval(interval);
                      clearInterval(progressInterval);
                      reject(new Error('Analysis cancelled by user'));
                    }
                  }, 100);
                });
                
                try {
                  const result = await Promise.race([analysisPromise, timeoutPromise, cancelCheckPromise]);
                  clearInterval(progressInterval);
                  return result;
                } catch (err) {
                  clearInterval(progressInterval);
                  throw err;
                }
              }
            );
            
            let currentAnalysis: DesignAnalysis;
            try {
              currentAnalysis = await cancelPromise as DesignAnalysis;
              statusBarItem.text = '$(check) Analysis complete';
            } catch (err) {
              const error = err as Error;
              if (cancelled || error.message.includes('cancelled')) {
                statusBarItem.text = '$(x) Analysis cancelled';
                vscode.window.showWarningMessage('AI analysis was cancelled');
              } else {
                statusBarItem.text = '$(x) Analysis failed';
                vscode.window.showErrorMessage(`AI analysis failed: ${error.message}`);
              }
              setTimeout(() => statusBarItem.text = '', 3000);
              return;
            }

            // Build detailed summary
            const capabilities: string[] = [];
            const operations: Operation[] = currentAnalysis.operations || [];
            const entities: Entity[] = currentAnalysis.entities || [];
            
            if (currentAnalysis.pageType === 'catalog') {
              capabilities.push('catalog with filters & search');
              capabilities.push('pagination support');
            }
            if (operations.some((op) => op.path.includes('cart'))) {
              capabilities.push('shopping cart');
            }
            if (operations.some((op) => op.method === 'POST' && op.path.includes('checkout'))) {
              capabilities.push('checkout process');
            }
            if (operations.some((op) => op.method === 'POST')) {
              capabilities.push('create/add items');
            }
            if (operations.some((op) => op.method === 'DELETE')) {
              capabilities.push('delete items');
            }
            if (operations.some((op) => op.method === 'PUT' || op.method === 'PATCH')) {
              capabilities.push('update items');
            }
            if (operations.some((op) => op.parameters?.some((p) => p.name === 'search' || p.name === 'query'))) {
              capabilities.push('search functionality');
            }
            if (operations.some((op) => op.parameters?.some((p) => p.name.includes('filter')))) {
              capabilities.push('filtering');
            }

            const summaryItems = capabilities.length > 0 
              ? capabilities.map(c => `  - ${c}`).join('\n')
              : operations.map((op) => `  - ${op.method} ${op.path}`).join('\n');

            const proceed = await vscode.window.showInformationMessage(
              `This is what I could identify. Is this your intent?\n\n` +
              `${currentAnalysis.description || `A ${currentAnalysis.pageType} application`} with:\n${summaryItems}\n\n` +
              `Service: ${currentAnalysis.suggestedServiceName}\n` +
              `Entities: ${entities.map((e) => e.name).join(', ')}\n` +
              `Operations: ${operations.length} endpoints`,
              { modal: true },
              'Yes! Generate TypeSpec', 'Not quite right, try again', 'No, Cancel'
            );

            if (proceed === 'Not quite right, try again') {
              statusBarItem.text = '$(sync~spin) Re-analyzing with AI...';
              // Re-run the analysis - loop will continue
              continue;
            }

            if (proceed !== 'Yes! Generate TypeSpec') {
              statusBarItem.text = '$(x) Cancelled';
              setTimeout(() => statusBarItem.text = '', 3000);
              return;
            }

            // User confirmed - save and break out of analysis loop
            confirmedAnalysis = currentAnalysis;
            break;
          } catch (err) {
            const error = err as Error;
            vscode.window.showErrorMessage(`Import failed: ${error.message}`);
            statusBarItem.text = '$(error) Import Failed';
            return;
          }
        } // End of while loop
        
        // Now proceed with generation (analysis is confirmed)
        try {
          statusBarItem.text = '$(sync~spin) Generating TypeSpec...';
          const typespecCode = await generateTypeSpecFromAnalysis(confirmedAnalysis);

          const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
          if (!workspaceFolder) {
            vscode.window.showErrorMessage('No workspace folder found');
            return;
          }

          const projectPath = workspaceFolder.uri.fsPath;
          await scaffoldTypeSpecProject({
            projectPath,
            projectName: confirmedAnalysis.suggestedServiceName,
            mainTspContent: typespecCode,
            generateClient: generateClient || false,
            createAemWebsite: createAemWebsite || false,
            entities: confirmedAnalysis.entities || [],
            operations: confirmedAnalysis.operations || []
          });            statusBarItem.text = '$(check) TypeSpec generated!';
            
            // Ask if user wants to compile
            const runCompilation = await vscode.window.showInformationMessage(
              'TypeSpec files generated successfully!\n\n' +
              'Run compilation to generate OpenAPI and MCP specs?',
              { modal: true },
              'Yes, Run Compilation', 'No, I\'ll do it later'
            );

            if (runCompilation !== 'Yes, Run Compilation') {
              // Just open the main.tsp file
              vscode.window.showInformationMessage(
                '✅ TypeSpec project generated!\n\nRun "npm install --legacy-peer-deps && npm run build" manually when ready.',
                'Open main.tsp'
              ).then(action => {
                if (action === 'Open main.tsp') {
                  vscode.workspace.openTextDocument(path.join(projectPath, 'main.tsp')).then(doc => {
                    vscode.window.showTextDocument(doc);
                  });
                }
              });
              statusBarItem.text = '';
              return;
            }

            // User chose to compile - run the build process
            statusBarItem.text = '$(sync~spin) Compiling TypeSpec...';
            
            try {
              // Install dependencies first
              statusBarItem.text = '$(sync~spin) Installing dependencies...';
              await execPromise('npm install --legacy-peer-deps', { cwd: projectPath });
              
              // Compile TypeSpec
              statusBarItem.text = '$(sync~spin) Compiling TypeSpec to OpenAPI & MCP...';
              await execPromise('npm run build', { cwd: projectPath });
              
              statusBarItem.text = '$(check) Complete!';
              
              // Initialize git repository
              try {
                await execPromise('git init', { cwd: projectPath });
              } catch (gitErr) {
                // Git init failed, but continue
                console.log('Git init failed, continuing anyway');
              }
              
              // Build servers after TypeSpec compilation
              statusBarItem.text = '$(sync~spin) Building servers...';
              try {
                await execPromise('npm run build:ts', { cwd: projectPath });
              } catch (buildErr) {
                console.log('TypeScript build failed:', buildErr);
              }
              
              statusBarItem.text = '$(check) Complete!';
              
              // Show next steps dialog
              const buttons = ['Start API Server', 'Start MCP Server'];
              if (createAemWebsite) {
                buttons.push('Start AEM Website');
              }
              buttons.push('Open README');
              
              vscode.window.showInformationMessage(
                '✅ Project generated successfully!\n\n' +
                'TypeSpec compiled to:\n' +
                '  • OpenAPI spec: tsp-output/openapi/openapi.yaml\n' +
                '  • MCP server: tsp-output/typespec-mcp-server-js/\n' +
                '  • Server stubs: dist/src/server.js & mcp-server.js\n' +
                (createAemWebsite ? '  • AEM website: website/ folder (git repo initialized)\n' : '') +
                '\n' +
                'What would you like to do next?',
                ...buttons
              ).then(async action => {
                if (action === 'Start API Server') {
                  const terminal = vscode.window.createTerminal({ cwd: projectPath, name: 'API Server' });
                  terminal.show();
                  terminal.sendText('npm start');
                } else if (action === 'Start MCP Server') {
                  const terminal = vscode.window.createTerminal({ cwd: projectPath, name: 'MCP Server' });
                  terminal.show();
                  terminal.sendText('npm run mcp');
                } else if (action === 'Start AEM Website') {
                  const websitePath = path.join(projectPath, 'website');
                  const aemTerminal = vscode.window.createTerminal({ cwd: websitePath, name: 'AEM Franklin' });
                  aemTerminal.show();
                  aemTerminal.sendText('# First, install AEM CLI if not already installed');
                  aemTerminal.sendText('# npm install -g @adobe/aem-cli');
                  aemTerminal.sendText('');
                  aemTerminal.sendText('# Configure fstab.yaml with your SharePoint URL before running:');
                  aemTerminal.sendText('aem up');
                } else if (action === 'Open README') {
                  vscode.workspace.openTextDocument(path.join(projectPath, 'README.md')).then(doc => {
                    vscode.window.showTextDocument(doc);
                  });
                }
              });
            } catch (compileErr) {
              const compileError = compileErr as Error;
              statusBarItem.text = '$(warning) Generated (compile failed)';
              vscode.window.showWarningMessage(
                `TypeSpec generated but compilation failed: ${compileError.message}\n\nRun 'npm install && npm run build' manually.`,
                'Open main.tsp'
              ).then(action => {
                if (action === 'Open main.tsp') {
                  vscode.workspace.openTextDocument(path.join(projectPath, 'main.tsp')).then(doc => {
                    vscode.window.showTextDocument(doc);
                  });
                }
              });
            }
            
            setTimeout(() => statusBarItem.text = '', 3000);
          } catch (err) {
            const error = err as Error;
            vscode.window.showErrorMessage(`Import failed: ${error.message}`);
            statusBarItem.text = '$(error) Import Failed';
          }
          break;
        }
        case 'cancel': {
          panel.dispose();
          break;
        }
      }
    },
    undefined,
    context.subscriptions
  );
}

/**
 * Generate HTML for interactive Figma import webview
 */
function getInteractiveFigmaHTML(savedToken: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Import from Figma</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            padding: 20px;
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
        }
        h1 {
            color: var(--vscode-foreground);
            margin-bottom: 10px;
        }
        .description {
            color: var(--vscode-descriptionForeground);
            margin-bottom: 30px;
            line-height: 1.5;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
        }
        input[type="text"], input[type="password"], select {
            width: 100%;
            padding: 8px;
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            border-radius: 2px;
            font-size: 14px;
        }
        input:focus, select:focus {
            outline: 1px solid var(--vscode-focusBorder);
        }
        .help-text {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-top: 4px;
        }
        .help-text a {
            color: var(--vscode-textLink-foreground);
        }
        .button-group {
            display: flex;
            gap: 10px;
            margin-top: 30px;
        }
        button {
            padding: 8px 16px;
            border: none;
            border-radius: 2px;
            cursor: pointer;
            font-size: 14px;
        }
        .btn-primary {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
        }
        .btn-primary:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .btn-secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        .btn-secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        .example {
            background-color: var(--vscode-textBlockQuote-background);
            padding: 10px;
            border-left: 3px solid var(--vscode-textBlockQuote-border);
            margin-top: 10px;
            font-family: var(--vscode-editor-font-family);
            font-size: 12px;
        }
        .checkbox-group {
            background-color: var(--vscode-input-background);
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
            padding: 16px;
            margin-bottom: 20px;
        }
        .checkbox-group label {
            display: flex;
            align-items: center;
            margin-bottom: 12px;
            cursor: pointer;
            font-weight: 500;
        }
        .checkbox-group label:last-child {
            margin-bottom: 0;
        }
        .checkbox-group input[type="checkbox"] {
            margin-right: 10px;
            cursor: pointer;
        }
        .checkbox-group .help-text {
            margin-left: 30px;
            margin-top: -8px;
            margin-bottom: 12px;
        }
        .hidden {
            display: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎨 Import Figma Design</h1>
        <p class="description">
            Convert your Figma designs into TypeSpec models using AI vision analysis. 
            The extension will screenshot your design and use AI to understand the page type 
            and generate intelligent API operations.
        </p>

        <form id="importForm">
            <div class="form-group">
                <label for="modelProvider">AI Model Provider</label>
                <select id="modelProvider" name="modelProvider" required>
                    <option value="openai">OpenAI (GPT-4o Vision)</option>
                    <option value="ollama">Ollama (Local)</option>
                    <option value="custom">Custom Endpoint</option>
                </select>
                <div class="help-text">
                    Choose which AI vision model to use for design analysis
                </div>
            </div>

            <div class="form-group" id="openaiKeyGroup">
                <label for="openaiKey">OpenAI API Key</label>
                <input 
                    type="password" 
                    id="openaiKey" 
                    name="openaiKey" 
                    placeholder="sk-..." 
                />
                <div class="help-text">
                    Get your API key from 
                    <a href="https://platform.openai.com/api-keys">OpenAI Platform</a>
                </div>
            </div>

            <div class="form-group hidden" id="ollamaModelGroup">
                <label for="ollamaModel">Ollama Model Name</label>
                <input 
                    type="text" 
                    id="ollamaModel" 
                    name="ollamaModel" 
                    placeholder="llama3.2-vision" 
                    value="llama3.2-vision"
                />
                <div class="help-text">
                    Make sure Ollama is running locally with this vision model installed
                </div>
            </div>

            <div class="form-group hidden" id="customUrlGroup">
                <label for="customUrl">Custom API Base URL</label>
                <input 
                    type="text" 
                    id="customUrl" 
                    name="customUrl" 
                    placeholder="https://api.example.com/v1" 
                />
            </div>

            <div class="form-group hidden" id="customKeyGroup">
                <label for="customKey">Custom API Key</label>
                <input 
                    type="password" 
                    id="customKey" 
                    name="customKey" 
                    placeholder="your-api-key" 
                />
            </div>

            <div class="form-group hidden" id="customModelGroup">
                <label for="customModel">Custom Model Name</label>
                <input 
                    type="text" 
                    id="customModel" 
                    name="customModel" 
                    placeholder="gpt-4-vision-preview" 
                />
            </div>

            <div class="form-group">
                <label for="token">Figma Personal Access Token</label>
                <input 
                    type="password" 
                    id="token" 
                    name="token" 
                    placeholder="figd_..." 
                    value="${savedToken}"
                    required
                />
                <div class="help-text">
                    Don't have a token? 
                    <a href="https://www.figma.com/developers/api#access-tokens">Get one here</a>
                </div>
            </div>

            <div class="form-group">
                <label for="fileId">Figma File URL or ID</label>
                <input 
                    type="text" 
                    id="fileId" 
                    name="fileId" 
                    placeholder="Paste full URL or just the file ID..." 
                    required
                />
                <div class="help-text">
                    You can paste the full URL directly from your browser!
                </div>
                <div class="example">
                    Example URL: <code>https://www.figma.com/design/<strong>n0l5cOMAlgEbbX0M7QuzZm</strong>/My-Design</code><br>
                    Or just the ID: <code><strong>n0l5cOMAlgEbbX0M7QuzZm</strong></code>
                </div>
            </div>

            <div class="checkbox-group">
                <label>
                    <input type="checkbox" id="generateClient" name="generateClient" checked />
                    Generate TypeScript Client
                </label>
                <div class="help-text">
                    Creates a ready-to-use TypeScript client SDK for your API
                </div>
                
                <label>
                    <input type="checkbox" id="createAemWebsite" name="createAemWebsite" />
                    Create AEM Website (Franklin)
                </label>
                <div class="help-text">
                    Generates a modern website using Adobe Experience Manager / Franklin that consumes data from SharePoint
                </div>
            </div>

            <div class="button-group">
                <button type="submit" class="btn-primary">
                    Import Design
                </button>
                <button type="button" id="cancelBtn" class="btn-secondary">
                    Cancel
                </button>
            </div>
        </form>
    </div>

    <script>
        const vscode = acquireVsCodeApi();

        // Show/hide fields based on model provider selection
        document.getElementById('modelProvider').addEventListener('change', (e) => {
            const provider = e.target.value;
            
            // Hide all provider-specific fields
            document.getElementById('openaiKeyGroup').classList.add('hidden');
            document.getElementById('ollamaModelGroup').classList.add('hidden');
            document.getElementById('customUrlGroup').classList.add('hidden');
            document.getElementById('customKeyGroup').classList.add('hidden');
            document.getElementById('customModelGroup').classList.add('hidden');
            
            // Show relevant fields
            if (provider === 'openai') {
                document.getElementById('openaiKeyGroup').classList.remove('hidden');
            } else if (provider === 'ollama') {
                document.getElementById('ollamaModelGroup').classList.remove('hidden');
            } else if (provider === 'custom') {
                document.getElementById('customUrlGroup').classList.remove('hidden');
                document.getElementById('customKeyGroup').classList.remove('hidden');
                document.getElementById('customModelGroup').classList.remove('hidden');
            }
        });

        document.getElementById('importForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const modelProvider = document.getElementById('modelProvider').value;
            const token = document.getElementById('token').value;
            const fileId = document.getElementById('fileId').value;

            const message = {
                command: 'import',
                token: token,
                fileId: fileId,
                modelProvider: modelProvider,
                generateClient: document.getElementById('generateClient').checked,
                createAemWebsite: document.getElementById('createAemWebsite').checked
            };

            // Add provider-specific fields
            if (modelProvider === 'openai') {
                message.openaiKey = document.getElementById('openaiKey').value;
            } else if (modelProvider === 'ollama') {
                message.ollamaModel = document.getElementById('ollamaModel').value;
            } else if (modelProvider === 'custom') {
                message.customUrl = document.getElementById('customUrl').value;
                message.customKey = document.getElementById('customKey').value;
                message.customModel = document.getElementById('customModel').value;
            }

            vscode.postMessage(message);
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            vscode.postMessage({ command: 'cancel' });
        });
    </script>
</body>
</html>`;
}

/**
 * Extension deactivation
 */
export function deactivate() {
  console.log('TypeSpec Figma Dual Emitter extension deactivated');
}
