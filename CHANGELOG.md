# Changelog

All notable changes to the "typespec-figma-dual-emitter" extension will be documented in this file.

## [0.1.0] - 2025-10-25

### Added
- Initial release
- Import Figma designs via REST API
- Convert Figma components to TypeSpec models
- Generate dual specs: OpenAPI (YAML) + MCP (JSON)
- Preview OpenAPI in Swagger UI
- Preview MCP in formatted JSON viewer
- Interactive Figma import webview
- Auto-compile on `.tsp` file save
- Status bar integration
- Secure token storage

### Features
- **Figma Integration**
  - Personal Access Token management
  - File ID input
  - Component parsing
  - Property inference
  
- **TypeSpec Generation**
  - Model definitions
  - REST operations
  - Type inference from names
  - Proper sanitization

- **Dual Emission**
  - OpenAPI 3.0 YAML
  - MCP JSON specification
  - Configurable output paths

- **Preview Panels**
  - Swagger UI for OpenAPI
  - Syntax-highlighted JSON for MCP
  - Copy/download functionality

### Known Limitations
- Heuristic-based Figma parsing
- Requires manual TypeSpec emitter configuration
- Limited to REST API patterns

## [Unreleased]

### Planned
- LLM-assisted Figma parsing
- Client SDK generation
- React component generation
- GraphQL emitter support
- Batch Figma import
