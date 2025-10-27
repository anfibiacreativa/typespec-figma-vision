import axios from 'axios';

/**
 * Fetch rendered image from Figma file
 * Uses Figma's rendering API to get a visual representation of the design
 */
export async function renderFigmaDesign(
  fileId: string,
  token: string,
  nodeIds?: string[]
): Promise<{ images: Record<string, string>; error?: string }> {
  try {
    const baseUrl = 'https://api.figma.com/v1';
    
    // If no specific nodes provided, get the first page/frame
    let targetNodeIds = nodeIds;
    
    if (!targetNodeIds || targetNodeIds.length === 0) {
      // Fetch file structure to get top-level nodes
      const fileResponse = await axios.get(`${baseUrl}/files/${fileId}`, {
        headers: {
          'X-Figma-Token': token
        }
      });
      
      // Get first page's children (frames/components)
      const firstPage = fileResponse.data.document.children[0];
      interface FigmaNode {
        id: string;
        type: string;
        [key: string]: unknown;
      }
      targetNodeIds = (firstPage.children as FigmaNode[])
        .filter((child: FigmaNode) => child.type === 'FRAME' || child.type === 'COMPONENT')
        .slice(0, 5) // Limit to first 5 frames
        .map((child: FigmaNode) => child.id);
    }
    
    if (!targetNodeIds || targetNodeIds.length === 0) {
      return { 
        images: {},
        error: 'No frames or components found in the design'
      };
    }
    
    // Request rendered images
    const imagesResponse = await axios.get(`${baseUrl}/images/${fileId}`, {
      headers: {
        'X-Figma-Token': token
      },
      params: {
        ids: targetNodeIds.join(','),
        format: 'png',
        scale: 2 // 2x for better quality
      }
    });
    
    return {
      images: imagesResponse.data.images || {}
    };
    
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: Error | any) {
    return {
      images: {},
      error: `Failed to render Figma design: ${error.response?.data?.err || error.message}`
    };
  }
}

/**
 * Download image from URL to base64
 */
export async function downloadImageAsBase64(imageUrl: string): Promise<string> {
  const response = await axios.get(imageUrl, {
    responseType: 'arraybuffer'
  });
  
  const base64 = Buffer.from(response.data, 'binary').toString('base64');
  return `data:image/png;base64,${base64}`;
}
