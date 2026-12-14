import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { eq } from 'drizzle-orm';
import Razorpay from 'razorpay';
import { db } from './src/db/index.ts';
import { categories, orders as ordersTableRef, productImages, products, profiles } from './src/db/schema.ts';
import { ensureCatalogSeeded } from './src/db/seed.ts';
import {
  addProductReview,
  addWishlistItem,
  cancelOrderForProfile,
  computeVerifiedCartForCheckout,
  createOrderTransaction,
  getAdminStats,
  getCartWithItems,
  getOrderByIdForProfile,
  getProductDetails,
  getWishlistWithItems,
  listAllCustomersAdmin,
  listAllOrdersAdmin,
  listCatalog,
  listOrdersForProfile,
  removeCartItem,
  removeWishlistItem,
  syncCartItems,
  upsertCartItem,
} from './src/db/queries.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { ALL_ORDER_STATUSES, validateShippingInput } from './src/utils/commerce.ts';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

function getRazorpayClient(): { client: Razorpay; keyId: string; keySecret: string } | null {
  const keyId = process.env['RAZORPAY_KEY_ID']?.trim();
  const keySecret = process.env['RAZORPAY_KEY_SECRET']?.trim();
  if (!keyId || !keySecret) return null;
  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret,
  };
}

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'shophere-api' });
});

// Public Catalog
app.get('/api/catalog', async (_req, res) => {
  try {
    await ensureCatalogSeeded();
    const data = await listCatalog();
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load catalog.';
    res.status(500).json({ error: message });
  }
});

// Public Product Detail
app.get('/api/products/:idOrSlug', async (req, res) => {
  try {
    await ensureCatalogSeeded();
    const data = await getProductDetails(req.params.idOrSlug);
    if (!data) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load product.';
    res.status(500).json({ error: message });
  }
});

// Authenticated: Add Product Review
app.post('/api/products/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const { rating, title, comment } = req.body as {
      rating?: number;
      title?: string;
      comment?: string;
    };
    if (!rating || rating < 1 || rating > 5 || !title?.trim() || !comment?.trim()) {
      res.status(400).json({ error: 'Rating (1-5), title, and review comment are required.' });
      return;
    }
    const authorName =
      req.profile!.fullName ||
      (typeof req.user?.name === 'string' && req.user.name) ||
      req.profile!.email.split('@')[0];

    const review = await addProductReview({
      productId,
      profileId: req.profile!.id,
      authorName,
      rating,
      title,
      comment,
    });
    res.status(201).json({ review });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to submit review.';
    res.status(500).json({ error: message });
  }
});

// Authenticated Profile
app.get('/api/profile', requireAuth, (req: AuthRequest, res) => {
  res.json({ profile: req.profile });
});

app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { fullName, phone, address, city, state, postalCode } = req.body as Record<
      string,
      unknown
    >;
    const updated = await db
      .update(profiles)
      .set({
        fullName: typeof fullName === 'string' ? fullName.trim().slice(0, 120) : req.profile!.fullName,
        phone: typeof phone === 'string' ? phone.trim().slice(0, 24) : req.profile!.phone,
        address: typeof address === 'string' ? address.trim().slice(0, 300) : req.profile!.address,
        city: typeof city === 'string' ? city.trim().slice(0, 80) : req.profile!.city,
        state: typeof state === 'string' ? state.trim().slice(0, 80) : req.profile!.state,
        postalCode:
          typeof postalCode === 'string' ? postalCode.trim().slice(0, 16) : req.profile!.postalCode,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, req.profile!.id))
      .returning();

    res.json({ profile: updated[0] });
  } catch (error) {
    console.error('Profile update failed:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

// Authenticated Cart
app.get('/api/cart', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getCartWithItems(req.profile!.id);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load cart.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/cart/items', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { productId, quantity, mode } = req.body as {
      productId?: number;
      quantity?: number;
      mode?: 'set' | 'add';
    };
    if (!Number.isInteger(productId) || !Number.isInteger(quantity)) {
      res.status(400).json({ error: 'Valid productId and quantity are required.' });
      return;
    }
    const data = await upsertCartItem(
      req.profile!.id,
      productId!,
      quantity!,
      mode === 'add' ? 'add' : 'set',
    );
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update cart.';
    res.status(400).json({ error: message });
  }
});

app.patch('/api/cart/items/:productId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.productId);
    const { quantity } = req.body as { quantity?: number };
    if (!Number.isInteger(productId) || !Number.isInteger(quantity)) {
      res.status(400).json({ error: 'Valid productId and quantity are required.' });
      return;
    }
    if (quantity! <= 0) {
      const data = await removeCartItem(req.profile!.id, productId);
      res.json(data);
      return;
    }
    const data = await upsertCartItem(req.profile!.id, productId, quantity!, 'set');
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update cart.';
    res.status(400).json({ error: message });
  }
});

app.delete('/api/cart/items/:productId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const data = await removeCartItem(req.profile!.id, productId);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to remove cart item.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/cart/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { items } = req.body as { items?: Array<{ productId: number; quantity: number }> };
    const data = await syncCartItems(req.profile!.id, Array.isArray(items) ? items : []);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to sync cart.';
    res.status(500).json({ error: message });
  }
});

// Authenticated Wishlist
app.get('/api/wishlist', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getWishlistWithItems(req.profile!.id);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load wishlist.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/wishlist/items', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { productId } = req.body as { productId?: number };
    if (!Number.isInteger(productId) || productId! <= 0) {
      res.status(400).json({ error: 'Valid productId is required.' });
      return;
    }
    const data = await addWishlistItem(req.profile!.id, productId!);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update wishlist.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/wishlist/items/:productId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const data = await removeWishlistItem(req.profile!.id, productId);
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to update wishlist.';
    res.status(500).json({ error: message });
  }
});

// Payment Gateway Config (Test/Sandbox Mode Status — Secret NEVER exposed)
app.get('/api/payments/config', (_req, res) => {
  const rz = getRazorpayClient();
  res.json({
    razorpayConfigured: Boolean(rz),
    keyId: rz ? rz.keyId : null,
    mode: 'TEST_SANDBOX',
    supportedMethods: ['cod', 'razorpay_upi', 'razorpay_card', 'razorpay_netbanking'],
  });
});

// Create Razorpay Test-Mode Order (Server computes exact amount from PostgreSQL prices)
app.post('/api/payments/razorpay/order', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rz = getRazorpayClient();
    if (!rz) {
      res.status(503).json({
        error:
          'Razorpay Test Mode keys (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured on the server.',
      });
      return;
    }

    const { items } = req.body as { items?: Array<{ productId: number; quantity: number }> };
    const verified = await computeVerifiedCartForCheckout(items ?? []);
    const amountInPaise = verified.totals.finalTotal * 100;

    const rzpOrder = await rz.client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `shophere_${req.profile!.id}_${Date.now()}`,
    });

    res.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: rz.keyId,
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    const message =
      error instanceof Error ? error.message : 'Unable to initialize payment gateway.';
    res.status(400).json({ error: message });
  }
});

// Create Order (COD or Server-Verified Razorpay Signature)
app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      postalCode,
      paymentMethod,
      items,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body as {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingAddress: string;
      city: string;
      state: string;
      postalCode: string;
      paymentMethod: string;
      items: Array<{ productId: number; quantity: number }>;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    };

    const validationErrors = validateShippingInput({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      postalCode,
    });
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({ error: 'Please fix shipping form errors.', validationErrors });
      return;
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Order must contain at least one item.' });
      return;
    }

    let paymentStatus = 'cod_pending';
    const isOnlineMethod =
      paymentMethod === 'razorpay_upi' ||
      paymentMethod === 'razorpay_card' ||
      paymentMethod === 'razorpay_netbanking';

    if (isOnlineMethod) {
      const rz = getRazorpayClient();
      if (!rz) {
        res.status(503).json({
          error:
            'Online test payment requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on the server. Please use Cash on Delivery (COD) or configure test keys.',
        });
        return;
      }

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400).json({ error: 'Missing payment verification parameters.' });
        return;
      }

      const expectedSignature = crypto
        .createHmac('sha256', rz.keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      const sigBuf = Buffer.from(razorpaySignature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        res.status(400).json({ error: 'Payment signature verification failed.' });
        return;
      }
      paymentStatus = 'verified_test';
    } else if (paymentMethod !== 'cod') {
      res.status(400).json({ error: 'Unsupported payment method.' });
      return;
    }

    const order = await createOrderTransaction({
      profileId: req.profile!.id,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      postalCode,
      paymentMethod,
      paymentStatus,
      razorpayOrderId: razorpayOrderId ?? null,
      razorpayPaymentId: razorpayPaymentId ?? null,
      items,
    });

    res.status(201).json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to place order.';
    res.status(400).json({ error: message });
  }
});

// User Orders
app.get('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await listOrdersForProfile(req.profile!.id);
    res.json({ orders: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load orders.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/orders/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    const order = await getOrderByIdForProfile(
      orderId,
      req.profile!.id,
      req.profile!.role === 'admin',
    );
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order === 'FORBIDDEN') {
      res.status(403).json({ error: 'You do not have access to this order.' });
      return;
    }
    res.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load order.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/orders/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    const order = await cancelOrderForProfile(orderId, req.profile!.id);
    res.json({ order });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to cancel order.';
    if (message === 'FORBIDDEN') {
      res.status(403).json({ error: 'Forbidden.' });
      return;
    }
    res.status(400).json({ error: message });
  }
});

// ==========================================
// ADMIN API ROUTES (Server-Side Role Enforced)
// ==========================================
app.get('/api/admin/stats', requireAdmin, async (_req, res) => {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load stats.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
  try {
    const data = await listAllOrdersAdmin();
    res.json({ orders: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load orders.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body as { status?: string };
    if (!Number.isInteger(orderId) || !status || !ALL_ORDER_STATUSES.includes(status as never)) {
      res.status(400).json({ error: 'Valid order ID and status are required.' });
      return;
    }
    const updated = await db
      .update(ordersStatusTarget())
      .set({ status, updatedAt: new Date() })
      .where(eq(ordersStatusTarget().id, orderId))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated[0] });
  } catch (error) {
    console.error('Admin order status update failed:', error);
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

function ordersStatusTarget() {
  return ordersTableRef;
}

app.get('/api/admin/customers', requireAdmin, async (_req, res) => {
  try {
    const customers = await listAllCustomersAdmin();
    res.json({ customers });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load customers.';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/customers/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const targetId = Number(req.params.id);
    const { isActive, role } = req.body as { isActive?: boolean; role?: string };
    if (!Number.isInteger(targetId)) {
      res.status(400).json({ error: 'Invalid customer ID.' });
      return;
    }
    if (targetId === req.profile!.id && isActive === false) {
      res.status(400).json({ error: 'You cannot deactivate your own admin account.' });
      return;
    }
    const updates: Partial<typeof profiles.$inferInsert> = { updatedAt: new Date() };
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (role === 'customer' || role === 'admin') updates.role = role;

    const updated = await db
      .update(profiles)
      .set(updates)
      .where(eq(profiles.id, targetId))
      .returning();

    if (!updated[0]) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    res.json({ customer: updated[0] });
  } catch (error) {
    console.error('Admin customer update failed:', error);
    res.status(500).json({ error: 'Failed to update customer.' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const { name, description, iconName } = req.body as {
      name?: string;
      description?: string;
      iconName?: string;
    };
    if (!name || name.trim().length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const [created] = await db
      .insert(categories)
      .values({
        name: name.trim(),
        slug,
        description: description?.trim() || '',
        iconName: iconName?.trim() || 'Package',
      })
      .returning();
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category failed:', error);
    res.status(400).json({ error: 'Unable to create category (name may already exist).' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const {
      name,
      description,
      categoryId,
      brand,
      price,
      discountPercent,
      stock,
      imageUrl,
      specs,
      isTrending,
      isBestSeller,
      isNewArrival,
      isDeal,
    } = req.body as {
      name?: string;
      description?: string;
      categoryId?: number;
      brand?: string;
      price?: number;
      discountPercent?: number;
      stock?: number;
      imageUrl?: string;
      specs?: Record<string, string>;
      isTrending?: boolean;
      isBestSeller?: boolean;
      isNewArrival?: boolean;
      isDeal?: boolean;
    };

    if (!name?.trim() || !description?.trim() || !brand?.trim() || !categoryId || !price || price <= 0) {
      res.status(400).json({ error: 'Name, description, brand, category, and positive price are required.' });
      return;
    }

    const baseSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueSuffix = Date.now().toString(36).slice(-4);
    const sku = `SH-${uniqueSuffix.toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    const safeImage = imageUrl?.trim() || 'svg://package';

    const [created] = await db
      .insert(products)
      .values({
        sku,
        name: name.trim(),
        slug: `${baseSlug}-${uniqueSuffix}`,
        description: description.trim(),
        categoryId: Number(categoryId),
        brand: brand.trim(),
        price: Math.round(Number(price)),
        discountPercent: Math.max(0, Math.min(90, Math.round(Number(discountPercent ?? 0)))),
        stock: Math.max(0, Math.round(Number(stock ?? 0))),
        imageUrl: safeImage,
        specs: specs && typeof specs === 'object' ? specs : {},
        isTrending: Boolean(isTrending),
        isBestSeller: Boolean(isBestSeller),
        isNewArrival: Boolean(isNewArrival ?? true),
        isDeal: Boolean(isDeal),
      })
      .returning();

    await db.insert(productImages).values({
      productId: created.id,
      imageUrl: safeImage,
      altText: created.name,
      sortOrder: 0,
    });

    res.status(201).json({ product: created });
  } catch (error) {
    console.error('Admin create product failed:', error);
    res.status(400).json({ error: 'Unable to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const {
      name,
      description,
      categoryId,
      brand,
      price,
      discountPercent,
      stock,
      imageUrl,
      specs,
      isTrending,
      isBestSeller,
      isNewArrival,
      isDeal,
    } = req.body as Record<string, unknown>;

    const updates: Partial<typeof products.$inferInsert> = { updatedAt: new Date() };
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof description === 'string' && description.trim()) updates.description = description.trim();
    if (typeof brand === 'string' && brand.trim()) updates.brand = brand.trim();
    if (typeof categoryId === 'number' && categoryId > 0) updates.categoryId = categoryId;
    if (typeof price === 'number' && price > 0) updates.price = Math.round(price);
    if (typeof discountPercent === 'number') {
      updates.discountPercent = Math.max(0, Math.min(90, Math.round(discountPercent)));
    }
    if (typeof stock === 'number') updates.stock = Math.max(0, Math.round(stock));
    if (typeof imageUrl === 'string' && imageUrl.trim()) updates.imageUrl = imageUrl.trim();
    if (specs && typeof specs === 'object') updates.specs = specs as Record<string, string>;
    if (typeof isTrending === 'boolean') updates.isTrending = isTrending;
    if (typeof isBestSeller === 'boolean') updates.isBestSeller = isBestSeller;
    if (typeof isNewArrival === 'boolean') updates.isNewArrival = isNewArrival;
    if (typeof isDeal === 'boolean') updates.isDeal = isDeal;

    const [updated] = await db
      .update(products)
      .set(updates)
      .where(eq(products.id, productId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  } catch (error) {
    console.error('Admin update product failed:', error);
    res.status(400).json({ error: 'Unable to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const deleted = await db.delete(products).where(eq(products.id, productId)).returning();
    if (!deleted[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ deletedId: productId });
  } catch (error) {
    console.error('Admin delete product failed:', error);
    res.status(400).json({
      error: 'Cannot delete a product linked to existing historical orders. Set stock to 0 instead.',
    });
  }
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing.');
      }
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`SHOPHERE server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
