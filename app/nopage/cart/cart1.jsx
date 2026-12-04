"use client";
export const dynamic = "force-dynamic";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import Link from "next/link";
import { XMarkIcon, PlusIcon, MinusIcon } from "@heroicons/react/24/outline";
import { useEffect, useState, useCallback, useMemo } from "react";

/* ---------- WhatsApp number (env override or existing store number) ---------- */
const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "916353974557").replace(/\D/g, "");

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg relative overflow-hidden ${className}`}>
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
  </div>
);

export default function CartPage() {
  const cartContext = useCart();

  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const cart = useMemo(() => cartContext?.cart || {}, [cartContext?.cart]);
  const updateQuantity = cartContext?.updateQuantity;
  const getTotalItems = cartContext?.getTotalItems;

  const cartItems = Object.values(cart);

  // ── Fetch all cart products with selected currency ──────────────────────
  const fetchProducts = useCallback(async () => {
    const items = Object.values(cart);
    if (!items.length) { setLoading(false); return; }
    try {
      const currency = localStorage.getItem("currency") || "INR";
      const productData = {};
      for (const item of items) {
        try {
          const res = await fetch(`/api/products/fetch/${item.id}?currency=${currency}`, {
            headers: { "x-api-key": process.env.NEXT_PUBLIC_API_KEY || "" },
          });
          if (res.ok) {
            const data = await res.json();
            productData[item.id] = data;
          }
        } catch {
          // Fall back to stored cart item metadata if API is unavailable
        }
      }
      setProducts(productData);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }, [cart]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Re-fetch when currency changes from navbar
  useEffect(() => {
    const handler = () => fetchProducts();
    window.addEventListener("currencyChange", handler);
    return () => window.removeEventListener("currencyChange", handler);
  }, [fetchProducts]);

  if (!cartContext) return null;

  // ── Currency from fetched product data ──────────────────────────────────
  const firstProduct = Object.values(products)[0];
  const currencySymbol = firstProduct?.currencySymbol || "₹";
  const currencyCode = firstProduct?.currencyCode || "INR";

  // ── Helper: format a price consistently with currency rules ─────────────
  const formatPrice = (amount, code) =>
    code === "INR"
      ? Math.ceil(amount).toLocaleString()
      : (Math.round(amount * 100) / 100).toLocaleString();

  // ── Subtotal, using CONVERTED prices from API ────────────────────────────
  const subtotal = cartItems.reduce((sum, item) => {
    const convertedPrice = products[item.id]?.totalPrice ?? item.price;
    return sum + convertedPrice * item.quantity;
  }, 0);

  const formattedSubtotal = formatPrice(subtotal, currencyCode);

  // ── Build a single WhatsApp message listing every item in the cart ──────
  const buildCartWhatsappUrl = () => {
    if (!WHATSAPP_NUMBER) return "";

    const productLines = cartItems.map((item, idx) => {
      const productData = products[item.id];
      const name = productData?.productName || item.productName || "Item";
      const sym = productData?.currencySymbol || currencySymbol;
      const code = productData?.currencyCode || currencyCode;
      const unitPrice = productData?.totalPrice ?? item.price ?? 0;
      const lineTotal = unitPrice * item.quantity;

      const lines = [
        `${idx + 1}. ${name}`,
        `   - Selected size: ${item.size || "Standard"}`,
        `   - Quantity: ${item.quantity}`,
        `   - Unit price: ${sym}${formatPrice(unitPrice, code)}`,
        `   - Subtotal: ${sym}${formatPrice(lineTotal, code)}`,
      ];
      if (item.diamondType) {
        const diamondLabel =
          item.diamondType === "natural"
            ? "Natural Diamond"
            : item.diamondType === "lab_grown"
            ? "Lab Grown Diamond"
            : "Moissanite";
        lines.push(`   - Diamond: ${diamondLabel}`);
      }
      return lines.join("\n");
    });

    const message = [
      "RUVERI JEWEL — NEW ORDER",
      "",
      `Customer Name: ${customerName.trim() || "Not provided"}`,
      `Customer Phone: ${customerPhone.trim() || "Not provided"}`,
      "Products:",
      productLines.join("\n"),
      "",
      `Total Amount: ${currencySymbol}${formattedSubtotal}`,
      `Selected Currency: ${currencyCode}`,
      `Delivery Address: ${deliveryAddress.trim() || "Not provided"}`,
      "",
      "Please confirm availability and delivery details.",
    ].join("\n");

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  if (cartItems.length === 0) {
    return (
      <div className="ci min-h-screen bg-back flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h1>
          <Link
            href="/"
            className="inline-block bg-black text-white px-6 py-2 rounded-lg hover:bg-black/90 transition-all font-medium text-sm"
          >
            Continue Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <div className="ci min-h-screen bg-back py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-3xl md:text-4xl font-bold text-gray-800 mb-6"
          >
            Shopping Cart ({getTotalItems()})
          </motion.h1>

          <div className="grid lg:grid-cols-3 gap-6">

            {/* ── Cart Items ── */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => {
                const productData = products[item.id];
                const sym = productData?.currencySymbol || "₹";
                const code = productData?.currencyCode || "INR";
                const unitPrice = productData?.totalPrice ?? item.price;
                const lineTotal = unitPrice * item.quantity;

                const formattedLineTotal = formatPrice(lineTotal, code);
                const formattedUnitPrice = formatPrice(unitPrice, code);

                return (
                  <div key={item.id} className="relative bg-white rounded-xl shadow-sm p-4">
                    <button
                      type="button"
                      aria-label={`Remove ${productData?.productName || item.productName || "item"} from cart`}
                      onClick={() => updateQuantity(item.id, 0)}
                      className="absolute top-2 right-2 text-red-700 bg-white rounded-full p-1 hidden md:block"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>

                    {/* ── Mobile Layout ── */}
                    <div className="block sm:hidden">
                      <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                        {productData?.img1 ? (
                          <img
                            src={productData.img1}
                            alt={productData?.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Skeleton className="w-full h-full" />
                        )}
                        <button
                          type="button"
                          aria-label={`Remove ${productData?.productName || item.productName || "item"} from cart`}
                          onClick={() => updateQuantity(item.id, 0)}
                          className="absolute top-2 right-2 text-red-700 bg-white rounded-full p-1 md:hidden"
                        >
                          <XMarkIcon className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-4">
                        {productData?.productName ? (
                          <h3 className="text-lg font-semibold text-gray-800">
                            {productData.productName}
                          </h3>
                        ) : (
                          <Skeleton className="h-6 w-3/4 mb-2" />
                        )}

                        {/* Size */}
                        {item.size && (
                          <p className="text-gray-500 text-sm mt-1">
                            Size: <span className="font-medium text-gray-700">{item.size}</span>
                          </p>
                        )}

                        {item.selectedChain && (
                          <>
                            <p className="text-gray-500 text-sm mt-1">Chain:</p>
                            <img src={item.selectedChain} alt="Selected Chain" className="w-24 h-20 object-cover" />
                          </>
                        )}

                        <div className="mt-4 flex justify-between items-center">
                          {loading ? (
                            <Skeleton className="h-6 w-20" />
                          ) : (
                            <div>
                              <p className="text-xl font-bold text-black">
                                {sym}{formattedLineTotal}
                              </p>
                              {item.quantity > 1 && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  {sym}{formattedUnitPrice} each
                                </p>
                              )}
                            </div>
                          )}
                          <div className="flex items-center gap-2 border-2 border-black rounded-lg px-2">
                            <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 text-black">
                              <MinusIcon className="h-4 w-4" />
                            </button>
                            <span className="text-lg font-medium w-6 text-center">{item.quantity}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 text-black">
                              <PlusIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ── Desktop Layout ── */}
                    <div className="hidden sm:flex gap-4">
                      <div className="relative flex-shrink-0 w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                        {productData?.img1 ? (
                          <img
                            src={productData.img1}
                            alt={productData?.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Skeleton className="w-full h-full" />
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div className="flex-1 pr-8">
                            {productData?.productName ? (
                              <h3 className="text-lg font-semibold text-gray-800">
                                {productData.productName}
                              </h3>
                            ) : (
                              <Skeleton className="h-6 w-64 mb-2" />
                            )}

                            {/* Metal & Purity */}
                            {productData?.metal && (
                              <p className="text-xs text-gray-500 mt-1 capitalize">
                                {productData.metal} · {productData.purity}
                              </p>
                            )}

                            {/* Size */}
                            {item.size && (
                              <p className="text-sm text-gray-500 mt-1">
                                Size: <span className="font-medium text-gray-700">{item.size}</span>
                              </p>
                            )}

                            {item.selectedChain && (
                              <>
                                <p className="text-gray-500 text-sm mt-1">Chain:</p>
                                <img src={item.selectedChain} alt="Selected Chain" className="w-24 h-20 object-cover" />
                              </>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex justify-between items-center">
                          {loading ? (
                            <Skeleton className="h-6 w-20" />
                          ) : (
                            <div>
                              <p className="text-xl font-bold text-black">
                                {sym}{formattedLineTotal}
                              </p>
                              {item.quantity > 1 && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  {sym}{formattedUnitPrice} each
                                </p>
                              )}
                            </div>
                          )}
                          <div className="flex items-center gap-3 border-2 border-black rounded-lg px-3">
                            <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 text-black">
                              <MinusIcon className="h-5 w-5" />
                            </button>
                            <span className="text-lg font-medium w-8 text-center">{item.quantity}</span>
                            <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 text-black">
                              <PlusIcon className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Order Summary ── */}
            <div className="bg-white rounded-xl shadow-sm p-4 lg:sticky lg:top-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>

              {/* Per-item breakdown */}
              <div className="space-y-2 mb-4">
                {cartItems.map((item) => {
                  const productData = products[item.id];
                  const sym = productData?.currencySymbol || "₹";
                  const code = productData?.currencyCode || "INR";
                  const unitPrice = productData?.totalPrice ?? item.price;
                  const lineTotal = unitPrice * item.quantity;
                  const formatted = formatPrice(lineTotal, code);

                  return (
                    <div key={item.id} className="flex justify-between text-sm text-gray-600">
                      <span className="flex-1 pr-2 truncate">
                        {productData?.productName || item.productName}
                        {item.quantity > 1 && (
                          <span className="text-gray-400 ml-1">×{item.quantity}</span>
                        )}
                        {item.size && (
                          <span className="text-gray-400 ml-1 text-xs">(Size {item.size})</span>
                        )}
                      </span>
                      <span className="font-medium shrink-0">
                        {loading ? "..." : `${sym}${formatted}`}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-800">Estimated Total</span>
                    <span className="text-lg font-bold text-gray-800">
                      {loading ? "..." : `${currencySymbol}${formattedSubtotal}`}
                    </span>
                  </div>
                  {currencyCode !== "INR" && (
                    <p className="text-xs text-blue-600 mt-1">
                      Displayed in {currencyCode} · Checkout processed in INR
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Taxes, discounts, and shipping calculated at checkout
                  </p>
                </div>
              </div>

              {/* Customer details for WhatsApp order */}
              <div className="mt-4 pt-4 border-t space-y-2.5">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name (optional)"
                  aria-label="Customer Name"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number (optional)"
                  aria-label="Customer Phone"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                />
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Delivery Address (optional)"
                  aria-label="Delivery Address"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-black resize-none"
                />
              </div>

              {WHATSAPP_NUMBER ? (
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={buildCartWhatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] text-white py-3 rounded-lg mt-6 hover:bg-[#1ebe5d] transition-colors flex items-center justify-center gap-3 font-semibold text-lg tracking-wide"
                >
                  <svg className="w-6 h-6 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Order on WhatsApp
                </motion.a>
              ) : (
                <div className="mt-6 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800 text-center">
                  WhatsApp ordering is not configured. Please set <code className="font-mono">NEXT_PUBLIC_WHATSAPP_NUMBER</code> in your environment variables.
                </div>
              )}

              <p className="text-center text-xs text-gray-500 mt-3">You&apos;ll be redirected to WhatsApp to confirm your order</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link href="/shop" className="text-black hover:text-black/80 font-medium text-sm">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}