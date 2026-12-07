import { NextRequest, NextResponse } from "next/server";
import { hasPostgresDatabase, prisma } from "@/lib/prisma";
import { getKvState, saveKvState } from "@/lib/kv-store";
import { requireAdmin } from "@/lib/auth";
import { generateOrderIdentifiers } from "@/lib/format";
import { OrderStatus, PaymentMethod, PaymentStatus, Prisma } from "@prisma/client";
import type { SeedOrderRecord } from "@/lib/seed-catalog";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const orders = state.orders.filter((o) => {
        if (status && status !== "ALL" && o.status !== status) return false;
        if (q) {
          const hay = `${o.orderNumber} ${o.trackingCode} ${o.customerName} ${o.customerEmail} ${o.customerPhone}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      });
      return NextResponse.json({ orders });
    }

    const where: Prisma.OrderWhereInput = {};
    if (
      status &&
      status !== "ALL" &&
      ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"].includes(status)
    ) {
      where.status = status as OrderStatus;
    }

    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { trackingCode: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerEmail: { contains: q, mode: "insensitive" } },
        { customerPhone: { contains: q, mode: "insensitive" } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payment: true,
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim().toLowerCase();
    const customerPhone = String(body.customerPhone || "").trim();
    const shippingAddress = String(body.shippingAddress || "").trim();
    const shippingCity = String(body.shippingCity || "").trim();
    const shippingState = String(body.shippingState || "").trim();
    const shippingPostalCode = String(body.shippingPostalCode || "").trim();
    const shippingCountry = String(body.shippingCountry || "Pakistan").trim();
    const couponCodeInput = typeof body.couponCode === "string" ? body.couponCode.trim().toUpperCase() : "";
    const paymentMethodRaw = String(body.paymentMethod || "CASH_ON_DELIVERY").toUpperCase();
    const itemsInput = Array.isArray(body.items) ? body.items : [];

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !shippingAddress ||
      !shippingCity ||
      !shippingPostalCode
    ) {
      return NextResponse.json(
        { error: "Please complete all required customer and delivery address fields." },
        { status: 400 }
      );
    }

    if (itemsInput.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    if (!hasPostgresDatabase()) {
      const state = await getKvState();
      const settings = state.settings;
      const paymentMethod: "CASH_ON_DELIVERY" | "CARD_ONLINE" | "BANK_TRANSFER" =
        paymentMethodRaw === "CARD_ONLINE"
          ? "CARD_ONLINE"
          : paymentMethodRaw === "BANK_TRANSFER"
          ? "BANK_TRANSFER"
          : "CASH_ON_DELIVERY";

      if (paymentMethod === "CASH_ON_DELIVERY" && !settings.codEnabled) {
        return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
      }
      if (paymentMethod === "CARD_ONLINE" && !settings.onlineCardEnabled) {
        return NextResponse.json({ error: "Online Card payment is currently disabled." }, { status: 400 });
      }
      if (paymentMethod === "BANK_TRANSFER" && !settings.bankTransferEnabled) {
        return NextResponse.json({ error: "Bank Transfer is currently disabled." }, { status: 400 });
      }

      let subtotal = 0;
      const lineItems: SeedOrderRecord["items"] = [];

      for (const reqItem of itemsInput) {
        const productId = String(reqItem.productId || "");
        const quantity = Math.max(1, Math.min(20, Number(reqItem.quantity) || 1));
        const product = state.products.find((p) => p.id === productId);
        if (!product || !product.published) {
          throw new Error("Product is no longer available.");
        }
        const variant = reqItem.variantId
          ? product.variants.find((v) => v.id === reqItem.variantId)
          : product.variants.find((v) => v.sizeLabel === reqItem.sizeLabel);
        const availableStock = variant ? variant.stock : product.stock;
        if (availableStock < quantity) {
          throw new Error(`Insufficient stock for ${product.name} (${variant?.sizeLabel || "Standard"}).`);
        }

        const unitPrice = variant ? variant.price : product.price;
        const totalPrice = Number((unitPrice * quantity).toFixed(2));
        subtotal += totalPrice;

        lineItems.push({
          id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product.id,
          productName: product.name,
          productImage: product.images[0]?.url || "/images/noir-oud-imperial.jpg",
          variantLabel: variant?.sizeLabel || reqItem.sizeLabel || "100 ml",
          quantity,
          unitPrice,
          totalPrice,
        });

        if (variant) variant.stock = Math.max(0, variant.stock - quantity);
        product.stock = Math.max(0, product.stock - quantity);
      }

      subtotal = Number(subtotal.toFixed(2));
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (couponCodeInput) {
        const coupon = state.coupons.find((c) => c.code === couponCodeInput);
        if (!coupon || !coupon.active) {
          throw new Error(`Coupon "${couponCodeInput}" is invalid or inactive.`);
        }
        if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
          throw new Error(`Coupon "${couponCodeInput}" has reached its usage limit.`);
        }
        if (subtotal < coupon.minOrderAmount) {
          throw new Error(
            `Coupon "${couponCodeInput}" requires a minimum order of PKR ${coupon.minOrderAmount.toLocaleString("en-US")}.`
          );
        }
        discountAmount =
          coupon.discountType === "PERCENTAGE"
            ? Number(((subtotal * coupon.discountValue) / 100).toFixed(2))
            : Math.min(subtotal, coupon.discountValue);
        appliedCouponCode = coupon.code;
        coupon.usedCount += 1;
      }

      const freeThreshold = settings.freeShippingThreshold ?? 15000;
      const standardShip = settings.standardShippingRate ?? 500;
      const shippingCost = subtotal - discountAmount >= freeThreshold ? 0 : standardShip;
      const taxRate = settings.taxRatePercent ?? 0;
      const taxable = Math.max(0, subtotal - discountAmount);
      const taxAmount = Number(((taxable * taxRate) / 100).toFixed(2));
      const totalAmount = Number((taxable + shippingCost + taxAmount).toFixed(2));

      let customer = state.customers.find((c) => c.email === customerEmail);
      const nowIso = new Date().toISOString();
      if (customer) {
        customer.fullName = customerName;
        customer.phone = customerPhone;
        customer.totalSpent += totalAmount;
        customer.ordersCount += 1;
      } else {
        customer = {
          id: `cust-${Date.now()}`,
          fullName: customerName,
          email: customerEmail,
          phone: customerPhone,
          addressLine1: shippingAddress,
          city: shippingCity,
          state: shippingState || null,
          postalCode: shippingPostalCode,
          country: shippingCountry,
          totalSpent: totalAmount,
          ordersCount: 1,
          createdAt: nowIso,
        };
        state.customers.unshift(customer);
      }

      const { orderNumber, trackingCode } = generateOrderIdentifiers();
      const isOnlinePaid = paymentMethod === "CARD_ONLINE";
      const history = [
        {
          status: "PENDING",
          label: "Order Received",
          note: "Your fragrance selection has been received by ZEXORA Atelier.",
          timestamp: nowIso,
        },
      ];
      if (isOnlinePaid) {
        history.push({
          status: "CONFIRMED",
          label: "Payment Authorized & Confirmed",
          note: "Online payment verified. Preparing complimentary gift wrapping.",
          timestamp: nowIso,
        });
      }

      const createdOrder: SeedOrderRecord = {
        id: `ord-${Date.now()}`,
        orderNumber,
        trackingCode,
        customerId: customer.id,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingCity,
        shippingState: shippingState || null,
        shippingPostalCode,
        shippingCountry,
        subtotal,
        discountAmount,
        shippingCost,
        taxAmount,
        totalAmount,
        couponCode: appliedCouponCode,
        status: isOnlinePaid ? "CONFIRMED" : "PENDING",
        paymentMethod,
        paymentStatus: isOnlinePaid ? "PAID" : "PENDING",
        notes: body.notes ? String(body.notes).trim() : null,
        trackingHistory: history,
        createdAt: nowIso,
        items: lineItems,
      };

      state.orders.unshift(createdOrder);
      await saveKvState(state);
      return NextResponse.json({ order: createdOrder }, { status: 201 });
    }

    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });

    const paymentMethod: PaymentMethod =
      paymentMethodRaw === "CARD_ONLINE"
        ? PaymentMethod.CARD_ONLINE
        : paymentMethodRaw === "BANK_TRANSFER"
        ? PaymentMethod.BANK_TRANSFER
        : PaymentMethod.CASH_ON_DELIVERY;

    if (settings) {
      if (paymentMethod === PaymentMethod.CASH_ON_DELIVERY && !settings.codEnabled) {
        return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
      }
      if (paymentMethod === PaymentMethod.CARD_ONLINE && !settings.onlineCardEnabled) {
        return NextResponse.json({ error: "Online Card payment is currently disabled." }, { status: 400 });
      }
      if (paymentMethod === PaymentMethod.BANK_TRANSFER && !settings.bankTransferEnabled) {
        return NextResponse.json({ error: "Bank Transfer is currently disabled." }, { status: 400 });
      }
    }

    const orderResult = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const lineItems: Array<{
        productId: string;
        productName: string;
        productImage: string;
        variantId?: string;
        variantLabel: string;
        quantity: number;
        unitPrice: number;
        totalPrice: number;
      }> = [];

      for (const reqItem of itemsInput) {
        const productId = String(reqItem.productId || "");
        const quantity = Math.max(1, Math.min(20, Number(reqItem.quantity) || 1));

        const product = await tx.product.findUnique({
          where: { id: productId },
          include: { images: { orderBy: { sortOrder: "asc" } }, variants: true },
        });

        if (!product || !product.published) {
          throw new Error(`Product is no longer available.`);
        }

        const variant = reqItem.variantId
          ? product.variants.find((v) => v.id === reqItem.variantId)
          : product.variants.find((v) => v.sizeLabel === reqItem.sizeLabel);

        const availableStock = variant ? variant.stock : product.stock;
        if (availableStock < quantity) {
          throw new Error(`Insufficient stock for ${product.name} (${variant?.sizeLabel || "Standard"}).`);
        }

        const unitPrice = variant ? variant.price : product.price;
        const totalPrice = Number((unitPrice * quantity).toFixed(2));
        subtotal += totalPrice;

        lineItems.push({
          productId: product.id,
          productName: product.name,
          productImage: product.images[0]?.url || "/images/noir-oud-imperial.jpg",
          variantId: variant?.id,
          variantLabel: variant?.sizeLabel || reqItem.sizeLabel || "100 ml",
          quantity,
          unitPrice,
          totalPrice,
        });

        if (variant) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: { decrement: quantity } },
          });
        }
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: quantity } },
        });
      }

      subtotal = Number(subtotal.toFixed(2));
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (couponCodeInput) {
        const coupon = await tx.coupon.findUnique({ where: { code: couponCodeInput } });
        if (!coupon || !coupon.active) {
          throw new Error(`Coupon "${couponCodeInput}" is invalid or inactive.`);
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
          throw new Error(`Coupon "${couponCodeInput}" has expired.`);
        }
        if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
          throw new Error(`Coupon "${couponCodeInput}" has reached its usage limit.`);
        }
        if (subtotal < coupon.minOrderAmount) {
          throw new Error(
            `Coupon "${couponCodeInput}" requires a minimum order of PKR ${coupon.minOrderAmount.toLocaleString("en-US")}.`
          );
        }

        discountAmount =
          coupon.discountType === "PERCENTAGE"
            ? Number(((subtotal * coupon.discountValue) / 100).toFixed(2))
            : Math.min(subtotal, coupon.discountValue);
        appliedCouponCode = coupon.code;

        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const freeThreshold = settings?.freeShippingThreshold ?? 15000;
      const standardShip = settings?.standardShippingRate ?? 500;
      const shippingCost = subtotal - discountAmount >= freeThreshold ? 0 : standardShip;
      const taxRate = settings?.taxRatePercent ?? 0;
      const taxable = Math.max(0, subtotal - discountAmount);
      const taxAmount = Number(((taxable * taxRate) / 100).toFixed(2));
      const totalAmount = Number((taxable + shippingCost + taxAmount).toFixed(2));

      const customer = await tx.customer.upsert({
        where: { email: customerEmail },
        update: {
          fullName: customerName,
          phone: customerPhone,
          addressLine1: shippingAddress,
          city: shippingCity,
          state: shippingState || null,
          postalCode: shippingPostalCode,
          country: shippingCountry,
          totalSpent: { increment: totalAmount },
          ordersCount: { increment: 1 },
        },
        create: {
          fullName: customerName,
          email: customerEmail,
          phone: customerPhone,
          addressLine1: shippingAddress,
          city: shippingCity,
          state: shippingState || null,
          postalCode: shippingPostalCode,
          country: shippingCountry,
          totalSpent: totalAmount,
          ordersCount: 1,
        },
      });

      const { orderNumber, trackingCode } = generateOrderIdentifiers();
      const isOnlinePaid = paymentMethod === PaymentMethod.CARD_ONLINE;
      const initialPaymentStatus = isOnlinePaid ? PaymentStatus.PAID : PaymentStatus.PENDING;
      const initialOrderStatus = isOnlinePaid ? OrderStatus.CONFIRMED : OrderStatus.PENDING;

      const nowIso = new Date().toISOString();
      const history = [
        {
          status: "PENDING",
          label: "Order Received",
          note: "Your fragrance selection has been received by ZEXORA Atelier.",
          timestamp: nowIso,
        },
      ];
      if (isOnlinePaid) {
        history.push({
          status: "CONFIRMED",
          label: "Payment Authorized & Confirmed",
          note: "Online payment verified. Preparing complimentary gift wrapping.",
          timestamp: nowIso,
        });
      }

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          trackingCode,
          customerId: customer.id,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          shippingCity,
          shippingState: shippingState || null,
          shippingPostalCode,
          shippingCountry,
          subtotal,
          discountAmount,
          shippingCost,
          taxAmount,
          totalAmount,
          couponCode: appliedCouponCode,
          status: initialOrderStatus,
          paymentMethod,
          paymentStatus: initialPaymentStatus,
          notes: body.notes ? String(body.notes).trim() : null,
          trackingHistory: history,
          items: {
            create: lineItems.map((item) => ({
              productId: item.productId,
              productName: item.productName,
              productImage: item.productImage,
              variantLabel: item.variantLabel,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
            })),
          },
          payment: {
            create: {
              provider:
                paymentMethod === PaymentMethod.CARD_ONLINE
                  ? "ONLINE_GATEWAY"
                  : paymentMethod === PaymentMethod.BANK_TRANSFER
                  ? "BANK_TRANSFER"
                  : "COD",
              transactionRef: `TXN-${orderNumber.replace("ZX-", "")}-${Math.floor(100 + Math.random() * 900)}`,
              amount: totalAmount,
              currency: settings?.currencyCode || "PKR",
              status: initialPaymentStatus,
            },
          },
        },
        include: {
          items: true,
          payment: true,
        },
      });

      return createdOrder;
    });

    return NextResponse.json({ order: orderResult }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to submit order.";
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
