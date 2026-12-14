import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  cartItems,
  carts,
  categories,
  orderItems,
  orders,
  productImages,
  products,
  profiles,
  reviews,
  wishlistItems,
  wishlists,
} from './schema.ts';
import {
  calculateCartTotals,
  canCustomerCancelOrder,
  clampQuantityToStock,
  generateOrderNumber,
  getDiscountedUnitPrice,
} from '../utils/commerce.ts';

export async function listCatalog() {
  try {
    const [cats, prods] = await Promise.all([
      db.select().from(categories).orderBy(categories.id),
      db
        .select({
          id: products.id,
          sku: products.sku,
          name: products.name,
          slug: products.slug,
          description: products.description,
          categoryId: products.categoryId,
          categorySlug: categories.slug,
          categoryName: categories.name,
          brand: products.brand,
          price: products.price,
          discountPercent: products.discountPercent,
          stock: products.stock,
          rating: products.rating,
          reviewCount: products.reviewCount,
          imageUrl: products.imageUrl,
          specs: products.specs,
          isTrending: products.isTrending,
          isBestSeller: products.isBestSeller,
          isNewArrival: products.isNewArrival,
          isDeal: products.isDeal,
          createdAt: products.createdAt,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .orderBy(desc(products.id)),
    ]);

    return { categories: cats, products: prods };
  } catch (error) {
    console.error('Failed to list catalog:', error);
    throw new Error('Unable to load product catalog.', { cause: error });
  }
}

export async function getProductDetails(idOrSlug: string) {
  try {
    const numericId = Number(idOrSlug);
    const whereClause =
      Number.isInteger(numericId) && numericId > 0
        ? eq(products.id, numericId)
        : eq(products.slug, idOrSlug);

    const rows = await db
      .select({
        id: products.id,
        sku: products.sku,
        name: products.name,
        slug: products.slug,
        description: products.description,
        categoryId: products.categoryId,
        categorySlug: categories.slug,
        categoryName: categories.name,
        brand: products.brand,
        price: products.price,
        discountPercent: products.discountPercent,
        stock: products.stock,
        rating: products.rating,
        reviewCount: products.reviewCount,
        imageUrl: products.imageUrl,
        specs: products.specs,
        isTrending: products.isTrending,
        isBestSeller: products.isBestSeller,
        isNewArrival: products.isNewArrival,
        isDeal: products.isDeal,
        createdAt: products.createdAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .limit(1);

    const product = rows[0];
    if (!product) return null;

    const [gallery, productReviews, related] = await Promise.all([
      db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, product.id))
        .orderBy(productImages.sortOrder),
      db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, product.id))
        .orderBy(desc(reviews.createdAt)),
      db
        .select({
          id: products.id,
          sku: products.sku,
          name: products.name,
          slug: products.slug,
          description: products.description,
          categoryId: products.categoryId,
          categorySlug: categories.slug,
          categoryName: categories.name,
          brand: products.brand,
          price: products.price,
          discountPercent: products.discountPercent,
          stock: products.stock,
          rating: products.rating,
          reviewCount: products.reviewCount,
          imageUrl: products.imageUrl,
          specs: products.specs,
          isTrending: products.isTrending,
          isBestSeller: products.isBestSeller,
          isNewArrival: products.isNewArrival,
          isDeal: products.isDeal,
          createdAt: products.createdAt,
        })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(eq(products.categoryId, product.categoryId))
        .limit(5),
    ]);

    return {
      product,
      gallery:
        gallery.length > 0
          ? gallery
          : [{ id: 0, productId: product.id, imageUrl: product.imageUrl, altText: product.name, sortOrder: 0 }],
      reviews: productReviews,
      relatedProducts: related.filter((r) => r.id !== product.id).slice(0, 4),
    };
  } catch (error) {
    console.error('Failed to fetch product details:', error);
    throw new Error('Unable to load product details.', { cause: error });
  }
}

export async function addProductReview(params: {
  productId: number;
  profileId: number;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
}) {
  try {
    return await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(reviews)
        .values({
          productId: params.productId,
          profileId: params.profileId,
          authorName: params.authorName,
          rating: Math.max(1, Math.min(5, Math.round(params.rating))),
          title: params.title.trim(),
          comment: params.comment.trim(),
          isVerifiedPurchase: true,
        })
        .returning();

      const agg = await tx
        .select({
          avgRating: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 1)::real`,
          totalReviews: sql<number>`COUNT(*)::int`,
        })
        .from(reviews)
        .where(eq(reviews.productId, params.productId));

      if (agg[0]) {
        await tx
          .update(products)
          .set({
            rating: Number(agg[0].avgRating) || 4.5,
            reviewCount: Number(agg[0].totalReviews) || 1,
            updatedAt: new Date(),
          })
          .where(eq(products.id, params.productId));
      }

      return inserted;
    });
  } catch (error) {
    console.error('Failed to add review:', error);
    throw new Error('Unable to submit review.', { cause: error });
  }
}

export async function getOrCreateCart(profileId: number) {
  const existing = await db
    .select()
    .from(carts)
    .where(eq(carts.profileId, profileId))
    .limit(1);
  if (existing[0]) return existing[0];
  const inserted = await db
    .insert(carts)
    .values({ profileId })
    .onConflictDoUpdate({ target: carts.profileId, set: { updatedAt: new Date() } })
    .returning();
  return inserted[0];
}

export async function getCartWithItems(profileId: number) {
  try {
    const cart = await getOrCreateCart(profileId);
    const items = await db
      .select({
        id: cartItems.id,
        productId: products.id,
        name: products.name,
        slug: products.slug,
        brand: products.brand,
        price: products.price,
        discountPercent: products.discountPercent,
        stock: products.stock,
        imageUrl: products.imageUrl,
        quantity: cartItems.quantity,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.cartId, cart.id))
      .orderBy(cartItems.createdAt);

    return { cartId: cart.id, items };
  } catch (error) {
    console.error('Failed to get cart:', error);
    throw new Error('Unable to load shopping cart.', { cause: error });
  }
}

export async function upsertCartItem(profileId: number, productId: number, quantity: number, mode: 'set' | 'add' = 'set') {
  try {
    const prod = await db.select().from(products).where(eq(products.id, productId)).limit(1);
    if (!prod[0]) throw new Error('Product not found.');
    if (prod[0].stock <= 0) throw new Error('This item is currently out of stock.');

    const cart = await getOrCreateCart(profileId);
    const existing = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.productId, productId)))
      .limit(1);

    const targetQty =
      mode === 'add' && existing[0]
        ? clampQuantityToStock(existing[0].quantity + quantity, prod[0].stock)
        : clampQuantityToStock(quantity, prod[0].stock);

    if (targetQty <= 0) {
      await db
        .delete(cartItems)
        .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.productId, productId)));
    } else if (existing[0]) {
      await db
        .update(cartItems)
        .set({ quantity: targetQty })
        .where(eq(cartItems.id, existing[0].id));
    } else {
      await db.insert(cartItems).values({
        cartId: cart.id,
        productId,
        quantity: targetQty,
      });
    }

    return getCartWithItems(profileId);
  } catch (error) {
    console.error('Failed to update cart item:', error);
    if (error instanceof Error && (error.message.includes('stock') || error.message.includes('Product not found'))) {
      throw error;
    }
    throw new Error('Unable to update shopping cart.', { cause: error });
  }
}

export async function removeCartItem(profileId: number, productId: number) {
  try {
    const cart = await getOrCreateCart(profileId);
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.productId, productId)));
    return getCartWithItems(profileId);
  } catch (error) {
    console.error('Failed to remove cart item:', error);
    throw new Error('Unable to remove item from cart.', { cause: error });
  }
}

export async function syncCartItems(
  profileId: number,
  guestItems: Array<{ productId: number; quantity: number }>,
) {
  try {
    for (const item of guestItems) {
      if (Number.isInteger(item.productId) && item.quantity > 0) {
        await upsertCartItem(profileId, item.productId, item.quantity, 'add').catch(() => {});
      }
    }
    return getCartWithItems(profileId);
  } catch (error) {
    console.error('Failed to sync cart:', error);
    throw new Error('Unable to sync shopping cart.', { cause: error });
  }
}

export async function getOrCreateWishlist(profileId: number) {
  const existing = await db
    .select()
    .from(wishlists)
    .where(eq(wishlists.profileId, profileId))
    .limit(1);
  if (existing[0]) return existing[0];
  const inserted = await db
    .insert(wishlists)
    .values({ profileId })
    .onConflictDoUpdate({ target: wishlists.profileId, set: { updatedAt: new Date() } })
    .returning();
  return inserted[0];
}

export async function getWishlistWithItems(profileId: number) {
  try {
    const wl = await getOrCreateWishlist(profileId);
    const items = await db
      .select({
        id: wishlistItems.id,
        productId: products.id,
        name: products.name,
        slug: products.slug,
        brand: products.brand,
        price: products.price,
        discountPercent: products.discountPercent,
        stock: products.stock,
        rating: products.rating,
        imageUrl: products.imageUrl,
        createdAt: wishlistItems.createdAt,
      })
      .from(wishlistItems)
      .innerJoin(products, eq(wishlistItems.productId, products.id))
      .where(eq(wishlistItems.wishlistId, wl.id))
      .orderBy(desc(wishlistItems.createdAt));

    return { wishlistId: wl.id, items };
  } catch (error) {
    console.error('Failed to load wishlist:', error);
    throw new Error('Unable to load wishlist.', { cause: error });
  }
}

export async function addWishlistItem(profileId: number, productId: number) {
  try {
    const wl = await getOrCreateWishlist(profileId);
    await db
      .insert(wishlistItems)
      .values({ wishlistId: wl.id, productId })
      .onConflictDoNothing();
    return getWishlistWithItems(profileId);
  } catch (error) {
    console.error('Failed to add wishlist item:', error);
    throw new Error('Unable to update wishlist.', { cause: error });
  }
}

export async function removeWishlistItem(profileId: number, productId: number) {
  try {
    const wl = await getOrCreateWishlist(profileId);
    await db
      .delete(wishlistItems)
      .where(and(eq(wishlistItems.wishlistId, wl.id), eq(wishlistItems.productId, productId)));
    return getWishlistWithItems(profileId);
  } catch (error) {
    console.error('Failed to remove wishlist item:', error);
    throw new Error('Unable to update wishlist.', { cause: error });
  }
}

export async function computeVerifiedCartForCheckout(
  requestedItems: Array<{ productId: number; quantity: number }>,
) {
  if (!requestedItems || requestedItems.length === 0) {
    throw new Error('Your cart is empty.');
  }
  const productIds = requestedItems.map((i) => i.productId);
  const dbProds = await db.select().from(products).where(inArray(products.id, productIds));
  const byId = new Map(dbProds.map((p) => [p.id, p]));

  const lineItems = requestedItems.map((reqItem) => {
    const p = byId.get(reqItem.productId);
    if (!p) throw new Error('One or more items in your cart are no longer available.');
    const qty = Math.max(1, Math.floor(reqItem.quantity));
    if (p.stock < qty) {
      throw new Error(`Insufficient stock for "${p.name}". Only ${p.stock} left.`);
    }
    const discountedUnit = getDiscountedUnitPrice(p.price, p.discountPercent);
    return {
      product: p,
      quantity: qty,
      discountedUnit,
      lineTotal: discountedUnit * qty,
    };
  });

  const totals = calculateCartTotals(
    lineItems.map((li) => ({
      price: li.product.price,
      discountPercent: li.product.discountPercent,
      quantity: li.quantity,
      stock: li.product.stock,
    })),
  );

  return { lineItems, totals };
}

export async function createOrderTransaction(params: {
  profileId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: string;
  paymentStatus: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  items: Array<{ productId: number; quantity: number }>;
}) {
  try {
    return await db.transaction(async (tx) => {
      const productIds = params.items.map((i) => i.productId);
      const dbProds = await tx.select().from(products).where(inArray(products.id, productIds));
      const byId = new Map(dbProds.map((p) => [p.id, p]));

      const preparedItems: Array<{
        productId: number;
        productName: string;
        productImage: string;
        unitPrice: number;
        discountPercent: number;
        quantity: number;
        lineTotal: number;
        stock: number;
      }> = [];

      for (const reqItem of params.items) {
        const p = byId.get(reqItem.productId);
        if (!p) throw new Error('Product not found during checkout.');
        const qty = Math.max(1, Math.floor(reqItem.quantity));
        if (p.stock < qty) {
          throw new Error(`Insufficient stock for "${p.name}". Available: ${p.stock}.`);
        }
        const unitFinal = getDiscountedUnitPrice(p.price, p.discountPercent);
        preparedItems.push({
          productId: p.id,
          productName: p.name,
          productImage: p.imageUrl,
          unitPrice: p.price,
          discountPercent: p.discountPercent,
          quantity: qty,
          lineTotal: unitFinal * qty,
          stock: p.stock,
        });

        await tx
          .update(products)
          .set({ stock: p.stock - qty, updatedAt: new Date() })
          .where(eq(products.id, p.id));
      }

      const totals = calculateCartTotals(
        preparedItems.map((pi) => ({
          price: pi.unitPrice,
          discountPercent: pi.discountPercent,
          quantity: pi.quantity,
          stock: pi.stock,
        })),
      );

      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber: generateOrderNumber(),
          profileId: params.profileId,
          customerName: params.customerName.trim(),
          customerEmail: params.customerEmail.trim(),
          customerPhone: params.customerPhone.trim(),
          shippingAddress: params.shippingAddress.trim(),
          city: params.city.trim(),
          state: params.state.trim(),
          postalCode: params.postalCode.trim(),
          paymentMethod: params.paymentMethod,
          paymentStatus: params.paymentStatus,
          razorpayOrderId: params.razorpayOrderId ?? null,
          razorpayPaymentId: params.razorpayPaymentId ?? null,
          subtotal: totals.subtotal,
          discountTotal: totals.discountTotal,
          deliveryCharge: totals.deliveryCharge,
          totalAmount: totals.finalTotal,
          status: 'Confirmed',
        })
        .returning();

      await tx.insert(orderItems).values(
        preparedItems.map((pi) => ({
          orderId: order.id,
          productId: pi.productId,
          productName: pi.productName,
          productImage: pi.productImage,
          unitPrice: pi.unitPrice,
          discountPercent: pi.discountPercent,
          quantity: pi.quantity,
          lineTotal: pi.lineTotal,
        })),
      );

      // Clear ordered items from user's persisted cart
      const userCart = await tx
        .select()
        .from(carts)
        .where(eq(carts.profileId, params.profileId))
        .limit(1);

      if (userCart[0]) {
        await tx
          .delete(cartItems)
          .where(
            and(
              eq(cartItems.cartId, userCart[0].id),
              inArray(cartItems.productId, productIds),
            ),
          );
      }

      return { ...order, items: preparedItems };
    });
  } catch (error) {
    console.error('Order creation failed:', error);
    if (error instanceof Error && error.message.includes('Insufficient stock')) {
      throw error;
    }
    throw new Error('Unable to complete order.', { cause: error });
  }
}

export async function listOrdersForProfile(profileId: number) {
  try {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.profileId, profileId))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) return [];
    const orderIds = userOrders.map((o) => o.id);
    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<number, typeof items>();
    for (const item of items) {
      const list = itemsByOrder.get(item.orderId) ?? [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }

    return userOrders.map((o) => ({ ...o, items: itemsByOrder.get(o.id) ?? [] }));
  } catch (error) {
    console.error('Failed to fetch user orders:', error);
    throw new Error('Unable to load order history.', { cause: error });
  }
}

export async function getOrderByIdForProfile(orderId: number, profileId: number, isAdmin: boolean) {
  try {
    const rows = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    const order = rows[0];
    if (!order) return null;
    if (!isAdmin && order.profileId !== profileId) return 'FORBIDDEN';

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    return { ...order, items };
  } catch (error) {
    console.error('Failed to fetch order detail:', error);
    throw new Error('Unable to load order details.', { cause: error });
  }
}

export async function cancelOrderForProfile(orderId: number, profileId: number) {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
      const order = rows[0];
      if (!order) throw new Error('Order not found.');
      if (order.profileId !== profileId) throw new Error('FORBIDDEN');
      if (!canCustomerCancelOrder(order.status)) {
        throw new Error(`Orders in "${order.status}" stage cannot be cancelled.`);
      }

      const [updated] = await tx
        .update(orders)
        .set({ status: 'Cancelled', updatedAt: new Date() })
        .where(eq(orders.id, orderId))
        .returning();

      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      for (const item of items) {
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} + ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId));
      }

      return { ...updated, items };
    });
  } catch (error) {
    console.error('Failed to cancel order:', error);
    if (error instanceof Error && (error.message.includes('cannot be cancelled') || error.message === 'FORBIDDEN' || error.message === 'Order not found.')) {
      throw error;
    }
    throw new Error('Unable to cancel order.', { cause: error });
  }
}

export async function getAdminStats() {
  try {
    const [prodStats, orderStats, customerStats, pendingStats, recentOrders] = await Promise.all([
      db.select({ total: sql<number>`COUNT(*)::int` }).from(products),
      db
        .select({
          totalOrders: sql<number>`COUNT(*)::int`,
          revenue: sql<number>`COALESCE(SUM(CASE WHEN ${orders.status} != 'Cancelled' THEN ${orders.totalAmount} ELSE 0 END), 0)::int`,
        })
        .from(orders),
      db.select({ total: sql<number>`COUNT(*)::int` }).from(profiles),
      db
        .select({ total: sql<number>`COUNT(*)::int` })
        .from(orders)
        .where(inArray(orders.status, ['Pending', 'Confirmed', 'Processing'])),
      db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    ]);

    return {
      totalProducts: prodStats[0]?.total ?? 0,
      totalOrders: orderStats[0]?.totalOrders ?? 0,
      totalRevenue: orderStats[0]?.revenue ?? 0,
      totalCustomers: customerStats[0]?.total ?? 0,
      pendingOrders: pendingStats[0]?.total ?? 0,
      recentOrders,
    };
  } catch (error) {
    console.error('Failed to load admin stats:', error);
    throw new Error('Unable to load admin statistics.', { cause: error });
  }
}

export async function listAllOrdersAdmin() {
  try {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    if (allOrders.length === 0) return [];
    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, allOrders.map((o) => o.id)));
    const map = new Map<number, typeof items>();
    for (const item of items) {
      const arr = map.get(item.orderId) ?? [];
      arr.push(item);
      map.set(item.orderId, arr);
    }
    return allOrders.map((o) => ({ ...o, items: map.get(o.id) ?? [] }));
  } catch (error) {
    console.error('Failed to list admin orders:', error);
    throw new Error('Unable to load orders.', { cause: error });
  }
}

export async function listAllCustomersAdmin() {
  try {
    const rows = await db
      .select({
        id: profiles.id,
        uid: profiles.uid,
        email: profiles.email,
        fullName: profiles.fullName,
        phone: profiles.phone,
        city: profiles.city,
        role: profiles.role,
        isActive: profiles.isActive,
        createdAt: profiles.createdAt,
        orderCount: sql<number>`COUNT(${orders.id})::int`,
        totalSpent: sql<number>`COALESCE(SUM(CASE WHEN ${orders.status} != 'Cancelled' THEN ${orders.totalAmount} ELSE 0 END), 0)::int`,
      })
      .from(profiles)
      .leftJoin(orders, eq(profiles.id, orders.profileId))
      .groupBy(profiles.id)
      .orderBy(desc(profiles.createdAt));

    return rows;
  } catch (error) {
    console.error('Failed to list admin customers:', error);
    throw new Error('Unable to load customer directory.', { cause: error });
  }
}
