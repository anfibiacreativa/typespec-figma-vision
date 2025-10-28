# Content Storage Setup Guide for AEM Website

This guide explains how to set up cloud storage (Microsoft OneDrive/SharePoint or Google Drive/Sheets) as a content source for your AEM/Franklin website.

## Overview

When you check "Create AEM Website" during Figma import, the extension generates a modern website powered by Adobe Experience Manager (Franklin) that pulls product data from cloud storage.

## Storage Options

### 🏠 Personal/Demo Options (Recommended for Testing)

#### Option 1: OneDrive (Microsoft)
- **Best for**: Personal projects, demos, prototypes
- **Account**: Any Microsoft account (Hotmail, Outlook.com, etc.)
- **Cost**: Free (5GB) or Microsoft 365 Personal ($6.99/month for 1TB)
- **Setup**: Simpler, no organization required

#### Option 2: Google Drive + Google Sheets
- **Best for**: Personal projects, demos, prototypes
- **Account**: Any Google account (Gmail, etc.)
- **Cost**: Free (15GB) or Google One ($1.99/month for 100GB)
- **Setup**: Very simple, works with Google Sheets

### 🏢 Business/Production Options

#### SharePoint Online (Microsoft)
- **Best for**: Team projects, production sites, enterprises
- **Account**: Microsoft 365 Business account
- **Cost**: Varies by plan (starts ~$5/user/month)
- **Setup**: Requires organization/tenant setup

#### Google Workspace
- **Best for**: Team projects, production sites
- **Account**: Google Workspace account
- **Cost**: Starts at $6/user/month
- **Setup**: Requires organization setup

---

## Prerequisites

### For OneDrive (Personal):
- Microsoft account (Hotmail, Outlook.com, Live.com, etc.)
- OneDrive access (free with any Microsoft account)
- Product images and data ready to upload

### For SharePoint (Business):
- Microsoft 365 Business account
- SharePoint Online access
- SharePoint site with editing permissions
- Product images and data ready to upload

## Step 1: Create Your Data Storage

### Option A: Using OneDrive (Personal - Recommended for Demo)

#### 1.1. Access OneDrive
1. Go to [OneDrive.com](https://onedrive.live.com)
2. Sign in with your Microsoft account (Hotmail, Outlook.com, etc.)
3. You'll see your OneDrive files

#### 1.2. Create Project Folder
1. Click **"New"** → **"Folder"**
2. Name it something like "ProductCatalog" or "AEMDemo"
3. Open the folder

#### 1.3. Create Excel File
1. Inside your folder, click **"New"** → **"Excel workbook"**
2. Name it `products.xlsx`
3. **Add these columns** (headers in first row):

4. **Add sample data**:
   ```
   | name            | description                    | price | imageUrl              | inStock | category     |
   |-----------------|--------------------------------|-------|-----------------------|---------|--------------|
   | Wireless Mouse  | Ergonomic wireless mouse       | 29.99 | /media/mouse.jpg      | Yes     | Electronics  |
   | USB-C Cable     | 6ft braided USB-C cable        | 14.99 | /media/cable.jpg      | Yes     | Electronics  |
   | Laptop Stand    | Aluminum adjustable stand      | 49.99 | /media/stand.jpg      | No      | Accessories  |
   ```

5. **Save** (auto-saves in OneDrive)

#### 1.4. Create Media Folder
1. Go back to your main project folder (ProductCatalog)
2. Click **"New"** → **"Folder"**
3. Name it `media`
4. Upload your product images here

#### 1.5. Get Your OneDrive Share URL
1. Right-click your project folder (ProductCatalog)
2. Click **"Share"**
3. Click **"Copy link"** or set permissions to "Anyone with the link can view"
4. **Important**: Make sure it's publicly accessible or shared appropriately
5. Copy the URL - you'll need this for `fstab.yaml`

---

### Option B: Using SharePoint (Business/Production)

#### 1.1. Access SharePoint Site
1. Go to your organization's SharePoint site
2. Navigate to **"Documents"** or create a new document library
3. Create a folder for your project

#### 1.2. Create Excel File in SharePoint
1. In your SharePoint folder, click **"New"** → **"Excel workbook"**
2. Name it `products.xlsx`
3. **Add these columns** (same as OneDrive setup above):

   | Column Name | Type | Description | Example |
   |------------|------|-------------|---------|
   | `name` | Text | Product name | "Wireless Mouse" |
   | `description` | Text | Product description | "Ergonomic wireless mouse" |
   | `price` | Number | Product price | 29.99 |
   | `imageUrl` | Text | Relative path to image | "/media/mouse.jpg" |
   | `inStock` | Yes/No | Stock availability | Yes |
   | `category` | Text | Product category | "Electronics" |

4. Add your product data
5. Save the file

#### 1.3. Create Media Folder
1. In your SharePoint document library, create a folder named `media`
2. Upload all product images to this folder

#### 1.4. Alternative: Using SharePoint List
Instead of Excel, you can use a SharePoint List:

1. Go to your SharePoint site
2. Click **"New"** → **"List"**
3. Name it "Products"
4. Add columns matching the table above
5. Add custom column types:
   - Price: Number (with 2 decimals)
   - In Stock: Yes/No
   - Image URL: Single line of text

---

## Step 2: Upload Product Images

### For OneDrive:
1. Navigate to your `media` folder in OneDrive
2. Click **"Upload"** → **"Files"**
3. Select your product images
4. Use web-friendly filenames: `product-name.jpg` (lowercase, no spaces)

### For SharePoint:
1. Navigate to your `media` folder in SharePoint
2. Drag and drop images or use **"Upload"**
3. Use web-friendly filenames: `product-name.jpg`

4. Add your product data
5. Save the file

#### 1.4. Alternative: Using SharePoint List
Instead of Excel, you can use a SharePoint List:

1. Go to your SharePoint site
2. Click **"New"** → **"List"**
3. Name it "Products"
4. Add columns matching the table above
5. Add custom column types:
   - Price: Number (with 2 decimals)
   - In Stock: Yes/No
   - Image URL: Single line of text

---

### Option C: Using Google Drive + Google Sheets (Free & Easy!)

Google Drive is a great free alternative to Microsoft cloud storage.

#### C.1. Access Google Drive
1. Go to [drive.google.com](https://drive.google.com)
2. Sign in with your Google account

#### C.2. Create Project Folder
1. Click **"New"** → **"Folder"**
2. Name it `ProductCatalog`

#### C.3. Create Google Sheet  
1. Inside ProductCatalog, click **"New"** → **"Google Sheets"** → **"Blank spreadsheet"**
2. Name it `products`
3. **Add columns in row 1**: name | description | price | imageUrl | inStock | category
4. **Add data starting row 2**

#### C.4. Create Media Folder
1. In ProductCatalog, create folder named `media`
2. Upload product images

#### C.5. Share Folder
1. Right-click ProductCatalog → **"Share"**
2. **"Change to anyone with the link"** → **"Viewer"**  
3. **"Copy link"**

**URL format**:
```
https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i0j
```

---

## Step 2: Upload Product Images

### For OneDrive:
1. Navigate to your `media` folder in OneDrive
2. Click **"Upload"** → **"Files"**
3. Select your product images
4. Use web-friendly filenames: `product-name.jpg` (lowercase, no spaces)

### For SharePoint:
1. Navigate to your `media` folder in SharePoint
2. Drag and drop images or use **"Upload"**
3. Use web-friendly filenames: `product-name.jpg`

### For Google Drive:
1. Navigate to your `media` folder in Google Drive
2. Click **"New"** → **"File upload"**
3. Select your product images
4. Use web-friendly filenames: `product-name.jpg`

### Recommended Image Specs (All):
- **Format**: JPEG or PNG
- **Size**: 800x800px minimum
- **File size**: < 500KB (will be auto-optimized by AEM)
- **Reference in Excel/Sheet**: Use relative paths like `/media/product-name.jpg`

---

## Step 3: Configure fstab.yaml

After the extension generates your website, update the `fstab.yaml` file with your storage URL.

### For OneDrive (Personal):

Your OneDrive URL format depends on your account type:

**Option 1: Direct Share Link** (easiest for demos):
```yaml
mountpoints:
  /: https://1drv.ms/f/s!YOUR_SHARE_ID
```

**Option 2: OneDrive for Business** (if you have M365 Personal/Family):
```yaml
mountpoints:
  /: https://[youraccount]-my.sharepoint.com/personal/[encoded-email]/Documents/ProductCatalog
```

**How to get the URL**:
1. Go to OneDrive.com
2. Navigate to your ProductCatalog folder
3. Click "Share" → "Copy link"
4. Use that URL in fstab.yaml

### For SharePoint (Business):

```yaml
mountpoints:
  /: https://yourcompany.sharepoint.com/sites/your-site/Shared%20Documents/your-folder
```

**Example**:
```yaml
mountpoints:
  /: https://contoso.sharepoint.com/sites/ProductCatalog/Shared%20Documents/ProductData
```

**How to get the URL**:
1. Navigate to your SharePoint site
2. Copy the URL from your browser
3. Navigate to the folder containing `products.xlsx`
4. Extract the path from the URL

### For Google Drive:

```yaml
mountpoints:
  /: https://drive.google.com/drive/folders/YOUR_FOLDER_ID
```

**Example**:
```yaml
mountpoints:
  /: https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i0j
```

**How to get the URL**:
1. Go to Google Drive
2. Navigate to your ProductCatalog folder
3. Click "Share" → "Copy link"
4. Use the full Google Drive URL in fstab.yaml

**Important for Google Drive**:
- The folder must be shared ("Anyone with the link" can view)
- Use the full `drive.google.com/drive/folders/ID` URL
- Make sure your Google Sheet is named `products` (or update the reference)

---

## Step 4: Permissions

### OneDrive Permissions:

**For Demos** (Public Access):
1. Right-click your folder → **"Share"**
2. Set to **"Anyone with the link can view"**
3. Copy the link
4. Use this link in `fstab.yaml`

**For Private Projects**:
1. Share with specific Microsoft accounts
2. Grant "Can view" permissions
3. Users will need to authenticate

### SharePoint Permissions:

### SharePoint Permissions:

1. **Site Permissions**:
   - Anyone in your organization can view
   - Or: Specific users/groups have read access

2. **Excel/List Permissions**:
   - Same as site, or more restrictive
   - AEM will access using organizational credentials

3. **Media Folder Permissions**:
   - Publicly readable (or same as site)

---

## Step 5: Test Your Setup

### For OneDrive:

```bash
cd website
npm install -g @adobe/aem-cli
aem up
```

Open http://localhost:3000

### For SharePoint:

Same as above. The AEM CLI works with both OneDrive and SharePoint.

### Verify:
- [ ] Products display correctly
- [ ] Images load from OneDrive/SharePoint
- [ ] Prices format properly
- [ ] Stock status shows
- [ ] No console errors

---

## Troubleshooting

### Products Don't Load (OneDrive)

**Issue**: Product catalog shows "Failed to load products"

**Solutions**:
1. Check sharing settings - folder must be accessible
2. Verify Excel file has correct column names (case-sensitive)
3. Check browser console for specific errors
4. Try using the direct share link format in fstab.yaml
5. Ensure your OneDrive folder is actually shared

### Products Don't Load (SharePoint)

**Issue**: Product catalog shows "Failed to load products"

**Solutions**:
1. Check `fstab.yaml` has correct SharePoint URL
2. Verify Excel/List is in the specified folder
3. Check column names match exactly (case-sensitive)
4. Ensure you have read permissions to SharePoint site
5. Check if corporate firewall is blocking access

### Images Don't Display

**Issue**: Product cards show broken images

**Solutions**:
1. Verify images are in `/media` folder
2. Check `imageUrl` paths start with `/media/`
3. Ensure image files exist and are accessible
4. For OneDrive: Images must be in the shared folder
5. For SharePoint: Check media folder permissions
6. Try absolute URLs temporarily to test

### Authentication Issues (OneDrive)

**Issue**: Prompted to sign in repeatedly

**Solutions**:
1. Use "Anyone with the link" sharing for demos
2. Ensure you're signed into the correct Microsoft account
3. Try incognito/private browsing to test public access
4. Check if link has expired

### Authentication Issues (SharePoint)

### Authentication Issues (SharePoint)

**Issue**: "Access Denied" errors

**Solutions**:
1. Verify you're logged into the correct organizational account
2. Check SharePoint site permissions
3. Contact your IT admin if permissions are restricted

### Data Doesn't Update

**Issue**: Changes in OneDrive/SharePoint don't reflect on website

**Solutions**:
1. **OneDrive**: Wait a few minutes for sync
2. **SharePoint**: Clear browser cache
3. During development, stop and restart `aem up`
4. Check AEM's content cache settings

---

## Quick Comparison: OneDrive vs SharePoint vs Google Drive

| Feature | OneDrive (Personal) | SharePoint (Business) | Google Drive |
|---------|-------------------|---------------------|--------------|
| **Best for** | Demos, personal projects | Production, teams | Demos, personal projects |
| **Account** | Any Microsoft account | M365 Business | Any Google account |
| **Cost** | Free (5GB) or $6.99/mo | ~$5+/user/month | Free (15GB) or $1.99/mo |
| **Setup** | ⭐ Easy | More complex | ⭐ Easiest |
| **Sharing** | Public links easy | Org-level permissions | Public links easiest |
| **Collaboration** | Limited | Full team features | Good (real-time sheets) |
| **Security** | Personal | Enterprise-grade | Personal |
| **AEM Support** | ✅ Yes | ✅ Yes | ✅ Yes |
| **Data Format** | Excel | Excel/Lists | Google Sheets |

**💡 Recommendation**: 
- **Quickest start**: Google Drive (free 15GB, easy setup)
- **Microsoft ecosystem**: OneDrive (if you have M365)
- **Enterprise/Production**: SharePoint (team collaboration)

---

## Production Deployment (All Options)

Once your local setup works:

1. **Update fstab.yaml** with production URL
2. **Set proper permissions**:
   - OneDrive/Google Drive: Share appropriately
   - SharePoint: Configure org permissions
3. **Deploy to AEM**:
   - Follow [AEM deployment guide](https://www.aem.live/docs/setup-byo-cdn-push-invalidation)
   - Configure your domain
   - Enable CDN/caching
4. **Monitor**:
   - Check AEM logs for errors
   - Test all product pages
   - Verify images load from CDN

---

## Example Folder Structures

### OneDrive Structure:
```
OneDrive/
└── ProductCatalog/          (Your project folder)
    ├── products.xlsx        (Product data)
    └── media/               (Product images)
        ├── mouse.jpg
        ├── cable.jpg
        └── stand.jpg
```

### SharePoint Structure:
```
SharePoint Site/
└── Shared Documents/
    └── ProductData/         (Your project folder)
        ├── products.xlsx    (Product data)
        └── media/           (Product images)
            ├── mouse.jpg
            ├── cable.jpg
            └── stand.jpg
```

---

## Resources

### OneDrive Resources:
- [OneDrive Help](https://support.microsoft.com/en-us/onedrive)
- [Share files in OneDrive](https://support.microsoft.com/en-us/office/share-onedrive-files-and-folders-9fcc2f7d-de0c-4cec-93b0-a82024800c07)
- [Microsoft 365 Personal](https://www.microsoft.com/en-us/microsoft-365/p/microsoft-365-personal/cfq7ttc0k5bf)

### SharePoint Resources:
- [SharePoint Lists Documentation](https://support.microsoft.com/en-us/office/introduction-to-lists-0a1c3ace-def0-44af-b225-cfa8d92c52d7)
- [SharePoint Integration with AEM](https://www.aem.live/docs/setup-customer-sharepoint)
- [Excel in SharePoint](https://support.microsoft.com/en-us/office/create-an-excel-file-in-a-sharepoint-library-f08a8cd5-e91f-4fb4-a9ac-e80d5ee394f6)

### AEM Resources:
- [AEM/Franklin Documentation](https://www.aem.live/docs/)
- [Franklin Tutorial](https://www.aem.live/developer/tutorial)
- [Local Development](https://www.aem.live/developer/local-development)

---

## Need Help?

- **OneDrive Issues**: Check [OneDrive support](https://support.microsoft.com/en-us/onedrive)
- **SharePoint Issues**: Contact your IT admin or [SharePoint support](https://support.microsoft.com/en-us/sharepoint)
- **AEM Issues**: Check the generated `website/README.md` for project-specific instructions
- **Extension Issues**: Review AEM logs for detailed error messages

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
