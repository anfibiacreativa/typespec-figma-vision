// ============================================================================
// EXAMPLE ONLY - REFERENCE DOCUMENTATION
// ============================================================================
// This file shows the EXPECTED OUTPUT FORMAT from the Figma importer.
// 
// ⚠️ THIS FILE WILL SHOW ERRORS - THIS IS INTENTIONAL ⚠️
// 
// This is NOT a working TypeSpec project - it's a code sample showing what
// the extension generates. When you use the extension in a real workspace,
// it will create proper TypeSpec files with correct configuration.
//
// DO NOT try to fix the errors in this file - it's documentation only.
// ============================================================================

import "@typespec/http";
import "@typespec/openapi3";

using TypeSpec.Http;

@service({
  title: "E-commerce API",
})
@server("https://api.example.com", "Production server")
namespace EcommerceAPI;

/**
 * Product model
 * Generated from Figma ProductCard component
 */
model Product {
  id: string;
  name: string;
  description: string;
  price: float64;
  imageUrl: url;
  inStock: boolean;
  createdAt: utcDateTime;
}

/**
 * Cart item model
 * Generated from Figma CartItem component
 */
model CartItem {
  id: string;
  productId: string;
  quantity: int32;
  addedAt: utcDateTime;
}

/**
 * User model
 * Generated from Figma UserProfile component
 */
model User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: url;
  createdAt: utcDateTime;
}

// REST Operations

@route("/products")
namespace ProductOperations {
  @get op list(): Product[];
  @get op get(@path id: string): Product;
  @post op create(@body item: Product): Product;
  @put op update(@path id: string, @body item: Product): Product;
  @delete op delete(@path id: string): void;
}

@route("/cart")
namespace CartOperations {
  @get op list(): CartItem[];
  @post op addItem(@body item: CartItem): CartItem;
  @delete op removeItem(@path id: string): void;
}

@route("/users")
namespace UserOperations {
  @get op list(): User[];
  @get op get(@path id: string): User;
  @post op create(@body user: User): User;
  @put op update(@path id: string, @body user: User): User;
}
