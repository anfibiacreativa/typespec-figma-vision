import * as vscode from 'vscode';
import * as path from 'path';
import { runTypeSpec } from '../utils/runTypeSpec';
import { ensureDirectory } from '../utils/fileUtils';

/**
 * Command to generate both OpenAPI and MCP specs from TypeSpec
 * Uses the dual emitter configuration
 */
export async function generateDualSpec(
  context: vscode.ExtensionContext,
  statusBarItem: vscode.StatusBarItem,
  silent: boolean = false
): Promise<void> {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
    return;
  }

  const projectPath = workspaceFolder.uri.fsPath;
  const config = vscode.workspace.getConfiguration('typespec');
  const outputPath = config.get<string>('outputPath', 'generated');
  const fullOutputPath = path.join(projectPath, outputPath);

  try {
    // Update status
    statusBarItem.text = '$(sync~spin) Compiling TypeSpec...';
    
    if (!silent) {
      vscode.window.showInformationMessage('Generating dual specs (OpenAPI + MCP)...');
    }

    // Ensure output directory exists
    await ensureDirectory(fullOutputPath);

    // Run TypeSpec compiler with dual emitters
    await runTypeSpec(projectPath, fullOutputPath);

    // Update status
    statusBarItem.text = '$(check) TypeSpec Ready';
    
    if (!silent) {
      const openFolder = await vscode.window.showInformationMessage(
        '✅ Dual specs generated successfully!',
        'Open Output Folder',
        'Preview OpenAPI',
        'Preview MCP'
      );

      if (openFolder === 'Open Output Folder') {
        const outputUri = vscode.Uri.file(fullOutputPath);
        await vscode.commands.executeCommand('revealFileInOS', outputUri);
      } else if (openFolder === 'Preview OpenAPI') {
        await vscode.commands.executeCommand('typespec.previewOpenAPI');
      } else if (openFolder === 'Preview MCP') {
        await vscode.commands.executeCommand('typespec.previewMCP');
      }
    }

  } catch (error) {
    statusBarItem.text = '$(error) TypeSpec Error';
    
    const errorMessage = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`TypeSpec compilation failed: ${errorMessage}`);
    
    // Show output channel with details
    const outputChannel = vscode.window.createOutputChannel('TypeSpec Compiler');
    outputChannel.appendLine('=== TypeSpec Compilation Error ===');
    outputChannel.appendLine(errorMessage);
    outputChannel.show();
    
    throw error;
  }
}
