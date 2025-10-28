import * as vscode from 'vscode';
import { renderFigmaDesign, downloadImageAsBase64 } from '../utils/figmaImageRenderer';
import { analyzeDesignWithAI, AIModelConfig } from '../utils/aiVisionAnalyzer';
import { generateTypeSpecFromAnalysis } from '../utils/intelligentTypeSpecGenerator';
import { scaffoldTypeSpecProject } from '../utils/projectScaffolder';
import * as path from 'path';

export async function importFigmaCommand(
  context: vscode.ExtensionContext,
  statusBarItem: vscode.StatusBarItem,
  providedToken?: string,
  providedFileId?: string
): Promise<void> {
  try {
    statusBarItem.text = '$(sync~spin) Importing from Figma...';

    let figmaToken = providedToken || await context.secrets.get('figma-token') || '';
    if (!figmaToken) {
      figmaToken = await vscode.window.showInputBox({
        prompt: 'Enter your Figma Personal Access Token',
        password: true,
        placeHolder: 'figd_...',
      }) || '';
      if (!figmaToken) {
        vscode.window.showErrorMessage('Figma token is required');
        statusBarItem.text = '$(error) Import Failed';
        return;
      }
      await context.secrets.store('figma-token', figmaToken);
    }

    let fileId = providedFileId;
    if (!fileId) {
      fileId = await vscode.window.showInputBox({
        prompt: 'Enter Figma File ID (from URL)',
        placeHolder: 'ABC123XYZ',
      }) || '';
    }
    if (!fileId) {
      vscode.window.showErrorMessage('Figma file ID is required');
      statusBarItem.text = '$(error) Import Failed';
      return;
    }

    const modelChoice = await vscode.window.showQuickPick(
      ['OpenAI (GPT-4o)', 'Local Model (Ollama)', 'Custom'],
      { placeHolder: 'Select AI vision model provider' }
    );
    if (!modelChoice) {
      statusBarItem.text = '$(error) Import Cancelled';
      return;
    }

    const modelConfig: AIModelConfig = { model: 'gpt-4o' };

    if (modelChoice.includes('OpenAI')) {
      let apiKey = await context.secrets.get('openai-key') || '';
      if (!apiKey) {
        apiKey = await vscode.window.showInputBox({
          prompt: 'Enter your OpenAI API Key',
          password: true,
          placeHolder: 'sk-...',
        }) || '';
        if (!apiKey) {
          vscode.window.showErrorMessage('OpenAI API key is required');
          statusBarItem.text = '$(error) Import Failed';
          return;
        }
        await context.secrets.store('openai-key', apiKey);
      }
      modelConfig.apiKey = apiKey;
      modelConfig.model = 'gpt-4o';
    } else if (modelChoice.includes('Ollama')) {
      modelConfig.baseURL = 'http://localhost:11434/v1';
      modelConfig.model = await vscode.window.showInputBox({
        prompt: 'Enter Ollama model name (must support vision)',
        value: 'llama3.2-vision',
        placeHolder: 'llama3.2-vision, llava, etc.'
      }) || 'llama3.2-vision';
    } else {
      modelConfig.baseURL = await vscode.window.showInputBox({
        prompt: 'Enter custom API base URL',
        placeHolder: 'http://localhost:8000/v1',
      }) || '';
      modelConfig.apiKey = await vscode.window.showInputBox({
        prompt: 'Enter API key (leave empty if not required)',
        password: true,
      }) || undefined;
      modelConfig.model = await vscode.window.showInputBox({
        prompt: 'Enter model name',
        placeHolder: 'gpt-4-vision-preview',
      }) || 'gpt-4-vision-preview';
    }

    statusBarItem.text = '$(sync~spin) Rendering Figma design...';
    const { images, error } = await renderFigmaDesign(fileId, figmaToken);
    if (error || Object.keys(images).length === 0) {
      vscode.window.showErrorMessage(`Failed to render Figma design: ${error}`);
      statusBarItem.text = '$(error) Render Failed';
      return;
    }

    const firstImageUrl = Object.values(images)[0];
    statusBarItem.text = '$(sync~spin) Downloading design image...';
    const imageBase64 = await downloadImageAsBase64(firstImageUrl);

    statusBarItem.text = '$(sync~spin) Analyzing design with AI...';
    console.log('Starting AI analysis with model:', modelConfig.model);
    const analysis = await analyzeDesignWithAI(imageBase64, modelConfig);
    console.log('AI analysis complete:', JSON.stringify(analysis, null, 2));
    
    // Validate analysis results
    if (!analysis.suggestedServiceName) {
      vscode.window.showErrorMessage('AI analysis failed: No service name identified');
      statusBarItem.text = '$(error) Analysis Failed';
      console.error('Analysis missing service name:', analysis);
      return;
    }

    const proceed = await vscode.window.showInformationMessage(
      `AI Analysis Complete!

Page Type: ${analysis.pageType}
Service: ${analysis.suggestedServiceName}
Entities: ${analysis.entities.length}
Operations: ${analysis.operations.length}

Proceed with generation?`,
      'Yes', 'No'
    );

    if (proceed !== 'Yes') {
      statusBarItem.text = '$(info) Import Cancelled';
      return;
    }

    statusBarItem.text = '$(sync~spin) Generating TypeSpec...';
    const typespecCode = generateTypeSpecFromAnalysis(analysis);

    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
      vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
      statusBarItem.text = '$(error) No Workspace';
      return;
    }

    const projectPath = workspaceFolder.uri.fsPath;
    statusBarItem.text = '$(sync~spin) Creating project structure...';

    try {
      await scaffoldTypeSpecProject({
        projectPath,
        projectName: analysis.suggestedServiceName,
        mainTspContent: typespecCode,
        entities: analysis.entities,
        operations: analysis.operations
      });
    } catch (scaffoldError) {
      const errMsg = scaffoldError instanceof Error ? scaffoldError.message : String(scaffoldError);
      vscode.window.showErrorMessage(`Failed to create project: ${errMsg}`);
      statusBarItem.text = '$(error) Scaffold Failed';
      console.error('Scaffolding error:', scaffoldError);
      return;
    }

    statusBarItem.text = '$(check) Import Complete!';

    vscode.window.showInformationMessage(
      `✅ TypeSpec project generated!

Next steps:
1. Run 'npm install' in the terminal
2. Run 'npm run build' to compile
3. Check generated/ folder for OpenAPI and MCP specs`,
      'Open main.tsp'
    ).then(action => {
      if (action === 'Open main.tsp') {
        vscode.workspace.openTextDocument(path.join(projectPath, 'main.tsp')).then(doc => {
          vscode.window.showTextDocument(doc);
        });
      }
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Import failed: ${message}`);
    statusBarItem.text = '$(error) Import Failed';
  }
}
