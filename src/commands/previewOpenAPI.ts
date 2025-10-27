import * as vscode from 'vscode';
import * as path from 'path';
import { readFile } from '../utils/fileUtils';

/**
 * Preview OpenAPI spec in Swagger UI
 */
export async function previewOpenAPI(_context: vscode.ExtensionContext): Promise<void> {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  
  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder found.');
    return;
  }

  const config = vscode.workspace.getConfiguration('typespec');
  const outputPath = config.get<string>('outputPath', 'generated');
  const projectPath = workspaceFolder.uri.fsPath;
  const openApiFile = path.join(projectPath, outputPath, 'openapi.yaml');

  try {
    // Read OpenAPI spec
    const openApiContent = await readFile(openApiFile);

    // Create webview panel
    const panel = vscode.window.createWebviewPanel(
      'openapiPreview',
      'OpenAPI Spec Preview',
      vscode.ViewColumn.Two,
      {
        enableScripts: true,
        retainContextWhenHidden: true
      }
    );

    // Set HTML content
    panel.webview.html = getOpenAPIHTML(openApiContent);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(
      `Failed to preview OpenAPI spec: ${errorMessage}. Have you generated the spec yet?`
    );
  }
}

/**
 * Generate HTML for OpenAPI preview with Swagger UI
 */
function getOpenAPIHTML(yamlContent: string): string {
  // Escape the YAML content for embedding in JavaScript
  const escapedYaml = yamlContent
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$/g, '\\$');

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OpenAPI Spec Preview</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.10.0/swagger-ui.css">
    <style>
        body {
            margin: 0;
            padding: 0;
        }
        #swagger-ui {
            max-width: 100%;
        }
        .topbar {
            display: none;
        }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    
    <script src="https://unpkg.com/swagger-ui-dist@5.10.0/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.10.0/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const spec = \`${escapedYaml}\`;
            
            window.ui = SwaggerUIBundle({
                spec: jsyaml.load(spec),
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout"
            });
        };
    </script>
    <script src="https://unpkg.com/js-yaml@4.1.0/dist/js-yaml.min.js"></script>
</body>
</html>`;
}
