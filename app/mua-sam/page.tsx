"use client";

import Link from "next/link";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "../../lib/supabase";
import type { Database } from "../../lib/database.types";


type Category =
  | "Thịt cá" | "Rau củ" | "Đồ khô" | "Đồ uống"
  | "Bánh kẹo" | "Gia vị" | "Đồ ăn nhanh";

type Product = {
  id: number;
  name: string;
  price: number;
  category: Category;
  stock: number;
};

type CartItem = { productId: number; quantity: number };

// Chỉ 2 loại voucher: giảm theo % và giảm tiền trực tiếp
type Voucher = {
  code: string;
  type: "percent" | "fixed";
  value: number; // percent: số %, fixed: số tiền (₫)
  minOrder: number; // đơn tối thiểu để dùng mã
  maxDiscount?: number; // trần giảm tối đa (chỉ cho loại percent)
  description: string;
};

const products: Product[] = [
  { id: 1, name: "Ức gà tươi", price: 65000, category: "Thịt cá", stock: 30 },
  { id: 2, name: "Thịt ba chỉ heo", price: 125000, category: "Thịt cá", stock: 25 },
  { id: 3, name: "Thịt bò thăn", price: 235000, category: "Thịt cá", stock: 18 },
  { id: 4, name: "Cá basa phi lê", price: 85000, category: "Thịt cá", stock: 20 },
  { id: 5, name: "Tôm sú tươi", price: 195000, category: "Thịt cá", stock: 15 },
  { id: 6, name: "Rau cải xanh", price: 18000, category: "Rau củ", stock: 40 },
  { id: 7, name: "Cà chua", price: 22000, category: "Rau củ", stock: 35 },
  { id: 8, name: "Khoai tây", price: 28000, category: "Rau củ", stock: 30 },
  { id: 9, name: "Hành tây", price: 25000, category: "Rau củ", stock: 25 },
  { id: 10, name: "Cà rốt", price: 20000, category: "Rau củ", stock: 30 },
  { id: 11, name: "Gạo thơm 5kg", price: 115000, category: "Đồ khô", stock: 20 },
  { id: 12, name: "Mì gói thùng 30 gói", price: 105000, category: "Đồ khô", stock: 18 },
  { id: 13, name: "Mì Ý 500g", price: 32000, category: "Đồ khô", stock: 24 },
  { id: 14, name: "Nấm đông cô", price: 45000, category: "Đồ khô", stock: 16 },
  { id: 15, name: "Nước suối 1.5L", price: 10000, category: "Đồ uống", stock: 60 },
  { id: 16, name: "Trà xanh đóng chai", price: 12000, category: "Đồ uống", stock: 45 },
  { id: 17, name: "Sữa tươi 1L", price: 35000, category: "Đồ uống", stock: 30 },
  { id: 18, name: "Cà phê lon", price: 15000, category: "Đồ uống", stock: 40 },
  { id: 19, name: "Bánh quy bơ", price: 42000, category: "Bánh kẹo", stock: 22 },
  { id: 20, name: "Snack khoai tây", price: 12000, category: "Bánh kẹo", stock: 50 },
  { id: 21, name: "Socola đen", price: 38000, category: "Bánh kẹo", stock: 20 },
  { id: 22, name: "Nước mắm 500ml", price: 32000, category: "Gia vị", stock: 25 },
  { id: 23, name: "Dầu ăn 1L", price: 48000, category: "Gia vị", stock: 22 },
  { id: 24, name: "Muối i-ốt", price: 8000, category: "Gia vị", stock: 40 },
  { id: 25, name: "Tương ớt", price: 18000, category: "Gia vị", stock: 28 },
  { id: 26, name: "Bánh mì baguette", price: 15000, category: "Đồ ăn nhanh", stock: 25 },
  { id: 27, name: "Xúc xích tiệt trùng", price: 28000, category: "Đồ ăn nhanh", stock: 30 },
  { id: 28, name: "Cơm hộp gà teriyaki", price: 55000, category: "Đồ ăn nhanh", stock: 15 },
];

const vouchers: Voucher[] = [
  // --- Giảm theo phần trăm tiền hàng ---
  { code: "GIAM5", type: "percent", value: 5, minOrder: 50000, maxDiscount: 15000,
    description: "Giảm 5% tiền hàng, tối đa 15.000 ₫ (đơn từ 50.000 ₫)" },
  { code: "GIAM10", type: "percent", value: 10, minOrder: 100000, maxDiscount: 50000,
    description: "Giảm 10% tiền hàng, tối đa 50.000 ₫ (đơn từ 100.000 ₫)" },
  { code: "GIAM15", type: "percent", value: 15, minOrder: 300000, maxDiscount: 100000,
    description: "Giảm 15% tiền hàng, tối đa 100.000 ₫ (đơn từ 300.000 ₫)" },
  // --- Giảm tiền trực tiếp ---
  { code: "GIAM10K", type: "fixed", value: 10000, minOrder: 50000,
    description: "Giảm thẳng 10.000 ₫ (đơn từ 50.000 ₫)" },
  { code: "GIAM30K", type: "fixed", value: 30000, minOrder: 200000,
    description: "Giảm thẳng 30.000 ₫ (đơn từ 200.000 ₫)" },
  { code: "GIAM80K", type: "fixed", value: 80000, minOrder: 500000,
    description: "Giảm thẳng 80.000 ₫ (đơn từ 500.000 ₫)" },
];

function findVoucher(code: string, voucherCatalog: Voucher[] = vouchers): Voucher | undefined {
  return voucherCatalog.find((v) => v.code.toUpperCase() === code.trim().toUpperCase());
}

// Số tiền một voucher giảm được trên tiền hàng (0 nếu chưa đủ đơn tối thiểu)
function voucherDiscount(v: Voucher, subtotal: number): number {
  if (subtotal < v.minOrder) return 0;
  let amount = v.type === "percent" ? Math.round((subtotal * v.value) / 100) : v.value;
  if (v.type === "percent" && v.maxDiscount) amount = Math.min(amount, v.maxDiscount);
  return Math.min(amount, subtotal);
}

// Voucher giảm nhiều nhất cho giỏ hàng hiện tại
function bestVoucher(
  subtotal: number,
  voucherCatalog: Voucher[] = vouchers
): Voucher | undefined {
  let best: Voucher | undefined;
  let bestAmount = 0;
  for (const v of voucherCatalog) {
    const amount = voucherDiscount(v, subtotal);
    if (amount > bestAmount) {
      best = v;
      bestAmount = amount;
    }
  }
  return best;
}

function calcOrder(
  cart: CartItem[],
  voucherCode?: string,
  budget?: number,
  catalog: Product[] = products,
  voucherCatalog: Voucher[] = vouchers
) {
  const subtotal = cart.reduce((sum, item) => {
    const product = catalog.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const voucher = voucherCode ? findVoucher(voucherCode, voucherCatalog) : undefined;
  const discount = voucher ? voucherDiscount(voucher, subtotal) : 0;

  const shippingFee = subtotal === 0 || subtotal >= 300000 ? 0 : 20000;
  const total = Math.max(0, subtotal + shippingFee - discount);
  const budgetResult = budget === undefined ? null : {
    withinBudget: total <= budget,
    remaining: Math.max(0, budget - total),
    overBy: Math.max(0, total - budget),
  };

  return { subtotal, shippingFee, discount, total, budget: budgetResult };
}

const BUDGET_PRESETS = [50000, 100000, 200000, 500000, 1000000];


type ChatMessage = { role: "user" | "ai"; text: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Emoji hiển thị cho từng sản phẩm (theo id trong food-shop.ts)
const emoji: Record<number, string> = {
  1: "🍗", 2: "🥓", 3: "🥩", 4: "🐟", 5: "🦐", 6: "🥬", 7: "🍅",
  8: "🥔", 9: "🧅", 10: "🥕", 11: "🍚", 12: "🍜", 13: "🍝", 14: "🍄",
  15: "💧", 16: "🍵", 17: "🥛", 18: "☕", 19: "🍪", 20: "🍟", 21: "🍫",
  22: "🍶", 23: "🛢️", 24: "🧂", 25: "🌶️", 26: "🥖", 27: "🌭", 28: "🍱",
};

const productCategories: Category[] = [
  "Thịt cá",
  "Rau củ",
  "Đồ khô",
  "Đồ uống",
  "Bánh kẹo",
  "Gia vị",
  "Đồ ăn nhanh",
];
const categories: ("Tất cả" | Category)[] = ["Tất cả", ...productCategories];

const formatPrice = (price: number) => price.toLocaleString("vi-VN") + " ₫";

// ================= TÀI KHOẢN & GIAO HÀNG =================
type Address = {
  fullName: string;
  phone: string;
  province: string; // Tỉnh / Thành phố
  district: string; // Quận / Huyện (nếu có)
  ward: string; // Phường / Xã
  street: string; // Số nhà, tên đường
  note: string;
};

type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: Address;
};

type PlacedOrder = {
  code: string;
  total: number;
  itemCount: number;
  address: Address;
};

const emptyAddress: Address = {
  fullName: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  street: "",
  note: "",
};

const emptyAuth = { name: "", phone: "", email: "", password: "", confirm: "" };

const PHONE_REGEX = /^(0|\+84)\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sessionUserFromAuth(authUser: User): SessionUser {
  const metadataName =
    typeof authUser.user_metadata.full_name === "string"
      ? authUser.user_metadata.full_name
      : "";
  const metadataPhone =
    typeof authUser.user_metadata.phone === "string"
      ? authUser.user_metadata.phone
      : "";

  return {
    id: authUser.id,
    name: metadataName || authUser.email?.split("@")[0] || "Khách hàng",
    email: authUser.email ?? "",
    phone: metadataPhone,
  };
}

async function loadSessionUser(
  supabase: SupabaseClient<Database>,
  authUser: User
): Promise<SessionUser> {
  const [{ data: profile, error: profileError }, { data: savedAddress, error: addressError }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", authUser.id)
        .maybeSingle(),
      supabase
        .from("addresses")
        .select("full_name, phone, province, district, ward, street, note")
        .eq("user_id", authUser.id)
        .eq("is_default", true)
        .maybeSingle(),
    ]);

  if (profileError) throw profileError;
  if (addressError) throw addressError;

  const sessionUser = sessionUserFromAuth(authUser);

  return {
    ...sessionUser,
    name: profile?.full_name || sessionUser.name,
    phone: profile?.phone ?? sessionUser.phone,
    address: savedAddress
      ? {
          fullName: savedAddress.full_name,
          phone: savedAddress.phone,
          province: savedAddress.province,
          district: savedAddress.district,
          ward: savedAddress.ward,
          street: savedAddress.street,
          note: savedAddress.note,
        }
      : undefined,
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return fallback;
}

function formatAddress(a: Address): string {
  return [a.street, a.ward, a.district, a.province].filter(Boolean).join(", ");
}

export default function Home() {
  const [catalog, setCatalog] = useState<Product[]>(
    products.map((p) => ({ ...p }))
  );
  const [voucherCatalog, setVoucherCatalog] = useState<Voucher[]>(vouchers);
  const [databaseStatus, setDatabaseStatus] = useState<
    "loading" | "ready" | "missing" | "error"
  >(isSupabaseConfigured ? "loading" : "missing");
  const [databaseError, setDatabaseError] = useState("");
  const [category, setCategory] = useState<"Tất cả" | Category>("Tất cả");

  // Giỏ hàng chỉ lưu id + số lượng
  const [cart, setCart] = useState<CartItem[]>([]);

  // Voucher và ngân sách
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [voucherError, setVoucherError] = useState("");
  const [budgetInput, setBudgetInput] = useState("");
  const [budget, setBudget] = useState<number | undefined>(undefined); // ngân sách đã xác nhận
  const [budgetError, setBudgetError] = useState("");
  const [orderDone, setOrderDone] = useState(false);


  // Tài khoản
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [authForm, setAuthForm] = useState(emptyAuth);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [emailCodePending, setEmailCodePending] = useState(false);
  const [authVerificationCode, setAuthVerificationCode] = useState("");
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Giao hàng
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [shipForm, setShipForm] = useState<Address>(emptyAddress);
  const [shipErrors, setShipErrors] = useState<Partial<Record<keyof Address, string>>>({});
  const [saveAddress, setSaveAddress] = useState(true);
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    const initialize = async () => {
      let supabase: SupabaseClient<Database> | null = null;
      let authUser: User | null = null;
      let authInitializationError = "";

      try {
        supabase = getSupabaseBrowserClient();
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        authUser = sessionData.session?.user ?? null;
        if (active && authUser) setUser(sessionUserFromAuth(authUser));
      } catch (error) {
        authInitializationError = getErrorMessage(
          error,
          "Không thể kiểm tra phiên đăng nhập."
        );
        if (active) {
          setDatabaseError(authInitializationError);
          setDatabaseStatus("error");
        }
      } finally {
        if (active) setAuthReady(true);
      }

      if (!supabase) return;

      try {
        const [
          { data: productRows, error: productsError },
          { data: voucherRows, error: vouchersError },
        ] = await Promise.all([
          supabase
            .from("products")
            .select("id, name, category, price, stock, is_active")
            .eq("is_active", true)
            .order("id"),
          supabase
            .from("vouchers")
            .select("code, discount_type, discount_value, min_order, max_discount, description, is_active")
            .eq("is_active", true)
            .order("code"),
        ]);

        if (productsError) throw productsError;
        if (vouchersError) throw vouchersError;
        if (!productRows?.length) throw new Error("Database chưa có sản phẩm đang bán.");
        if (!voucherRows?.length) throw new Error("Database chưa có voucher đang hoạt động.");

        if (!active) return;
        const loadedProducts = productRows.map((product) => {
          const category = productCategories.find((item) => item === product.category);
          if (!category) {
            throw new Error(`Danh mục không hợp lệ ở sản phẩm ${product.id}.`);
          }
          return {
            id: product.id,
            name: product.name,
            category,
            price: product.price,
            stock: product.stock,
          };
        });
        setCatalog(loadedProducts);
        setVoucherCatalog(
          voucherRows.map((voucher) => ({
            code: voucher.code,
            type: voucher.discount_type,
            value: voucher.discount_value,
            minOrder: voucher.min_order,
            maxDiscount: voucher.max_discount ?? undefined,
            description: voucher.description,
          }))
        );

        if (authUser && !authInitializationError) {
          const loadedUser = await loadSessionUser(supabase, authUser);
          if (active) setUser(loadedUser);
        }
        if (active) {
          if (authInitializationError) {
            setDatabaseError(authInitializationError);
            setDatabaseStatus("error");
          } else {
            setDatabaseStatus("ready");
          }
        }
      } catch (error) {
        if (active) {
          setDatabaseError(getErrorMessage(error, "Không thể kết nối database."));
          setDatabaseStatus("error");
        }
      }
    };

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  // Chat
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Xin chào! 💗 Tôi là SmartBuy AI. Bạn đang muốn tìm sản phẩm nào hôm nay?",
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // ---------- Tiện ích ----------
  const findProduct = (id: number) => catalog.find((p) => p.id === id)!;
  const getQty = (id: number) =>
    cart.find((i) => i.productId === id)?.quantity ?? 0;

  // ---------- Giỏ hàng ----------
  const addToCart = (product: Product) => {
    if (product.stock === 0 || getQty(product.id) >= product.stock) return;
    setOrderDone(false);
    setCart((old) => {
      const found = old.find((i) => i.productId === product.id);
      if (found) {
        return old.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...old, { productId: product.id, quantity: 1 }];
    });
  };

  const increase = (id: number) => {
    if (getQty(id) >= findProduct(id).stock) return; // không vượt tồn kho
    setCart((old) =>
      old.map((i) =>
        i.productId === id ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  };

  const decrease = (id: number) => {
    setCart((old) =>
      old
        .map((i) =>
          i.productId === id ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (id: number) => {
    setCart((old) => old.filter((i) => i.productId !== id));
  };

  const clearCart = () => setCart([]);

  // ---------- Voucher ----------
  const applyVoucher = () => {
    const code = voucherInput.trim();
    if (!code) {
      setAppliedCode("");
      setVoucherError("");
      return;
    }
    if (!findVoucher(code, voucherCatalog)) {
      setAppliedCode("");
      setVoucherError("Mã không hợp lệ hoặc đã hết hạn");
      return;
    }
    setAppliedCode(code.toUpperCase());
    setVoucherError("");
  };

  const removeVoucher = () => {
    setAppliedCode("");
    setVoucherInput("");
    setVoucherError("");
  };

  // ---------- Tính tiền ----------
  const order = calcOrder(cart, appliedCode || undefined, budget, catalog, voucherCatalog);

  const appliedVoucher = appliedCode ? findVoucher(appliedCode, voucherCatalog) : null;
  const voucherTooLow =
    !!appliedVoucher && order.subtotal < appliedVoucher.minOrder;

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const overBudget = order.budget !== null && !order.budget.withinBudget;

  // ---------- Ngân sách & gợi ý sản phẩm ----------
  // Thêm 1 sản phẩm vào giỏ thì tổng thanh toán (gồm ship + voucher) có còn trong ngân sách không?
  const canAfford = (product: Product, limit: number) => {
    const next = getQty(product.id) > 0
      ? cart.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...cart, { productId: product.id, quantity: 1 }];
    return calcOrder(next, appliedCode || undefined, undefined, catalog, voucherCatalog).total <= limit;
  };

  const minBudget = catalog.length
    ? Math.min(...catalog.map((product) => product.price))
    : 0;
  const confirmBudget = (preset?: number) => {
    const value = preset ?? Number(budgetInput);
    if (!Number.isFinite(value) || value < minBudget) {
      setBudgetError(`Vui lòng nhập ngân sách từ ${formatPrice(minBudget)} trở lên`);
      return;
    }
    const matched = catalog.filter((p) => p.stock > 0 && canAfford(p, value)).length;
    setBudget(value);
    setBudgetInput(String(value));
    setBudgetError("");
    setCategory("Tất cả");
    setMessages((old) => [
      ...old,
      {
        role: "ai",
        text: `Với ngân sách ${formatPrice(value)}, mình tìm được ${matched} sản phẩm phù hợp 💗 Bạn xem phần gợi ý bên cạnh nhé!`,
      },
    ]);
  };

  const clearBudget = () => {
    setBudget(undefined);
    setBudgetInput("");
    setBudgetError("");
  };

  const budgetActive = budget !== undefined;
  const budgetUsedPercent =
    budget && budget > 0 ? Math.min(100, Math.round((order.total / budget) * 100)) : 0;

  // ---------- Voucher gợi ý ----------
  const selectVoucher = (code: string) => {
    setVoucherInput(code);
    setAppliedCode(code);
    setVoucherError("");
  };
  const bestV = bestVoucher(order.subtotal, voucherCatalog);


  // ---------- Đăng nhập / Đăng ký ----------
  const openAuth = (mode: "login" | "register") => {
    setAuthMode(mode);
    setAuthForm(emptyAuth);
    setAuthError("");
    setAuthNotice("");
    setEmailCodePending(false);
    setAuthVerificationCode("");
  };

  const closeAuth = () => {
    setAuthMode(null);
    setAuthError("");
    setAuthNotice("");
    setEmailCodePending(false);
    setAuthVerificationCode("");
    setPendingCheckout(false);
  };

  const setAuthField = (key: keyof typeof emptyAuth, value: string) =>
    setAuthForm((old) => ({ ...old, [key]: value }));

  const finishSignIn = (sessionUser: SessionUser) => {
    setUser(sessionUser);
    setAuthMode(null);
    setAuthForm(emptyAuth);
    setAuthError("");
    setAuthNotice("");
    setEmailCodePending(false);
    setAuthVerificationCode("");
    if (pendingCheckout) {
      setPendingCheckout(false);
      openCheckout(sessionUser);
    }
  };

  const finishAuthWithProfile = async (
    supabase: SupabaseClient<Database>,
    authUser: User
  ) => {
    finishSignIn(sessionUserFromAuth(authUser));
    if (databaseStatus !== "ready") return;

    try {
      setUser(await loadSessionUser(supabase, authUser));
    } catch (error) {
      setDatabaseError(getErrorMessage(error, "Không thể tải thông tin tài khoản."));
      setDatabaseStatus("error");
    }
  };

  const handleRegister = async () => {
    const name = authForm.name.trim();
    const phone = authForm.phone.replace(/\s/g, "");
    const email = authForm.email.trim().toLowerCase();
    if (name.length < 2) return setAuthError("Vui lòng nhập họ tên");
    if (!PHONE_REGEX.test(phone))
      return setAuthError("Số điện thoại chưa đúng (VD: 0901234567)");
    if (!EMAIL_REGEX.test(email)) return setAuthError("Email chưa đúng định dạng");
    if (authForm.password.length < 6)
      return setAuthError("Mật khẩu cần ít nhất 6 ký tự");
    if (authForm.password !== authForm.confirm)
      return setAuthError("Mật khẩu nhập lại chưa khớp");

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password: authForm.password,
        options: {
          data: { full_name: name, phone },
        },
      });

      if (error) throw error;
      if (!data.user) throw new Error("Supabase không trả về thông tin tài khoản.");
      if (!data.session) {
        setEmailCodePending(true);
        setAuthVerificationCode("");
        setAuthForm((old) => ({ ...old, password: "", confirm: "" }));
        setAuthNotice(`Mã xác nhận đã gửi tới ${email}. Nhập mã 6 số để tiếp tục.`);
        return;
      }

      await finishAuthWithProfile(supabase, data.user);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Không thể tạo tài khoản."));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifySignupCode = async () => {
    const email = authForm.email.trim().toLowerCase();
    const token = authVerificationCode.trim();
    if (!/^\d{6}$/.test(token)) {
      setAuthError("Vui lòng nhập mã xác nhận gồm 6 chữ số.");
      return;
    }

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: "signup",
      });
      if (error) throw error;
      if (!data.user || !data.session) {
        throw new Error("Xác nhận thành công nhưng chưa tạo được phiên đăng nhập.");
      }
      await finishAuthWithProfile(supabase, data.user);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Không thể xác nhận email."));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendSignupCode = async () => {
    const email = authForm.email.trim().toLowerCase();
    if (!email) return setAuthError("Không tìm thấy email để gửi lại mã.");

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.resend({
        type: "signup",
        email,
      });
      if (error) throw error;
      setAuthNotice(`Mã xác nhận mới đã được gửi tới ${email}.`);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Không thể gửi lại mã xác nhận."));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async () => {
    const email = authForm.email.trim().toLowerCase();
    if (!email || !authForm.password)
      return setAuthError("Vui lòng nhập email và mật khẩu");

    setAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: authForm.password,
      });
      if (error) throw error;
      if (!data.user) throw new Error("Đăng nhập thành công nhưng không nhận được tài khoản.");
      await finishAuthWithProfile(supabase, data.user);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Không thể đăng nhập."));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut();
      if (error) throw error;
      setUser(null);
      setCheckoutOpen(false);
      setLastOrder(null);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Không thể đăng xuất."));
    }
  };

  // ---------- Thông tin giao hàng ----------
  const openCheckout = (u: SessionUser) => {
    setShipForm(u.address ?? { ...emptyAddress, fullName: u.name, phone: u.phone });
    setShipErrors({});
    setCheckoutOpen(true);
  };

  // Bấm "ĐẶT HÀNG": chưa đăng nhập thì yêu cầu đăng nhập trước
  const startCheckout = () => {
    if (cart.length === 0 || overBudget) return;
    if (databaseStatus !== "ready") {
      setCheckoutError("Database chưa sẵn sàng; hiện không thể đặt hàng.");
      return;
    }
    if (!user) {
      setPendingCheckout(true);
      openAuth("login");
      return;
    }
    openCheckout(user);
  };

  const setShip = (key: keyof Address, value: string) => {
    setShipForm((old) => ({ ...old, [key]: value }));
    setShipErrors((old) => ({ ...old, [key]: undefined }));
  };

  const confirmOrder = async () => {
    setCheckoutError("");
    const errors: Partial<Record<keyof Address, string>> = {};
    const phone = shipForm.phone.replace(/\s/g, "");
    if (shipForm.fullName.trim().length < 2) errors.fullName = "Vui lòng nhập họ tên người nhận";
    if (!PHONE_REGEX.test(phone)) errors.phone = "Số điện thoại chưa đúng (VD: 0901234567)";
    if (!shipForm.province.trim()) errors.province = "Vui lòng nhập tỉnh / thành phố";
    if (!shipForm.ward.trim()) errors.ward = "Vui lòng nhập phường / xã";
    if (shipForm.street.trim().length < 3) errors.street = "Vui lòng nhập số nhà và tên đường";
    setShipErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const address: Address = {
      fullName: shipForm.fullName.trim(),
      phone,
      province: shipForm.province.trim(),
      district: shipForm.district.trim(),
      ward: shipForm.ward.trim(),
      street: shipForm.street.trim(),
      note: shipForm.note.trim(),
    };

    await placeOrder(address);
  };

  // Ô nhập cho form giao hàng
  const shipField = (
    label: string,
    key: keyof Address,
    placeholder: string,
    options?: { type?: string; wide?: boolean; required?: boolean }
  ) => (
    <div className={`sb-field ${options?.wide ? "wide" : ""}`}>
      <label>
        {label}
        {options?.required !== false && <span className="sb-req"> *</span>}
      </label>
      <input
        className="sb-input sb-full"
        type={options?.type ?? "text"}
        value={shipForm[key]}
        onChange={(e) => setShip(key, e.target.value)}
        placeholder={placeholder}
      />
      {shipErrors[key] && <div className="sb-note err">{shipErrors[key]}</div>}
    </div>
  );

  // ---------- Đặt hàng ----------
  const placeOrder = async (address: Address) => {
    if (cart.length === 0 || overBudget || !user) return;

    setCheckoutBusy(true);
    setCheckoutError("");
    try {
      const supabase = getSupabaseBrowserClient();

      if (saveAddress) {
        const { error: profileError } = await supabase
          .from("profiles")
          .update({ full_name: address.fullName, phone: address.phone })
          .eq("id", user.id);
        if (profileError) throw profileError;

        const { error: clearDefaultError } = await supabase
          .from("addresses")
          .update({ is_default: false })
          .eq("user_id", user.id);
        if (clearDefaultError) throw clearDefaultError;

        const { error: addressError } = await supabase.from("addresses").insert({
          user_id: user.id,
          full_name: address.fullName,
          phone: address.phone,
          province: address.province,
          district: address.district,
          ward: address.ward,
          street: address.street,
          note: address.note,
          is_default: true,
        });
        if (addressError) throw addressError;

        setUser({ ...user, name: address.fullName, phone: address.phone, address });
      }

      const { data: placedOrder, error: orderError } = await supabase.rpc("place_order", {
        p_items: cart.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
        })),
        p_voucher_code: appliedCode || null,
        p_address: address,
      });
      if (orderError) throw orderError;
      if (!placedOrder?.order_code || typeof placedOrder.total !== "number") {
        throw new Error("Database trả về thông tin đơn hàng không hợp lệ.");
      }

      setCatalog((currentCatalog) =>
        currentCatalog.map((product) => {
          const item = cart.find((cartItem) => cartItem.productId === product.id);
          return item ? { ...product, stock: product.stock - item.quantity } : product;
        })
      );
      setLastOrder({
        code: placedOrder.order_code,
        total: placedOrder.total,
        itemCount: totalItems,
        address,
      });
      setCart([]);
      setAppliedCode("");
      setVoucherInput("");
      setOrderDone(true);
      setCheckoutOpen(false);
    } catch (error) {
      setCheckoutError(getErrorMessage(error, "Không thể tạo đơn hàng."));
    } finally {
      setCheckoutBusy(false);
    }
  };

  // ---------- Chat ----------
  const buildChatContext = () => {
    const cartSummary = cart
      .map((item) => {
        const product = catalog.find((entry) => entry.id === item.productId);
        return product
          ? `${product.name} x${item.quantity} (${formatPrice(product.price)} mỗi món)`
          : null;
      })
      .filter((item): item is string => item !== null);

    return [
      `Ngân sách: ${budget === undefined ? "không giới hạn" : formatPrice(budget)}.`,
      `Giỏ hàng: ${cartSummary.length > 0 ? cartSummary.join(", ") : "đang trống"}.`,
      `Tiền hàng ${formatPrice(order.subtotal)}, phí giao hàng ${formatPrice(order.shippingFee)}, giảm giá ${formatPrice(order.discount)}, tổng thanh toán ${formatPrice(order.total)}.`,
      `Voucher đang áp dụng: ${appliedVoucher?.code ?? "không có"}.`,
      `Sản phẩm đang bán: ${catalog
        .map(
          (product) =>
            `${product.name} | ${product.category} | ${formatPrice(product.price)} | tồn kho ${product.stock}`
        )
        .join("; ")}`,
    ].join("\n");
  };

  const sendMessage = async () => {
    const userMessage = message.trim();
    if (!userMessage || chatLoading) return;

    const history = [...messages, { role: "user" as const, text: userMessage }].slice(-12);
    setMessages(history);
    setMessage("");
    setChatLoading(true);
    setChatError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context: buildChatContext(),
          messages: history.map((item) => ({
            role: item.role === "ai" ? "assistant" : "user",
            content: item.text,
          })),
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("Máy chủ trả về dữ liệu không đọc được.");
      }

      if (!isRecord(payload)) {
        throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
      }
      if (!response.ok) {
        throw new Error(
          typeof payload.error === "string"
            ? payload.error
            : "Không thể kết nối trợ lý AI."
        );
      }
      const reply = payload.reply;
      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error("Trợ lý AI chưa tạo được câu trả lời.");
      }

      setMessages((old) => [...old, { role: "ai", text: reply.trim() }]);
    } catch (error) {
      setChatError(getErrorMessage(error, "Không thể kết nối trợ lý AI."));
    } finally {
      setChatLoading(false);
    }
  };

  // Chỉ gợi ý sản phẩm vừa túi tiền (nếu đã nhập ngân sách)
  const suggested = budgetActive
    ? catalog.filter((p) => canAfford(p, budget!))
    : catalog;
  const hiddenCount = catalog.length - suggested.length;
  const visibleProducts =
    category === "Tất cả"
      ? suggested
      : suggested.filter((p) => p.category === category);

  return (
    <div className="sb-page">
      <style>{`
        * { box-sizing: border-box; }

        /* Nút, ô nhập, ô chọn mặc định KHÔNG kế thừa font của trang: ép kế thừa để cả web dùng chung một font */
        .sb-page button,
        .sb-page input,
        .sb-page textarea,
        .sb-page select {
          font-family: inherit;
        }

        .sb-page {
          min-height: 100vh;
          background: #f7f4f8;
          color: #292333;
          font-family: var(--font-sb), "Be Vietnam Pro", "Segoe UI", Arial, sans-serif;
          padding-bottom: 35px;
        }

        .sb-header {
          background: linear-gradient(110deg,#a50080,#e6008d,#fa399d);
          color: white;
          padding: 17px 6%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px 16px;
          box-shadow: 0 4px 15px #d9008930;
        }

        .sb-logo {
          font-size: 27px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .sb-logo span { color: #ffe4f4; }

        .sb-subtitle {
          font-size: 12px;
          margin-top: 5px;
          color: #ffe1f2;
        }

        .sb-user {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sb-avatar {
          background: white;
          color: #e6008d;
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          font-size: 23px;
        }

        .sb-container {
          max-width: 1350px;
          margin: 25px auto;
          padding: 0 22px;
        }

        .sb-wallet {
          background: linear-gradient(115deg,#b00083,#e6008d,#ff559d);
          color: white;
          padding: 28px;
          border-radius: 23px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 10px 25px #e6008d30;
          gap: 20px;
          position: relative;
          overflow: hidden;
        }

        .sb-wallet h2 {
          font-size: 27px;
          margin: 12px 0;
        }

        .sb-wallet-label {
          font-size: 12px;
          letter-spacing: 2px;
          color: #ffe0f0;
        }

        .sb-total {
          font-size: 29px;
          font-weight: 900;
        }

        .sb-wallet-right {
          background: #ffffff22;
          border: 1px solid #ffffff55;
          border-radius: 18px;
          padding: 20px 30px;
          min-width: 190px;
          backdrop-filter: blur(8px);
        }

        .sb-wallet-right strong {
          font-size: 36px;
          display: block;
          margin-top: 8px;
        }

        .sb-services {
          background: white;
          border-radius: 20px;
          padding: 22px;
          margin: 22px 0;
          box-shadow: 0 3px 15px #00000008;
        }

        .sb-services h3 {
          margin: 0 0 20px;
          font-size: 17px;
        }

        .sb-service-grid {
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 12px;
        }

        .sb-service {
          text-align: center;
          font-size: 13px;
          font-weight: 700;
        }

        .sb-service-icon {
          width: 60px;
          height: 60px;
          border-radius: 18px;
          background: #fff0f8;
          margin: 0 auto 9px;
          display: grid;
          place-items: center;
          font-size: 28px;
        }

        .sb-section-title {
          margin: 25px 0 17px;
          font-size: 23px;
          font-weight: 900;
        }

        .sb-layout {
          display: grid;
          grid-template-columns: 0.9fr 1.3fr;
          gap: 22px;
          align-items: start;
        }

        .sb-panel {
          background: white;
          border-radius: 21px;
          padding: 21px;
          box-shadow: 0 3px 15px #00000008;
        }

        .sb-panel-title {
          font-size: 19px;
          font-weight: 800;
          margin: 0 0 17px;
        }

        .sb-chat {
          height: 430px;
          overflow-y: auto;
          background: #fff8fc;
          border-radius: 15px;
          padding: 15px;
          border: 1px solid #ffe4f2;
        }

        .sb-message {
          display: flex;
          margin-bottom: 14px;
        }

        .sb-message.user { justify-content: flex-end; }

        .sb-bubble {
          padding: 12px 15px;
          border-radius: 17px;
          background: white;
          border: 1px solid #f5d9e9;
          max-width: 85%;
          font-size: 14px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .sb-message.user .sb-bubble {
          background: #e6008d;
          color: white;
          border: none;
        }

        .sb-chat-input {
          display: flex;
          gap: 9px;
          margin-top: 15px;
        }

        .sb-chat-input input {
          flex: 1;
          min-width: 0;
          border: 1px solid #eee;
          background: #fafafa;
          border-radius: 30px;
          padding: 13px 16px;
          outline: none;
          font-size: 14px;
        }

        .sb-chat-input input:focus {
          border-color: #e6008d;
        }

        .sb-chat-error {
          color: #b42336;
          font-size: 13px;
          margin-top: 10px;
        }

        .sb-button {
          border: none;
          background: #e6008d;
          color: white;
          padding: 12px 19px;
          border-radius: 25px;
          font-weight: 800;
          cursor: pointer;
        }

        .sb-button:hover { background: #bd0074; }
        .sb-button:disabled { opacity: 0.55; cursor: not-allowed; }

        /* ----- Bộ lọc loại hàng ----- */
        .sb-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 16px;
        }

        .sb-chip {
          border: 1px solid #f0d3e5;
          background: white;
          color: #7a5069;
          padding: 7px 14px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .sb-chip:hover { background: #fff0f8; }

        .sb-chip.active {
          background: #e6008d;
          border-color: #e6008d;
          color: white;
        }

        .sb-products-scroll {
          max-height: 640px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .sb-products {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 15px;
        }

        .sb-product {
          border: 1px solid #f0eaf0;
          border-radius: 17px;
          padding: 14px;
          transition: 0.2s;
        }

        .sb-product:hover {
          border-color: #ee83be;
          box-shadow: 0 5px 15px #e6008d18;
          transform: translateY(-2px);
        }

        .sb-product-image {
          height: 125px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#fff0f8,#f6f0ff);
          border-radius: 13px;
          font-size: 55px;
          margin-bottom: 13px;
        }

        .sb-product h3 {
          font-size: 15px;
          margin: 0 0 8px;
        }

        .sb-description {
          color: #888;
          font-size: 12px;
          margin-bottom: 6px;
        }

        .sb-stock {
          font-size: 12px;
          color: #888;
          margin-bottom: 10px;
        }

        .sb-stock.out {
          color: #e53958;
          font-weight: 800;
        }

        .sb-price {
          color: #e6008d;
          font-size: 17px;
          font-weight: 900;
          margin-bottom: 13px;
        }

        .sb-add {
          width: 100%;
          background: #e6008d;
          color: white;
          border: none;
          border-radius: 11px;
          padding: 12px 5px;
          cursor: pointer;
          font-weight: 800;
        }

        .sb-add:hover { background: #bd0074; }

        .sb-add:disabled {
          background: #ddd;
          color: #888;
          cursor: not-allowed;
        }

        .sb-cart { margin-top: 22px; }

        .sb-cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 17px;
        }

        .sb-delete-all {
          color: #e53958;
          background: #fff0f1;
          border: 1px solid #ffd6dc;
          border-radius: 10px;
          padding: 9px 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .sb-success {
          background: #e8f8ee;
          color: #1c7a42;
          border: 1px solid #bfe8cf;
          border-radius: 13px;
          padding: 12px 14px;
          font-weight: 800;
          margin-bottom: 15px;
          font-size: 14px;
        }

        .sb-empty {
          text-align: center;
          padding: 32px 10px;
          background: #fff8fc;
          border-radius: 15px;
          color: #999;
        }

        .sb-empty-icon { font-size: 42px; margin-bottom: 10px; }

        .sb-cart-item {
          border: 1px solid #eee;
          border-radius: 15px;
          padding: 14px;
          margin-bottom: 12px;
        }

        .sb-cart-top {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .sb-cart-image {
          width: 55px;
          height: 55px;
          border-radius: 12px;
          background: #fff0f8;
          display: grid;
          place-items: center;
          font-size: 30px;
          flex-shrink: 0;
        }

        .sb-cart-info { flex: 1; min-width: 0; }
        .sb-cart-info strong { font-size: 14px; }

        .sb-remove {
          border: none;
          color: #e53958;
          background: #fff0f1;
          padding: 9px 10px;
          border-radius: 9px;
          cursor: pointer;
          font-weight: 700;
        }

        .sb-cart-bottom {
          border-top: 1px solid #f0f0f0;
          margin-top: 12px;
          padding-top: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .sb-quantity {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .sb-quantity button {
          width: 31px;
          height: 31px;
          border: none;
          border-radius: 9px;
          background: #fff0f8;
          color: #e6008d;
          font-weight: 900;
          cursor: pointer;
        }

        .sb-quantity button:disabled {
          background: #f1f1f1;
          color: #bbb;
          cursor: not-allowed;
        }

        .sb-max {
          font-size: 11px;
          color: #e08a00;
        }

        .sb-line-total { font-weight: 900; }

        /* ----- Voucher & ngân sách ----- */
        .sb-extras {
          border-top: 1px dashed #ddd;
          margin-top: 18px;
          padding-top: 18px;
        }

        .sb-field { margin-bottom: 16px; }

        .sb-field label {
          display: block;
          font-size: 13px;
          font-weight: 800;
          margin-bottom: 7px;
        }

        .sb-input-row {
          display: flex;
          gap: 8px;
        }

        .sb-input {
          flex: 1;
          min-width: 0;
          border: 1px solid #eee;
          background: #fafafa;
          border-radius: 12px;
          padding: 11px 14px;
          outline: none;
          font-size: 14px;
        }

        .sb-input:focus { border-color: #e6008d; }

        .sb-small-btn {
          border: none;
          background: #e6008d;
          color: white;
          padding: 0 16px;
          border-radius: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .sb-small-btn:hover { background: #bd0074; }

        .sb-small-btn.gray {
          background: #f1ecf0;
          color: #555;
        }

        .sb-note {
          font-size: 12px;
          margin-top: 6px;
        }

        .sb-note.ok { color: #1c7a42; }
        .sb-note.warn { color: #e08a00; }
        .sb-note.err { color: #e53958; }

        .sb-payment {
          border-top: 1px dashed #ddd;
          margin-top: 18px;
          padding-top: 18px;
        }

        .sb-summary-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 14px;
          color: #555;
          margin-bottom: 9px;
        }

        .sb-summary-row small { color: #aaa; }
        .sb-summary-row.discount { color: #1c7a42; font-weight: 700; }

        .sb-payment-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin: 14px 0 16px;
          padding-top: 14px;
          border-top: 1px solid #f0f0f0;
        }

        .sb-payment-total {
          font-size: 24px;
          font-weight: 900;
          color: #e6008d;
        }

        .sb-checkout {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 13px;
          color: white;
          background: linear-gradient(100deg,#b00083,#e6008d,#fa399d);
          font-weight: 900;
          font-size: 15px;
          cursor: pointer;
        }

        .sb-checkout:disabled {
          background: #ccc;
          cursor: not-allowed;
        }

        .sb-footer {
          text-align: center;
          color: #999;
          padding: 30px 10px;
          font-size: 12px;
        }

        /* ----- Ngân sách (bước 1) ----- */
        .sb-budget {
          background: white;
          border-radius: 21px;
          padding: 24px;
          margin-bottom: 22px;
          border: 2px solid #ffd0ea;
          box-shadow: 0 6px 20px #e6008d14;
        }

        .sb-budget-title { margin: 0 0 6px; font-size: 22px; font-weight: 900; }
        .sb-budget-desc { margin: 0 0 16px; color: #777; font-size: 14px; }
        .sb-budget-input { font-size: 17px; font-weight: 700; padding: 14px 16px; }
        .sb-budget-btn { padding: 0 24px; font-size: 15px; }
        .sb-presets { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }

        .sb-budget-status { margin-top: 16px; }

        .sb-budget-bar {
          height: 10px;
          background: #f6e8f0;
          border-radius: 10px;
          overflow: hidden;
        }

        .sb-budget-fill {
          height: 100%;
          background: linear-gradient(90deg,#e6008d,#fa399d);
          border-radius: 10px;
          transition: width 0.3s;
        }

        .sb-budget-fill.over { background: #e53958; }

        .sb-budget-line {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 8px;
          font-size: 14px;
          color: #555;
        }

        .sb-link {
          border: none;
          background: none;
          color: #a50080;
          font-size: 13px;
          font-weight: 700;
          text-decoration: underline;
          cursor: pointer;
          padding: 0;
          margin-top: 12px;
        }

        /* ----- Danh sách voucher ----- */
        .sb-best-btn {
          width: 100%;
          border: 1px dashed #e6008d;
          background: #fff0f8;
          color: #a50080;
          border-radius: 12px;
          padding: 11px 14px;
          font-weight: 800;
          cursor: pointer;
          margin-bottom: 10px;
          text-align: left;
        }

        .sb-best-btn:hover { background: #ffe0f1; }

        .sb-voucher-list { display: flex; flex-direction: column; gap: 9px; }

        .sb-voucher {
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #f0d3e5;
          border-radius: 14px;
          padding: 10px 12px;
        }

        .sb-voucher.on { border-color: #e6008d; background: #fff8fc; }
        .sb-voucher.off { opacity: 0.6; }

        .sb-voucher-badge {
          flex-shrink: 0;
          min-width: 62px;
          text-align: center;
          padding: 10px 6px;
          border-radius: 10px;
          font-weight: 900;
          font-size: 15px;
          color: white;
        }

        .sb-voucher-badge.percent { background: linear-gradient(135deg,#e6008d,#fa399d); }
        .sb-voucher-badge.fixed { background: linear-gradient(135deg,#7a3cff,#a778ff); }

        .sb-voucher-info { flex: 1; min-width: 0; font-size: 13px; }
        .sb-voucher-desc { color: #777; font-size: 12px; margin-top: 2px; }
        .sb-voucher .sb-small-btn { padding: 9px 14px; flex-shrink: 0; }

        .sb-small-btn:disabled {
          background: #ddd;
          color: #888;
          cursor: not-allowed;
        }


        /* ----- Đăng nhập / giao hàng ----- */
        .sb-auth-actions { display: flex; align-items: center; gap: 8px; }

        .sb-auth-btn {
          border: 1px solid #ffffff90;
          background: transparent;
          color: white;
          padding: 8px 14px;
          border-radius: 11px;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
        }

        .sb-auth-btn:hover { background: #ffffff25; }
        .sb-auth-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        a.sb-auth-btn {
          display: inline-block;
          text-decoration: none;
        }

        .sb-auth-btn.solid {
          background: white;
          color: #c4007a;
          border-color: white;
        }

        .sb-auth-btn.solid:hover { background: #ffe4f4; }

        .sb-avatar-letter {
          font-size: 19px;
          font-weight: 900;
        }

        .sb-modal-overlay {
          position: fixed;
          inset: 0;
          background: #1d0d1acc;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 5vh 14px;
          overflow-y: auto;
          z-index: 100;
        }

        .sb-modal {
          background: white;
          width: 100%;
          max-width: 440px;
          border-radius: 21px;
          padding: 26px;
          box-shadow: 0 20px 60px #0004;
        }

        .sb-modal.wide { max-width: 640px; }

        .sb-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
        }

        .sb-modal-head h2 { margin: 0; font-size: 21px; }

        .sb-modal-sub {
          margin: 5px 0 0;
          font-size: 13px;
          color: #777;
          line-height: 1.5;
        }

        .sb-modal-close {
          border: none;
          background: #f1ecf0;
          color: #555;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          font-size: 18px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .sb-full { width: 100%; }

        .sb-req { color: #e53958; }

        .sb-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          column-gap: 14px;
        }

        .sb-form-grid .sb-field.wide { grid-column: 1 / -1; }

        .sb-check {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
          margin: 4px 0 16px;
          cursor: pointer;
        }

        .sb-check input { accent-color: #e6008d; width: 16px; height: 16px; }

        .sb-modal-total {
          background: #fff4fa;
          border: 1px solid #ffd3ec;
          border-radius: 14px;
          padding: 13px 15px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        .sb-modal-total .row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #555;
        }

        .sb-modal-total .row.main {
          margin-top: 8px;
          padding-top: 8px;
          border-top: 1px dashed #ffbfe3;
          color: #292333;
          font-weight: 900;
        }

        .sb-modal-total .row.main span:last-child {
          color: #e6008d;
          font-size: 18px;
        }

        .sb-auth-switch {
          text-align: center;
          font-size: 13px;
          color: #666;
          margin-top: 14px;
        }

        .sb-link-btn {
          border: none;
          background: none;
          color: #e6008d;
          font-weight: 800;
          cursor: pointer;
          font-size: 13px;
          padding: 0;
        }

        .sb-demo-note {
          font-size: 11px;
          color: #999;
          text-align: center;
          margin-top: 12px;
          line-height: 1.5;
        }

        .sb-success small {
          display: block;
          font-weight: 500;
          margin-top: 5px;
          line-height: 1.5;
        }

        @media(max-width:600px) {
          .sb-form-grid { grid-template-columns: 1fr; }
          .sb-modal { padding: 20px; }
          .sb-user { gap: 8px; }
          .sb-user-name { display: none; }
        }

        @media(max-width:850px) {
          .sb-layout { grid-template-columns: 1fr; }
          .sb-wallet { padding: 22px; }
        }

        @media(max-width:500px) {
          .sb-container { padding: 0 12px; }
          .sb-header { padding: 14px; }
          .sb-logo { font-size: 22px; }
          .sb-wallet { flex-direction: column; align-items: stretch; }
          .sb-wallet h2 { font-size: 22px; }
          .sb-wallet-right { min-width: 0; }
          .sb-products { grid-template-columns: 1fr; }
          .sb-panel { padding: 14px; }
          .sb-cart-bottom { gap: 8px; }
          .sb-payment-total { font-size: 19px; }
        }
      `}</style>

      {/* HEADER */}
      <header className="sb-header">
        <div>
          <div className="sb-logo">
            💗 SmartBuy<span> AI</span>
          </div>
          <div className="sb-subtitle">TRỢ LÝ MUA SẮM THÔNG MINH</div>
        </div>

        <div className="sb-user">
          <Link href="/" className="sb-auth-btn">
            📖 Hướng dẫn
          </Link>
          {!authReady ? null : user ? (
            <>
              <div className="sb-user-name">
                <div style={{ fontSize: 12, color: "#ffe0f0" }}>Xin chào!</div>
                <strong>{user.name}</strong>
              </div>
              <div className="sb-avatar" title={user.email}>
                <span className="sb-avatar-letter">
                  {user.name.trim().charAt(0).toUpperCase()}
                </span>
              </div>
              <button className="sb-auth-btn" onClick={handleLogout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <div className="sb-auth-actions">
              <button
                className="sb-auth-btn"
                disabled={!isSupabaseConfigured}
                onClick={() => openAuth("login")}
              >
                Đăng nhập
              </button>
              <Link className="sb-auth-btn solid" href="/dang-ky">
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </header>

      {databaseStatus !== "ready" && (
        <div
          role={databaseStatus === "error" ? "alert" : "status"}
          style={{
            maxWidth: 1180,
            margin: "12px auto",
            padding: "12px 16px",
            borderRadius: 12,
            background: databaseStatus === "error" ? "#fff0f1" : "#fff8e8",
            color: "#5b3b22",
            fontSize: 14,
          }}
        >
          {databaseStatus === "loading"
            ? "Đang kết nối database SmartBuy..."
            : databaseStatus === "missing"
            ? "Chưa cấu hình Supabase. Đang hiển thị dữ liệu mẫu; đăng nhập và đặt hàng sẽ hoạt động sau khi kết nối database."
            : `Không thể tải dữ liệu từ Supabase: ${databaseError}. Đang hiển thị dữ liệu mẫu; bạn vẫn có thể đăng nhập, còn đặt hàng sẽ hoạt động khi database được cấu hình đầy đủ.`}
        </div>
      )}

      <main className="sb-container">
        {/* BƯỚC 1: NGÂN SÁCH */}
        <section className="sb-budget">
          <h2 className="sb-budget-title">💰 Bạn muốn chi bao nhiêu hôm nay?</h2>
          <p className="sb-budget-desc">
            Nhập ngân sách để SmartBuy AI lọc ra những sản phẩm vừa túi tiền
            (đã tính phí ship và voucher). Không nhập thì bạn vẫn xem được toàn
            bộ sản phẩm trong kho.
          </p>

          <div className="sb-input-row">
            <input
              className="sb-input sb-budget-input"
              type="number"
              min={0}
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmBudget();
              }}
              placeholder="VD: 200000"
            />
            <button className="sb-small-btn sb-budget-btn" onClick={() => confirmBudget()}>
              {budgetActive ? "Cập nhật" : "Gợi ý sản phẩm"}
            </button>
          </div>

          <div className="sb-presets">
            {BUDGET_PRESETS.map((v) => (
              <button
                key={v}
                className={`sb-chip ${budget === v ? "active" : ""}`}
                onClick={() => confirmBudget(v)}
              >
                {formatPrice(v)}
              </button>
            ))}
          </div>

          {budgetError && <div className="sb-note err">{budgetError}</div>}

          {budgetActive ? (
            <div className="sb-budget-status">
              <div className="sb-budget-bar">
                <div
                  className={`sb-budget-fill ${overBudget ? "over" : ""}`}
                  style={{ width: `${budgetUsedPercent}%` }}
                />
              </div>
              <div className="sb-budget-line">
                <span>
                  Ngân sách <strong>{formatPrice(budget!)}</strong> · Đã dùng{" "}
                  <strong>{formatPrice(order.total)}</strong>
                </span>
                <span className={overBudget ? "sb-note err" : "sb-note ok"}>
                  {overBudget
                    ? `Vượt ${formatPrice(order.budget!.overBy)}`
                    : `Còn ${formatPrice(order.budget!.remaining)}`}
                </span>
              </div>
              <button className="sb-link" onClick={clearBudget}>
                Bỏ giới hạn ngân sách
              </button>
            </div>
          ) : null}
        </section>

        {/* THẺ VÍ */}
        <section className="sb-wallet">
          <div>
            <div className="sb-wallet-label">SMARTBUY DIGITAL WALLET</div>
            <h2>Chào mừng bạn đến với SmartBuy!</h2>
            <p style={{ color: "#ffe0f0" }}>
              Mua thực phẩm thông minh - Tiện lợi mỗi ngày 💗
            </p>
            <div style={{ marginTop: 25 }}>
              <div style={{ fontSize: 13, color: "#ffe0f0" }}>
                Tổng thanh toán (đã gồm ship và voucher)
              </div>
              <div className="sb-total">{formatPrice(order.total)}</div>
            </div>
          </div>

          <div className="sb-wallet-right">
            <div style={{ fontSize: 13 }}>SẢN PHẨM ĐÃ CHỌN</div>
            <strong>{totalItems}</strong>
            <div style={{ marginTop: 8, fontSize: 13 }}>
              🛍️ Sản phẩm trong giỏ hàng
            </div>
          </div>
        </section>

        {/* DỊCH VỤ */}
        <section className="sb-services">
          <h3>Khám phá dịch vụ</h3>
          <div className="sb-service-grid">
            {[
              ["🛍️", "Mua sắm"],
              ["🤖", "AI tư vấn"],
              ["🎁", "Ưu đãi"],
              ["🛒", "Giỏ hàng"],
            ].map(([icon, label]) => (
              <div className="sb-service" key={label}>
                <div className="sb-service-icon">{icon}</div>
                {label}
              </div>
            ))}
          </div>
        </section>

        <h2 className="sb-section-title">Khám phá SmartBuy 💗</h2>

        <div className="sb-layout">
          {/* CHAT AI */}
          <section className="sb-panel">
            <h2 className="sb-panel-title">🤖 Trợ lý SmartBuy AI</h2>

            <div className="sb-chat">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`sb-message ${msg.role === "user" ? "user" : ""}`}
                >
                  <div className="sb-bubble">{msg.text}</div>
                </div>
              ))}
              {chatLoading && (
                <div className="sb-message" role="status">
                  <div className="sb-bubble">SmartBuy AI đang soạn câu trả lời...</div>
                </div>
              )}
            </div>

            {chatError && (
              <div className="sb-chat-error" role="alert">
                {chatError}
              </div>
            )}

            <div className="sb-chat-input">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void sendMessage();
                }}
                placeholder="Hỏi về sản phẩm, voucher, ngân sách..."
              />
              <button
                className="sb-button"
                disabled={!message.trim() || chatLoading}
                onClick={() => void sendMessage()}
              >
                {chatLoading ? "Đang gửi..." : "Gửi ➤"}
              </button>
            </div>
          </section>

          {/* SẢN PHẨM + GIỎ HÀNG */}
          <section>
            <div className="sb-panel">
              <h2 className="sb-panel-title">
                {budgetActive ? "✨ Gợi ý theo ngân sách" : "🛍️ Sản phẩm trong kho"}
              </h2>

              {budgetActive && (
                <div className="sb-note ok" style={{ marginBottom: 12 }}>
                  Có {suggested.length} sản phẩm vừa ngân sách
                  {hiddenCount > 0 && ` · đã ẩn ${hiddenCount} sản phẩm vượt ngân sách`}
                </div>
              )}

              <div className="sb-chips">
                {categories.map((c) => (
                  <button
                    key={c}
                    className={`sb-chip ${category === c ? "active" : ""}`}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="sb-products-scroll">
                {visibleProducts.length === 0 && (
                  <div className="sb-empty">
                    <div className="sb-empty-icon">🔍</div>
                    <strong>Không có sản phẩm phù hợp</strong>
                    <p style={{ fontSize: 13 }}>
                      Thử tăng ngân sách hoặc chọn loại hàng khác nhé.
                    </p>
                  </div>
                )}
                <div className="sb-products">
                  {visibleProducts.map((product) => {
                    const soldOut = product.stock === 0;
                    const maxed = getQty(product.id) >= product.stock;
                    return (
                      <article className="sb-product" key={product.id}>
                        <div className="sb-product-image">
                          {emoji[product.id]}
                        </div>
                        <h3>{product.name}</h3>
                        <div className="sb-description">{product.category}</div>
                        <div className={`sb-stock ${soldOut ? "out" : ""}`}>
                          {soldOut ? "Hết hàng" : `Còn ${product.stock}`}
                        </div>
                        <div className="sb-price">
                          {formatPrice(product.price)}
                        </div>
                        <button
                          className="sb-add"
                          disabled={soldOut || maxed}
                          onClick={() => addToCart(product)}
                        >
                          {soldOut
                            ? "Hết hàng"
                            : maxed
                            ? "Đã thêm tối đa"
                            : "+ Thêm vào giỏ hàng"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* GIỎ HÀNG */}
            <section className="sb-panel sb-cart">
              <div className="sb-cart-header">
                <h2 className="sb-panel-title" style={{ margin: 0 }}>
                  🛒 Giỏ hàng ({totalItems})
                </h2>

                {cart.length > 0 && (
                  <button className="sb-delete-all" onClick={clearCart}>
                    🗑 Xóa tất cả
                  </button>
                )}
              </div>

              {orderDone && (
                <div className="sb-success">
                  ✅ Đặt hàng thành công! Cảm ơn bạn đã mua sắm 💗
                  {lastOrder && (
                    <small>
                      Mã đơn {lastOrder.code} · {lastOrder.itemCount} sản phẩm ·{" "}
                      {formatPrice(lastOrder.total)} (thanh toán khi nhận hàng).
                      <br />
                      Giao tới: {lastOrder.address.fullName} · {lastOrder.address.phone}
                      <br />
                      {formatAddress(lastOrder.address)}
                    </small>
                  )}
                </div>
              )}

              {cart.length === 0 ? (
                <div className="sb-empty">
                  <div className="sb-empty-icon">🛍️</div>
                  <strong>Giỏ hàng đang trống</strong>
                  <p style={{ fontSize: 13 }}>
                    Hãy chọn sản phẩm bạn yêu thích nhé!
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const p = findProduct(item.productId);
                  const atMax = item.quantity >= p.stock;
                  return (
                    <div className="sb-cart-item" key={item.productId}>
                      <div className="sb-cart-top">
                        <div className="sb-cart-image">{emoji[p.id]}</div>

                        <div className="sb-cart-info">
                          <strong>{p.name}</strong>
                          <div
                            style={{
                              color: "#e6008d",
                              marginTop: 5,
                              fontSize: 13,
                            }}
                          >
                            {formatPrice(p.price)}
                          </div>
                        </div>

                        <button
                          className="sb-remove"
                          onClick={() => removeItem(p.id)}
                        >
                          🗑 Xóa
                        </button>
                      </div>

                      <div className="sb-cart-bottom">
                        <div className="sb-quantity">
                          <button onClick={() => decrease(p.id)}>−</button>
                          <strong>{item.quantity}</strong>
                          <button
                            onClick={() => increase(p.id)}
                            disabled={atMax}
                          >
                            +
                          </button>
                          {atMax && <span className="sb-max">Đã đạt tồn kho</span>}
                        </div>

                        <div className="sb-line-total">
                          {formatPrice(p.price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* VOUCHER + NGÂN SÁCH */}
              {cart.length > 0 && (
                <div className="sb-extras">
                  <div className="sb-field">
                    <label>🎟 Mã voucher</label>
                    <div className="sb-input-row">
                      <input
                        className="sb-input"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") applyVoucher();
                        }}
                        placeholder="VD: GIAM10, GIAM30K"
                      />
                      <button className="sb-small-btn" onClick={applyVoucher}>
                        Áp dụng
                      </button>
                      {appliedCode && (
                        <button
                          className="sb-small-btn gray"
                          onClick={removeVoucher}
                        >
                          Bỏ
                        </button>
                      )}
                    </div>
                    {voucherError && (
                      <div className="sb-note err">{voucherError}</div>
                    )}
                    {appliedVoucher && !voucherTooLow && (
                      <div className="sb-note ok">
                        Đã áp dụng mã {appliedVoucher.code}
                      </div>
                    )}
                    {appliedVoucher && voucherTooLow && (
                      <div className="sb-note warn">
                        Mã {appliedVoucher.code} cần đơn tối thiểu{" "}
                        {formatPrice(appliedVoucher.minOrder)}
                      </div>
                    )}
                  </div>

                  <div className="sb-field">
                    <label>🎁 Voucher dành cho bạn</label>

                    {bestV && bestV.code !== appliedCode && (
                      <button
                        className="sb-best-btn"
                        onClick={() => selectVoucher(bestV.code)}
                      >
                        ⭐ Áp mã tốt nhất: {bestV.code} (-
                        {formatPrice(voucherDiscount(bestV, order.subtotal))})
                      </button>
                    )}

                    <div className="sb-voucher-list">
                      {voucherCatalog.map((v) => {
                        const ok = order.subtotal >= v.minOrder;
                        const active = appliedCode === v.code;
                        return (
                          <div
                            key={v.code}
                            className={`sb-voucher ${ok ? "" : "off"} ${active ? "on" : ""}`}
                          >
                            <div className={`sb-voucher-badge ${v.type}`}>
                              {v.type === "percent"
                                ? `-${v.value}%`
                                : `-${v.value / 1000}K`}
                            </div>
                            <div className="sb-voucher-info">
                              <strong>{v.code}</strong>
                              <div className="sb-voucher-desc">{v.description}</div>
                              {ok ? (
                                <div className="sb-note ok">
                                  Tiết kiệm {formatPrice(voucherDiscount(v, order.subtotal))}
                                </div>
                              ) : (
                                <div className="sb-note warn">
                                  Mua thêm {formatPrice(v.minOrder - order.subtotal)} để dùng
                                </div>
                              )}
                            </div>
                            <button
                              className="sb-small-btn"
                              disabled={!ok || active}
                              onClick={() => selectVoucher(v.code)}
                            >
                              {active ? "Đang dùng" : "Dùng"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {order.budget && order.budget.withinBudget && (
                    <div className="sb-note ok">
                      Trong ngân sách, còn dư {formatPrice(order.budget.remaining)}
                    </div>
                  )}
                  {order.budget && !order.budget.withinBudget && (
                    <div className="sb-note err">
                      Vượt ngân sách {formatPrice(order.budget.overBy)}. Hãy bớt sản phẩm
                      hoặc tăng ngân sách ở phía trên.
                    </div>
                  )}
                </div>
              )}

              {/* THANH TOÁN */}
              <div className="sb-payment">
                <div className="sb-summary-row">
                  <span>Tiền hàng</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="sb-summary-row">
                  <span>
                    Phí ship <small>(miễn phí từ 300.000 ₫)</small>
                  </span>
                  <span>{formatPrice(order.shippingFee)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="sb-summary-row discount">
                    <span>Giảm voucher</span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}

                <div className="sb-payment-row">
                  <strong>Tổng thanh toán</strong>
                  <div className="sb-payment-total">
                    {formatPrice(order.total)}
                  </div>
                </div>

                <button
                  className="sb-checkout"
                  disabled={
                    cart.length === 0 ||
                    overBudget ||
                    databaseStatus !== "ready"
                  }
                  onClick={startCheckout}
                >
                  {overBudget
                    ? "VƯỢT NGÂN SÁCH, KHÔNG THỂ ĐẶT"
                    : "ĐẶT HÀNG →"}
                </button>

                <p
                  style={{
                    textAlign: "center",
                    color: "#aaa",
                    fontSize: 11,
                    marginTop: 12,
                  }}
                >
                  🔒 SmartBuy - Mua sắm tiện lợi
                </p>
              </div>
            </section>
          </section>
        </div>

        <footer className="sb-footer">
          <strong style={{ color: "#e6008d", fontSize: 16 }}>
            💗 SmartBuy AI
          </strong>
          <p>Trợ lý mua sắm thông minh - Phiên bản demo</p>
        </footer>
      </main>

      {/* ĐĂNG NHẬP / ĐĂNG KÝ */}
      {authMode && (
        <div className="sb-modal-overlay" onClick={closeAuth}>
          <div
            className="sb-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sb-modal-head">
              <div>
                <h2>
                  {emailCodePending
                    ? "Xác nhận email"
                    : authMode === "login"
                      ? "Đăng nhập"
                      : "Tạo tài khoản"}
                </h2>
                <p className="sb-modal-sub">
                  {emailCodePending
                    ? `Nhập mã 6 số đã gửi tới ${authForm.email.trim().toLowerCase()}.`
                    : pendingCheckout
                    ? "Đăng nhập để tiếp tục đặt hàng. Giỏ hàng của bạn vẫn được giữ nguyên."
                    : authMode === "login"
                      ? "Chào mừng bạn quay lại SmartBuy."
                      : "Đăng ký để lưu địa chỉ và đặt hàng nhanh hơn."}
                </p>
              </div>
              <button className="sb-modal-close" onClick={closeAuth} aria-label="Đóng">
                ×
              </button>
            </div>

            {!emailCodePending && authMode === "register" && (
              <>
                <div className="sb-field">
                  <label>Họ và tên</label>
                  <input
                    className="sb-input sb-full"
                    value={authForm.name}
                    onChange={(e) => setAuthField("name", e.target.value)}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="sb-field">
                  <label>Số điện thoại</label>
                  <input
                    className="sb-input sb-full"
                    type="tel"
                    value={authForm.phone}
                    onChange={(e) => setAuthField("phone", e.target.value)}
                    placeholder="0901234567"
                  />
                </div>
              </>
            )}

            {!emailCodePending && (
              <>
                <div className="sb-field">
                  <label>Email</label>
                  <input
                    className="sb-input sb-full"
                    type="email"
                    value={authForm.email}
                    onChange={(e) => setAuthField("email", e.target.value)}
                    placeholder="ban@email.com"
                  />
                </div>
                <div className="sb-field">
                  <label>Mật khẩu</label>
                  <input
                    className="sb-input sb-full"
                    type="password"
                    value={authForm.password}
                    onChange={(e) => setAuthField("password", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && authMode === "login") handleLogin();
                    }}
                    placeholder="Ít nhất 6 ký tự"
                  />
                </div>
              </>
            )}
            {!emailCodePending && authMode === "register" && (
              <div className="sb-field">
                <label>Nhập lại mật khẩu</label>
                <input
                  className="sb-input sb-full"
                  type="password"
                  value={authForm.confirm}
                  onChange={(e) => setAuthField("confirm", e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRegister();
                  }}
                />
              </div>
            )}

            {emailCodePending && (
              <>
                <div className="sb-field">
                  <label htmlFor="shopping-email-code">Mã xác nhận email</label>
                  <input
                    id="shopping-email-code"
                    className="sb-input sb-full"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={authVerificationCode}
                    onChange={(e) =>
                      setAuthVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleVerifySignupCode();
                    }}
                    placeholder="Nhập mã 6 số"
                  />
                </div>
                <div className="sb-auth-switch">
                  Chưa nhận được mã?{" "}
                  <button
                    className="sb-link-btn"
                    type="button"
                    disabled={authBusy}
                    onClick={handleResendSignupCode}
                  >
                    Gửi lại mã
                  </button>
                  {" · "}
                  <button
                    className="sb-link-btn"
                    type="button"
                    onClick={() => {
                      setEmailCodePending(false);
                      setAuthVerificationCode("");
                      setAuthError("");
                      setAuthNotice("");
                    }}
                  >
                    Sửa thông tin
                  </button>
                </div>
              </>
            )}

            {authNotice && (
              <div className="sb-note ok" role="status" style={{ marginBottom: 12 }}>
                {authNotice}
              </div>
            )}
            {authError && (
              <div className="sb-note err" role="alert" style={{ marginBottom: 12 }}>
                {authError}
              </div>
            )}

            <button
              className="sb-checkout"
              disabled={authBusy}
              onClick={
                emailCodePending
                  ? handleVerifySignupCode
                  : authMode === "login"
                    ? handleLogin
                    : handleRegister
              }
            >
              {authBusy
                ? "Đang xử lý..."
                : emailCodePending
                  ? "Xác nhận mã"
                  : authMode === "login"
                    ? "Đăng nhập"
                    : "Tạo tài khoản"}
            </button>

            {!emailCodePending && <div className="sb-auth-switch">
              {authMode === "login" ? (
                <>
                  Chưa có tài khoản?{" "}
                  <button className="sb-link-btn" onClick={() => openAuth("register")}>
                    Đăng ký
                  </button>
                </>
              ) : (
                <>
                  Đã có tài khoản?{" "}
                  <button className="sb-link-btn" onClick={() => openAuth("login")}>
                    Đăng nhập
                  </button>
                </>
              )}
            </div>}

            {!emailCodePending && (
              <p className="sb-demo-note">
                Tài khoản được quản lý an toàn bởi Supabase Auth; mật khẩu không lưu trong ứng dụng.
              </p>
            )}
          </div>
        </div>
      )}

      {/* THÔNG TIN GIAO HÀNG */}
      {checkoutOpen && (
        <div className="sb-modal-overlay" onClick={() => setCheckoutOpen(false)}>
          <div
            className="sb-modal wide"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sb-modal-head">
              <div>
                <h2>Thông tin giao hàng</h2>
                <p className="sb-modal-sub">
                  Cho SmartBuy biết nơi nhận hàng. Các mục có dấu * là bắt buộc.
                </p>
              </div>
              <button
                className="sb-modal-close"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            <div className="sb-form-grid">
              {shipField("Họ tên người nhận", "fullName", "Nguyễn Văn A")}
              {shipField("Số điện thoại", "phone", "0901234567", { type: "tel" })}
              {shipField("Tỉnh / Thành phố", "province", "VD: TP. Hồ Chí Minh")}
              {shipField("Quận / Huyện", "district", "Nếu có", { required: false })}
              {shipField("Phường / Xã", "ward", "VD: Phường Bến Nghé")}
              {shipField("Số nhà, tên đường", "street", "VD: 12 Nguyễn Huệ", { wide: true })}
              <div className="sb-field wide">
                <label>Ghi chú cho shipper</label>
                <textarea
                  className="sb-input sb-full"
                  rows={2}
                  value={shipForm.note}
                  onChange={(e) => setShip("note", e.target.value)}
                  placeholder="VD: Gọi trước khi giao, giao giờ hành chính..."
                  style={{ resize: "vertical", fontFamily: "inherit" }}
                />
              </div>
            </div>

            <label className="sb-check">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
              />
              Lưu địa chỉ này cho lần mua sau
            </label>

            <div className="sb-modal-total">
              <div className="row">
                <span>Tiền hàng ({totalItems} sản phẩm)</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="row">
                <span>Phí ship</span>
                <span>{formatPrice(order.shippingFee)}</span>
              </div>
              {order.discount > 0 && (
                <div className="row">
                  <span>Giảm voucher</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="row main">
                <span>Tổng thanh toán (khi nhận hàng)</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="sb-note err" role="alert" style={{ marginBottom: 12 }}>
                {checkoutError}
              </div>
            )}

            <button
              className="sb-checkout"
              disabled={checkoutBusy || databaseStatus !== "ready"}
              onClick={confirmOrder}
            >
              {checkoutBusy ? "ĐANG LƯU ĐƠN..." : "XÁC NHẬN ĐẶT HÀNG"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
