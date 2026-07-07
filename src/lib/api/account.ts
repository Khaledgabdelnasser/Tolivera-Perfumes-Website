// Client-side account operations (authenticated): profile, orders, addresses,
// coupons, and checkout. All go through clientFetch (401 → silent refresh).
import { clientFetch } from "@/lib/actions/clientFetch";
import type {
  Address,
  CheckoutResponse,
  CouponPreview,
  Order,
  Paginated,
  PaymentMethod,
  PublicUser,
  SuccessResponse,
} from "@/lib/types";

// --- Profile ---------------------------------------------------------------

export function getMe() {
  return clientFetch<PublicUser>({ endpoint: "/users/me", includeAuth: true, skipCache: true });
}

export function updateMe(data: { name?: string; phone?: string; image?: string }) {
  return clientFetch<PublicUser>({
    endpoint: "/users/me",
    method: "PATCH",
    data,
    includeAuth: true,
    skipCache: true,
  });
}

// --- Addresses -------------------------------------------------------------

export function getAddresses() {
  return clientFetch<Address[]>({ endpoint: "/addresses", includeAuth: true, skipCache: true });
}

export type AddressInput = {
  full_name: string;
  phone: string;
  street: string;
  city: string;
  postal_code: string;
  country: string;
  label?: string;
  state?: string;
  is_default?: boolean;
};

export function createAddress(data: AddressInput) {
  return clientFetch<Address>({
    endpoint: "/addresses",
    method: "POST",
    data,
    includeAuth: true,
    skipCache: true,
  });
}

/** Partial update of an address. Setting `is_default` clears the flag on the others. */
export function updateAddress(id: string, data: Partial<AddressInput>) {
  return clientFetch<Address>({
    endpoint: `/addresses/${id}`,
    method: "PATCH",
    data,
    includeAuth: true,
    skipCache: true,
  });
}

/** Make an address the default (clears the others). */
export function setDefaultAddress(id: string) {
  return clientFetch<Address>({
    endpoint: `/addresses/${id}/default`,
    method: "PATCH",
    includeAuth: true,
    skipCache: true,
  });
}

/** Delete an address. */
export function deleteAddress(id: string) {
  return clientFetch<SuccessResponse>({
    endpoint: `/addresses/${id}`,
    method: "DELETE",
    includeAuth: true,
    skipCache: true,
  });
}

// --- Orders ----------------------------------------------------------------

export function getOrders(page = 1) {
  return clientFetch<Paginated<Order>>({
    endpoint: `/orders?page=${page}`,
    includeAuth: true,
    skipCache: true,
  });
}

export function getOrder(id: string) {
  return clientFetch<Order>({ endpoint: `/orders/${id}`, includeAuth: true, skipCache: true });
}

/** Cancel the caller's own order while it's still PENDING. Returns the updated order. */
export function cancelOrder(id: string) {
  return clientFetch<Order>({
    endpoint: `/orders/${id}/cancel`,
    method: "PATCH",
    includeAuth: true,
    skipCache: true,
  });
}

// --- Coupons & checkout ----------------------------------------------------

export function applyCoupon(code: string) {
  return clientFetch<CouponPreview>({
    endpoint: "/coupons/apply",
    method: "POST",
    data: { code },
    includeAuth: true,
    skipCache: true,
  });
}

/**
 * Upload an InstaPay transfer-proof screenshot (multipart) BEFORE checkout, then
 * pass the returned `url` as `instapay_proof_image` to `checkout`.
 */
export function uploadInstapayProof(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return clientFetch<{ url: string; public_id: string }>({
    endpoint: "/uploads/instapay-proof",
    method: "POST",
    data: formData,
    isFormData: true,
    includeAuth: true,
    skipCache: true,
  });
}

/**
 * Place an order from the cart. Sent as JSON (the endpoint parses JSON, not
 * form-data). For INSTAPAY, pass `instapay_proof_image` — the URL returned by
 * `uploadInstapayProof`.
 */
export function checkout(data: {
  address_id: string;
  payment_method?: PaymentMethod;
  coupon_code?: string;
  instapay_proof_image?: string;
}) {
  return clientFetch<CheckoutResponse>({
    endpoint: "/orders/checkout",
    method: "POST",
    data,
    includeAuth: true,
    skipCache: true,
  });
}
