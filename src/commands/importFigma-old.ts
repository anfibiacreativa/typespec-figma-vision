import * as vscode from 'vscode';
import * as path from 'path';
import axios from 'axios';
import { figmaToTypeSpec } from '../utils/figmaToTypeSpec';
import { writeFile, ensureDirectory } from '../utils/fileUtils';
import { generateDualSpec } from './generateDualSpec';

/**
 * Figma REST API base URL
 */
const FIGMA_API_BASE = 'https://api.figma.com/v1';

/**
 * Interface for Figma API response
 */
interface FigmaFile {
  name: string;
  document: FigmaNode;
}

interface FigmaNode {
  id: string;
  name: string;
  type: string;
  children?: FigmaNode[];
}

/**
 * Command to import a Figma design and convert it to TypeSpec
 */
export async function importFigmaCommand(
  context: vscode.ExtensionContext,
  statusBarItem: vscode.StatusBarItem,
  prefilledToken?: string,
  prefilledFileId?: string
): Promise<void> {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
    return;
  }

  try {
    // Get Figma token (from secrets or prompt user)
    let token = prefilledToken;
    if (!token) {
      token = await context.secrets.get('figma-token') || '';
    }
    
    if (!token) {
      const inputToken = await vscode.window.showInputBox({
        prompt: 'Enter your Figma Personal Access Token',
        placeHolder: 'figd_...',
        password: true,
        ignoreFocusOut: true
      });
      
      if (!inputToken) {
        return; // User cancelled
      }
      
      token = inputToken;
      
      // Store for future use
      const saveToken = await vscode.window.showQuickPick(
        ['Yes', 'No'],
        { placeHolder: 'Save token for future use?' }
      );
      
      if (saveToken === 'Yes') {
        await context.secrets.store('figma-token', token);
      }
    }

    // Get Figma file ID
    let fileId = prefilledFileId;
    if (!fileId) {
      const inputFileId = await vscode.window.showInputBox({
        prompt: 'Enter Figma File ID',
        placeHolder: 'Find it in your Figma URL: figma.com/file/FILE_ID/...',
        ignoreFocusOut: true
      });
      
      if (!inputFileId) {
        return; // User cancelled
      }
      
      fileId = inputFileId.trim();
    }

    // Update status
    statusBarItem.text = '$(sync~spin) Fetching Figma design...';
    vscode.window.showInformationMessage(`Fetching Figma file: ${fileId}...`);

    // Fetch Figma file
    const figmaData = await fetchFigmaFile(token, fileId);

    // Update status
    statusBarItem.text = '$(sync~spin) Converting to TypeSpec...';
    vscode.window.showInformationMessage('Converting Figma design to TypeSpec models...');

    // Convert to TypeSpec
    const typeSpecCode = figmaToTypeSpec(figmaData);

    // Write to file
    const projectPath = workspaceFolder.uri.fsPath;
    const srcPath = path.join(projectPath, 'src');
    const generatedPath = path.join(srcPath, 'generated');
    const outputFile = path.join(generatedPath, 'figma-models.tsp');

    await ensureDirectory(generatedPath);
    await writeFile(outputFile, typeSpecCode);

    // Update status
    statusBarItem.text = '$(check) TypeSpec Ready';

    // Open the generated file
    const doc = await vscode.workspace.openTextDocument(outputFile);
    await vscode.window.showTextDocument(doc);

    // Ask if user wants to compile now
    const compile = await vscode.window.showInformationMessage(
      `✅ TypeSpec models generated from Figma design "${figmaData.name}"!`,
      'Compile Now',
      'Later'
    );

    if (compile === 'Compile Now') {
      await generateDualSpec(context, statusBarItem);
    }

  } catch (error) {
    statusBarItem.text = '$(error) Import Failed';
    
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 403) {
        vscode.window.showErrorMessage(
          'Figma API authentication failed. Please check your access token.'
        );
      } else if (error.response?.status === 404) {
        vscode.window.showErrorMessage(
          'Figma file not found. Please check the file ID and your access permissions.'
        );
      } else {
        vscode.window.showErrorMessage(
          `Figma API error: ${error.response?.statusText || errorMessage}`
        );
      }
    } else {
      vscode.window.showErrorMessage(`Failed to import Figma design: ${errorMessage}`);
    }
    
    // Show output channel with details
    const outputChannel = vscode.window.createOutputChannel('Figma Import');
    outputChannel.appendLine('=== Figma Import Error ===');
    outputChannel.appendLine(errorMessage);
    if (axios.isAxiosError(error) && error.response) {
      outputChannel.appendLine('\nAPI Response:');
      outputChannel.appendLine(JSON.stringify(error.response.data, null, 2));
    }
    outputChannel.show();
  }
}

/**
 * Fetch Figma file from API
 */
async function fetchFigmaFile(token: string, fileId: string): Promise<FigmaFile> {
  try {
    const response = await axios.get<FigmaFile>(
      `${FIGMA_API_BASE}/files/${fileId}`,
      {
        headers: {
          'X-Figma-Token': token
        },
        timeout: 30000 // 30 second timeout
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        `Figma API request failed: ${error.response?.status} ${error.response?.statusText}`
      );
    }
    throw error;
  }
}
