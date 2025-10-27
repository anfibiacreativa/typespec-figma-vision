import OpenAI from 'openai';

export interface DesignAnalysis {
  pageType: 'catalog' | 'cart' | 'profile' | 'dashboard' | 'form' | 'detail' | 'other';
  description: string;
  entities: Entity[];
  operations: Operation[];
  suggestedServiceName: string;
}

export interface Entity {
  name: string;
  description: string;
  properties: Property[];
}

export interface Property {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'url' | 'email' | 'array';
  description?: string;
  required: boolean;
}

export interface Operation {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  entity: string;
  parameters?: Parameter[];
}

export interface Parameter {
  name: string;
  in: 'query' | 'path' | 'body';
  type: string;
  description?: string;
}

export interface AIModelConfig {
  apiKey?: string;
  model: string;
  baseURL?: string; // For local models like Ollama
}

/**
 * Analyze Figma design using AI vision (supports OpenAI or local models like Ollama)
 */
export async function analyzeDesignWithAI(
  imageBase64: string,
  config: AIModelConfig
): Promise<DesignAnalysis> {
  // Default to Ollama if baseURL is provided but no API key
  const apiKey = config.apiKey || 'ollama'; // Ollama doesn't require a real key
  
  const openai = new OpenAI({ 
    apiKey,
    baseURL: config.baseURL || undefined // e.g., 'http://localhost:11434/v1' for Ollama
  });
  
  const prompt = `You are an expert API designer analyzing a UI design to generate a TypeSpec API specification.

Analyze this UI design and provide a detailed analysis in JSON format:

1. Identify the **page type**: catalog, cart, profile, dashboard, form, detail, or other
2. List the **data entities** visible (e.g., Product, User, Order, etc.)
3. For each entity, identify **properties** with types (string, number, boolean, date, url, email, array)
4. Infer **API operations** needed based on the UI:
   - Catalog/List pages → GET list with filtering, pagination, search
   - Detail pages → GET by ID
   - Forms → POST create, PUT update
   - Cart pages → GET cart, POST add item, DELETE remove item, PUT update quantity
   - Dashboards → GET analytics/metrics
5. Suggest a **service name** based on the domain

Return ONLY valid JSON matching this schema:
{
  "pageType": "catalog" | "cart" | "profile" | "dashboard" | "form" | "detail" | "other",
  "description": "Brief description of what this UI represents",
  "suggestedServiceName": "ServiceName",
  "entities": [
    {
      "name": "EntityName",
      "description": "What this entity represents",
      "properties": [
        {
          "name": "propertyName",
          "type": "string" | "number" | "boolean" | "date" | "url" | "email" | "array",
          "description": "Optional description",
          "required": true | false
        }
      ]
    }
  ],
  "operations": [
    {
      "method": "GET" | "POST" | "PUT" | "DELETE",
      "path": "/path",
      "description": "What this operation does",
      "entity": "EntityName",
      "parameters": [
        {
          "name": "paramName",
          "in": "query" | "path" | "body",
          "type": "string",
          "description": "Optional"
        }
      ]
    }
  ]
}`;

  const response = await openai.chat.completions.create({
    model: config.model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: imageBase64,
              detail: 'high'
            }
          }
        ]
      }
    ],
    response_format: { type: 'json_object' },
    max_tokens: 4096
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error('No response from AI');
  }

  return JSON.parse(content) as DesignAnalysis;
}
