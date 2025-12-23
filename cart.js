const CART_KEY = 'cart';

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + (item.quantity || 0), 0);
}

export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === product.id);
  if (idx >= 0) {
    cart[idx].quantity = (cart[idx].quantity || 1) + quantity;
  } else {
    cart.push({
      id: product.id,
      name_en: product.name_en,
      name_ar: product.name_ar,
      image: product.image,
      price_sar: product.price_sar,
      store: product.store,
      quantity
    });
  }
  saveCart(cart);
  return cart;
}

export function updateCartQuantity(id, quantity) {
  const cart = getCart();
  const idx = cart.findIndex(i => i.id === id);
  if (idx >= 0) {
    cart[idx].quantity = Math.max(1, quantity);
    saveCart(cart);
  }
  return cart;
}

export function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  return cart;
}

export function clearCart() {
  saveCart([]);
}
