# SharePoint Setup Guide for AEM Website

This guide explains how to set up SharePoint as a content source for your AEM/Franklin website.

## Overview

When you check "Create AEM Website" during Figma import, the extension generates a modern website powered by Adobe Experience Manager (Franklin) that pulls product data from Microsoft SharePoint.

## Prerequisites

- Microsoft SharePoint Online access
- SharePoint site with editing permissions
- Product images and data ready to upload

## Step 1: Create SharePoint Structure

### Option A: Using Excel (Recommended for MVP)

1. **Create an Excel file** in SharePoint named `products.xlsx`
2. **Add these columns** (headers in first row):

   | Column Name | Type | Description | Example |
   |------------|------|-------------|---------|
   | `name` | Text | Product name | "Wireless Mouse" |
   | `description` | Text | Product description | "Ergonomic wireless mouse with 6 buttons" |
   | `price` | Number | Product price | 29.99 |
   | `imageUrl` | Text | Relative path to image | "/media/mouse.jpg" |
   | `inStock` | Yes/No | Stock availability | Yes |
   | `category` | Text | Product category | "Electronics" |
   | `sku` | Text (optional) | Product SKU/ID | "WM-001" |

3. **Sample data**:
   ```
   | name            | description                    | price | imageUrl              | inStock | category     |
   |-----------------|--------------------------------|-------|-----------------------|---------|--------------|
   | Wireless Mouse  | Ergonomic wireless mouse       | 29.99 | /media/mouse.jpg      | Yes     | Electronics  |
   | USB-C Cable     | 6ft braided USB-C cable        | 14.99 | /media/cable.jpg      | Yes     | Electronics  |
   | Laptop Stand    | Aluminum adjustable stand      | 49.99 | /media/stand.jpg      | No      | Accessories  |
   ```

4. **Save the file** to your SharePoint site in the designated folder

### Option B: Using SharePoint List

1. Go to your SharePoint site
2. Click **"New"** → **"List"**
3. Name it "Products"
4. Add columns matching the table above
5. Add custom column types:
   - Price: Number (with 2 decimals)
   - In Stock: Yes/No
   - Image URL: Single line of text

## Step 2: Upload Product Images

1. **Create a media folder**:
   - In your SharePoint document library, create a folder named `media`

2. **Upload images**:
   - Upload all product images to this folder
   - Use web-friendly filenames: `product-name.jpg` (lowercase, no spaces)

3. **Recommended image specs**:
   - Format: JPEG or PNG
   - Size: 800x800px minimum
   - File size: < 500KB (will be auto-optimized by AEM)

4. **Reference in Excel/List**:
   - Use relative paths: `/media/product-name.jpg`
   - AEM will automatically optimize and serve these images

## Step 3: Configure fstab.yaml

After the extension generates your website, update the `fstab.yaml` file:

1. **Get your SharePoint URL**:
   - Navigate to your SharePoint site
   - Copy the URL (e.g., `https://yourcompany.sharepoint.com/sites/your-site`)

2. **Find your folder path**:
   - Navigate to the folder containing `products.xlsx`
   - Copy the path from the URL after `/Shared%20Documents/`

3. **Update fstab.yaml**:
   ```yaml
   mountpoints:
     /: https://yourcompany.sharepoint.com/sites/your-site/Shared%20Documents/your-folder
   ```

   **Example**:
   ```yaml
   mountpoints:
     /: https://contoso.sharepoint.com/sites/ProductCatalog/Shared%20Documents/ProductData
   ```

## Step 4: SharePoint Permissions

Ensure the following permissions are set:

1. **Site Permissions**:
   - Anyone in your organization can view
   - Or: Specific users/groups have read access

2. **Excel/List Permissions**:
   - Same as site, or more restrictive
   - AEM will access using your organization's credentials

3. **Media Folder Permissions**:
   - Publicly readable (or same as site)

## Step 5: Test Your Setup

1. **Preview locally**:
   ```bash
   cd website
   npm install -g @adobe/aem-cli
   aem up
   ```

2. **Open browser**: http://localhost:3000

3. **Verify**:
   - Products display correctly
   - Images load
   - Prices format properly
   - Stock status shows

## Troubleshooting

### Products Don't Load

**Issue**: Product catalog block shows "Failed to load products"

**Solutions**:
1. Check `fstab.yaml` has correct SharePoint URL
2. Verify Excel/List is in the specified folder
3. Check column names match exactly (case-sensitive)
4. Ensure you have read permissions to SharePoint

### Images Don't Display

**Issue**: Product cards show broken images

**Solutions**:
1. Verify images are in `/media` folder
2. Check `imageUrl` paths start with `/media/`
3. Ensure image files exist and are accessible
4. Try absolute URLs temporarily: `https://yoursite.sharepoint.com/.../media/image.jpg`

### "Cannot find module" Error

**Issue**: TypeScript client import fails

**Solutions**:
1. Ensure client generation completed: check `generated/client/` folder exists
2. Run `npm run build` in project root to compile TypeSpec and generate client
3. Update import path in `website/scripts/api-client.js` if needed

### Data Doesn't Update

**Issue**: Changes in SharePoint don't reflect on website

**Solutions**:
1. Clear browser cache
2. In AEM, the content is cached - wait a few minutes
3. During development, stop and restart `aem up`

## Advanced: Custom Fields

To add custom fields to your products:

1. **Add column to Excel/SharePoint**:
   - Add new column (e.g., `brand`, `weight`, `color`)

2. **Update product block**:
   - Edit `website/blocks/product-catalog/product-catalog.js`
   - Add the field to the card template:
   ```javascript
   card.innerHTML = `
     <div class="product-image"></div>
     <div class="product-info">
       <h3>${product.name}</h3>
       <p class="brand">${product.brand}</p>  <!-- New field -->
       <p class="product-description">${product.description || ''}</p>
       <p class="product-price">${formatPrice(product.price)}</p>
     </div>
   `;
   ```

3. **Add CSS styling**:
   - Edit `website/blocks/product-catalog/product-catalog.css`
   - Add styles for new field:
   ```css
   .brand {
     color: #999;
     font-size: 0.9rem;
     font-weight: 500;
     margin-bottom: 0.5rem;
   }
   ```

## Production Deployment

Once your local setup works:

1. **Connect to Production SharePoint**:
   - Update `fstab.yaml` with production SharePoint site
   - Ensure production permissions are correct

2. **Deploy to AEM**:
   - Follow [AEM deployment guide](https://www.aem.live/docs/setup-byo-cdn-push-invalidation)
   - Configure your domain
   - Enable CDN/caching

3. **Monitor**:
   - Check AEM logs for errors
   - Test all product pages
   - Verify images load from CDN

## Resources

- [SharePoint Lists Documentation](https://support.microsoft.com/en-us/office/introduction-to-lists-0a1c3ace-def0-44af-b225-cfa8d92c52d7)
- [AEM/Franklin Documentation](https://www.aem.live/docs/)
- [SharePoint Integration with AEM](https://www.aem.live/docs/setup-customer-sharepoint)
- [Excel in SharePoint](https://support.microsoft.com/en-us/office/create-an-excel-file-in-a-sharepoint-library-f08a8cd5-e91f-4fb4-a9ac-e80d5ee394f6)

## Example SharePoint Structure

```
SharePoint Site
├── Shared Documents/
│   └── ProductData/
│       ├── products.xlsx          # Product data
│       ├── media/                 # Product images
│       │   ├── wireless-mouse.jpg
│       │   ├── usb-c-cable.jpg
│       │   └── laptop-stand.jpg
│       └── fstab.yaml            # AEM configuration
```

## Need Help?

- Check the generated `website/README.md` for project-specific instructions
- Review AEM logs for detailed error messages
- Ensure TypeScript client is properly generated in `generated/client/`
