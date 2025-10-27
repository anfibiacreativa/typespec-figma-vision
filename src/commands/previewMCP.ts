import * as vscode from 'vscode';
import * as path from 'path';
import { readFile } from '../utils/fileUtils';

/**
 * Preview MCP spec in JSON viewer
 */
export async function previewMCP(): Promise<void> {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder found.');
    return;
  }

  const config = vscode.workspace.getConfiguration('typespec');
  const outputPath = config.get<string>('outputPath', 'generated');
  const projectPath = workspaceFolder.uri.fsPath;
  const mcpFile = path.join(projectPath, outputPath, 'mcp.json');

  try {
    // Read MCP spec
    const mcpContent = await readFile(mcpFile);
    
    // Validate JSON
    let mcpJson: unknown;
    try {
      mcpJson = JSON.parse(mcpContent);
    } catch (parseError) {
      throw new Error('Invalid JSON in MCP file');
    }

    // Create webview panel
    const panel = vscode.window.createWebviewPanel(
      'mcpPreview',
      'MCP Spec Preview',
      vscode.ViewColumn.Two,
      {
        enableScripts: true,
        retainContextWhenHidden: true
      }
    );

    // Set HTML content
    panel.webview.html = getMCPHTML(mcpJson);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(
      `Failed to preview MCP spec: ${errorMessage}. Have you generated the spec yet?`
    );
  }
}

/**
 * Generate HTML for MCP preview with JSON viewer
 */
function getMCPHTML(mcpJson: unknown): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MCP Spec Preview</title>
    <style>
        body {
            font-family: var(--vscode-editor-font-family);
            padding: 20px;
            color: var(--vscode-editor-foreground);
            background-color: var(--vscode-editor-background);
            margin: 0;
        }
        .header {
            border-bottom: 1px solid var(--vscode-panel-border);
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        h1 {
            margin: 0 0 10px 0;
            font-size: 24px;
        }
        .description {
            color: var(--vscode-descriptionForeground);
            font-size: 14px;
        }
        .toolbar {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
        }
        button {
            padding: 6px 12px;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 2px;
            cursor: pointer;
            font-size: 13px;
        }
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .json-container {
            background-color: var(--vscode-editor-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 4px;
            overflow: auto;
        }
        pre {
            margin: 0;
            padding: 15px;
            overflow-x: auto;
        }
        code {
            font-family: var(--vscode-editor-font-family);
            font-size: var(--vscode-editor-font-size);
            line-height: 1.6;
        }
        
        /* JSON syntax highlighting */
        .json-key {
            color: var(--vscode-symbolIcon-keyForeground, #9CDCFE);
        }
        .json-string {
            color: var(--vscode-symbolIcon-stringForeground, #CE9178);
        }
        .json-number {
            color: var(--vscode-symbolIcon-numberForeground, #B5CEA8);
        }
        .json-boolean {
            color: var(--vscode-symbolIcon-booleanForeground, #569CD6);
        }
        .json-null {
            color: var(--vscode-symbolIcon-nullForeground, #569CD6);
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            margin-bottom: 20px;
        }
        .stat-card {
            background-color: var(--vscode-editorWidget-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 4px;
            padding: 15px;
        }
        .stat-label {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-bottom: 5px;
        }
        .stat-value {
            font-size: 24px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔌 MCP Specification</h1>
        <p class="description">Model Context Protocol specification generated from TypeSpec</p>
    </div>

    <div class="stats">
        <div class="stat-card">
            <div class="stat-label">Protocol Version</div>
            <div class="stat-value" id="version">-</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Tools</div>
            <div class="stat-value" id="toolsCount">0</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Resources</div>
            <div class="stat-value" id="resourcesCount">0</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Prompts</div>
            <div class="stat-value" id="promptsCount">0</div>
        </div>
    </div>

    <div class="toolbar">
        <button onclick="copyToClipboard()">📋 Copy JSON</button>
        <button onclick="downloadJSON()">⬇️ Download</button>
        <button onclick="toggleExpand()">🔄 Expand/Collapse</button>
    </div>

    <div class="json-container">
        <pre><code id="jsonContent"></code></pre>
    </div>

    <script>
        /* eslint-disable */
        const mcpData = ${JSON.stringify(mcpJson)};
        
        // Update stats
        document.getElementById('version').textContent = mcpData.version || 'N/A';
        document.getElementById('toolsCount').textContent = mcpData.tools?.length || 0;
        document.getElementById('resourcesCount').textContent = mcpData.resources?.length || 0;
        document.getElementById('promptsCount').textContent = mcpData.prompts?.length || 0;

        // Syntax highlighting
        function syntaxHighlight(json) {
            json = JSON.stringify(json, null, 2);
            json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\\s*:)?|\\b(true|false|null)\\b|-?\\d+(?:\\.\\d*)?(?:[eE][+\\-]?\\d+)?)/g, function (match) {
                let cls = 'json-number';
                if (/^"/.test(match)) {
                    if (/:$/.test(match)) {
                        cls = 'json-key';
                    } else {
                        cls = 'json-string';
                    }
                } else if (/true|false/.test(match)) {
                    cls = 'json-boolean';
                } else if (/null/.test(match)) {
                    cls = 'json-null';
                }
                return '<span class="' + cls + '">' + match + '</span>';
            });
        }

        document.getElementById('jsonContent').innerHTML = syntaxHighlight(mcpData);

        function copyToClipboard() {
            const text = JSON.stringify(mcpData, null, 2);
            navigator.clipboard.writeText(text).then(() => {
                alert('✅ MCP JSON copied to clipboard!');
            });
        }

        function downloadJSON() {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(mcpData, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", "mcp-spec.json");
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        }

        let isExpanded = true;
        function toggleExpand() {
            isExpanded = !isExpanded;
            const spacing = isExpanded ? 2 : 0;
            document.getElementById('jsonContent').innerHTML = syntaxHighlight(
                JSON.parse(JSON.stringify(mcpData))
            );
        }
        /* eslint-enable */
    </script>
</body>
</html>`;
}
