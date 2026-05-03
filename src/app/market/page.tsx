"use client";

import { useState } from "react";
import { useWallet } from "@/context/WalletContext";

type StoreGroup = "restoran" | "market" | "kitap";
type ProductTag = "produce" | "snack" | "general";

interface Product {
  id: string;
  name: string;
  emoji: string;
  price: number;
  token: "FOODAID" | "BOOKAID";
  desc: string;
  tag: ProductTag;
}

interface Store {
  id: string;
  name: string;
  logo: string;
  group: StoreGroup;
  accentColor: string;
  accentDim: string;
  products: Product[];
}

const STORES: Store[] = [
  /* ── Restoranlar ───────────────────────────────────────── */
  {
    id: "oncu-doner",
    name: "Öncü Döner",
    logo: "🥙",
    group: "restoran",
    accentColor: "var(--food)",
    accentDim: "var(--food-dim)",
    products: [
      { id: "od1", name: "Karışık Döner", emoji: "🥙", price: 45, token: "FOODAID", desc: "Et + tavuk karışık, bol soğan, domates", tag: "general" },
      { id: "od2", name: "Tombik Dürüm", emoji: "🌯", price: 35, token: "FOODAID", desc: "İnce lavaşta bol etli dürüm", tag: "general" },
      { id: "od3", name: "Döner + Pilav", emoji: "🍚", price: 55, token: "FOODAID", desc: "Döner et yanında tereyağlı pilav", tag: "general" },
      { id: "od4", name: "Mercimek Çorbası", emoji: "🍲", price: 20, token: "FOODAID", desc: "Günlük taze pişirilmiş mercimek", tag: "general" },
      { id: "od5", name: "Ayran", emoji: "🥛", price: 10, token: "FOODAID", desc: "Soğuk ev yapımı ayran", tag: "general" },
      { id: "od6", name: "Tam Menü", emoji: "🍽️", price: 70, token: "FOODAID", desc: "Döner + Çorba + Ayran", tag: "general" },
    ],
  },
  {
    id: "burger-king",
    name: "Burger King",
    logo: "👑",
    group: "restoran",
    accentColor: "var(--food)",
    accentDim: "var(--food-dim)",
    products: [
      { id: "bk1", name: "Whopper", emoji: "🍔", price: 120, token: "FOODAID", desc: "Büyük boy köfteli imzalı burger", tag: "general" },
      { id: "bk2", name: "Cheeseburger", emoji: "🧀", price: 65, token: "FOODAID", desc: "Çift peynirli klasik burger", tag: "general" },
      { id: "bk3", name: "Chicken Royale", emoji: "🐔", price: 95, token: "FOODAID", desc: "Tavuk fileto, marul, mayonez", tag: "general" },
      { id: "bk4", name: "Onion Rings", emoji: "🧅", price: 40, token: "FOODAID", desc: "Çıtır soğan halkaları", tag: "general" },
      { id: "bk5", name: "Uzun Burger", emoji: "🌭", price: 75, token: "FOODAID", desc: "Özel uzun ekmekte özel sos", tag: "general" },
      { id: "bk6", name: "King Menü", emoji: "🍟", price: 150, token: "FOODAID", desc: "Whopper + patates + içecek", tag: "general" },
    ],
  },

  /* ── Marketler ─────────────────────────────────────────── */
  {
    id: "migros",
    name: "Migros",
    logo: "🛒",
    group: "market",
    accentColor: "#f59e0b",
    accentDim: "rgba(245,158,11,0.12)",
    products: [
      { id: "mg1", name: "Domates (1 kg)", emoji: "🍅", price: 28, token: "FOODAID", desc: "Taze kırmızı domates", tag: "produce" },
      { id: "mg2", name: "Brokoli", emoji: "🥦", price: 22, token: "FOODAID", desc: "Taze yeşil brokoli", tag: "produce" },
      { id: "mg3", name: "Elma (1 kg)", emoji: "🍎", price: 32, token: "FOODAID", desc: "Fuji elma, tatlı ve sulu", tag: "produce" },
      { id: "mg4", name: "Muz (1 kg)", emoji: "🍌", price: 38, token: "FOODAID", desc: "Taze ekvador muzu", tag: "produce" },
      { id: "mg5", name: "Havuç (500 g)", emoji: "🥕", price: 15, token: "FOODAID", desc: "Taze kırmızı havuç", tag: "produce" },
      { id: "mg6", name: "Üzüm (500 g)", emoji: "🍇", price: 30, token: "FOODAID", desc: "Çekirdeksiz siyah üzüm", tag: "produce" },
      { id: "mg7", name: "Ülker Çikolata", emoji: "🍫", price: 30, token: "FOODAID", desc: "Sütlü çikolata 80g", tag: "snack" },
      { id: "mg8", name: "Eti Browni", emoji: "🍪", price: 16, token: "FOODAID", desc: "Fudgy kakaolu kek", tag: "snack" },
      { id: "mg9", name: "Lay's Cips", emoji: "🍟", price: 28, token: "FOODAID", desc: "Klasik tuzlu cips 130g", tag: "snack" },
      { id: "mg10", name: "Cappy Meyve Suyu", emoji: "🧃", price: 25, token: "FOODAID", desc: "Portakallı meyve suyu 200ml", tag: "snack" },
      { id: "mg11", name: "Haribo Gummies", emoji: "🐻", price: 22, token: "FOODAID", desc: "Meyveli yumuşak şeker 100g", tag: "snack" },
      { id: "mg12", name: "Coca-Cola 1.5L", emoji: "🥤", price: 32, token: "FOODAID", desc: "Soğuk içecek 1.5 litre", tag: "snack" },
    ],
  },
  {
    id: "a101",
    name: "A101",
    logo: "🏪",
    group: "market",
    accentColor: "#ef4444",
    accentDim: "rgba(239,68,68,0.12)",
    products: [
      { id: "a1", name: "Domates (kg)", emoji: "🍅", price: 22, token: "FOODAID", desc: "Günlük taze domates", tag: "produce" },
      { id: "a2", name: "Patates (2 kg)", emoji: "🥔", price: 20, token: "FOODAID", desc: "Kuru yıkanmış patates", tag: "produce" },
      { id: "a3", name: "Portakal (kg)", emoji: "🍊", price: 24, token: "FOODAID", desc: "Sulu Finike portakalı", tag: "produce" },
      { id: "a4", name: "Soğan (kg)", emoji: "🧅", price: 14, token: "FOODAID", desc: "Kuru kırmızı soğan", tag: "produce" },
      { id: "a5", name: "Salatalık", emoji: "🥒", price: 16, token: "FOODAID", desc: "Taze sera salatalığı", tag: "produce" },
      { id: "a6", name: "Marul", emoji: "🥬", price: 12, token: "FOODAID", desc: "Kıvırcık marul", tag: "produce" },
      { id: "a7", name: "Bisküvi Paketi", emoji: "🍪", price: 10, token: "FOODAID", desc: "Sade bisküvi 130g", tag: "snack" },
      { id: "a8", name: "Gofret", emoji: "🍫", price: 8, token: "FOODAID", desc: "Çikolatalı gofret 36g", tag: "snack" },
      { id: "a9", name: "Cips (büyük)", emoji: "🍟", price: 20, token: "FOODAID", desc: "Ketçaplı cips 110g", tag: "snack" },
      { id: "a10", name: "Meyve Suyu (1L)", emoji: "🧃", price: 18, token: "FOODAID", desc: "Karışık meyve suyu", tag: "snack" },
      { id: "a11", name: "Draje Şeker", emoji: "🍬", price: 12, token: "FOODAID", desc: "Renkli şeker dragesi 100g", tag: "snack" },
      { id: "a12", name: "Leblebi", emoji: "🫘", price: 15, token: "FOODAID", desc: "Tuzlu sarı leblebi 100g", tag: "snack" },
    ],
  },
  {
    id: "bim",
    name: "BİM",
    logo: "🔵",
    group: "market",
    accentColor: "#3b82f6",
    accentDim: "rgba(59,130,246,0.12)",
    products: [
      { id: "bi1", name: "Elma (kg)", emoji: "🍎", price: 20, token: "FOODAID", desc: "Dost Elma — taze Golden", tag: "produce" },
      { id: "bi2", name: "Limon (500 g)", emoji: "🍋", price: 14, token: "FOODAID", desc: "Taze İzmir limonu", tag: "produce" },
      { id: "bi3", name: "Ispanak (250 g)", emoji: "🥬", price: 10, token: "FOODAID", desc: "Taze kök ıspanak", tag: "produce" },
      { id: "bi4", name: "Şeftali (kg)", emoji: "🍑", price: 26, token: "FOODAID", desc: "Taze Bursa şeftalisi", tag: "produce" },
      { id: "bi5", name: "Salatalık (kg)", emoji: "🥒", price: 14, token: "FOODAID", desc: "Sera salatalığı", tag: "produce" },
      { id: "bi6", name: "Sarımsak", emoji: "🧄", price: 10, token: "FOODAID", desc: "Kuru sarımsak 250g", tag: "produce" },
      { id: "bi7", name: "Dost Bisküvi", emoji: "🍪", price: 9, token: "FOODAID", desc: "Dost marka sade bisküvi", tag: "snack" },
      { id: "bi8", name: "Dost Çikolata", emoji: "🍫", price: 16, token: "FOODAID", desc: "Dost sütlü çikolata 80g", tag: "snack" },
      { id: "bi9", name: "Dost Cips", emoji: "🍟", price: 14, token: "FOODAID", desc: "Dost tuzlu cips 80g", tag: "snack" },
      { id: "bi10", name: "Dost Meyve Suyu", emoji: "🧃", price: 18, token: "FOODAID", desc: "Dost şeftali suyu 1L", tag: "snack" },
      { id: "bi11", name: "Tat Gofret", emoji: "🥐", price: 8, token: "FOODAID", desc: "Tat marka fındıklı gofret", tag: "snack" },
      { id: "bi12", name: "Dost Kuruyemiş", emoji: "🥜", price: 22, token: "FOODAID", desc: "Karışık kuruyemiş 100g", tag: "snack" },
    ],
  },
  {
    id: "hakmar",
    name: "Hakmar",
    logo: "🟢",
    group: "market",
    accentColor: "#22c55e",
    accentDim: "rgba(34,197,94,0.12)",
    products: [
      { id: "hk1", name: "Domates (2 kg)", emoji: "🍅", price: 35, token: "FOODAID", desc: "Köy domatesi, iri boy", tag: "produce" },
      { id: "hk2", name: "Patlıcan (kg)", emoji: "🍆", price: 18, token: "FOODAID", desc: "Taze kemer patlıcanı", tag: "produce" },
      { id: "hk3", name: "Şeftali (kg)", emoji: "🍑", price: 28, token: "FOODAID", desc: "Bol sulu Bursa şeftalisi", tag: "produce" },
      { id: "hk4", name: "Kivi (500 g)", emoji: "🥝", price: 20, token: "FOODAID", desc: "İthal yeşil kivi", tag: "produce" },
      { id: "hk5", name: "Mısır", emoji: "🌽", price: 15, token: "FOODAID", desc: "Taze haşlama mısır", tag: "produce" },
      { id: "hk6", name: "Çilek (250 g)", emoji: "🍓", price: 22, token: "FOODAID", desc: "Taze kırmızı çilek", tag: "produce" },
      { id: "hk7", name: "Popcorn", emoji: "🍿", price: 14, token: "FOODAID", desc: "Tuzlu patlamış mısır 80g", tag: "snack" },
      { id: "hk8", name: "Çikolatalı Fındık", emoji: "🍫", price: 24, token: "FOODAID", desc: "Sütlü çikolatalı fındık ezmesi", tag: "snack" },
      { id: "hk9", name: "Meyve Suyu", emoji: "🧃", price: 16, token: "FOODAID", desc: "Karışık meyve nektarı 1L", tag: "snack" },
      { id: "hk10", name: "Şeker Paketi", emoji: "🍬", price: 10, token: "FOODAID", desc: "Karışık şeker 200g", tag: "snack" },
      { id: "hk11", name: "Gofret", emoji: "🥐", price: 8, token: "FOODAID", desc: "Fındıklı çikolatalı gofret", tag: "snack" },
      { id: "hk12", name: "Fıstık (100 g)", emoji: "🥜", price: 18, token: "FOODAID", desc: "Tuzlu kavurga fıstık", tag: "snack" },
    ],
  },
  {
    id: "sok",
    name: "Şok",
    logo: "⚡",
    group: "market",
    accentColor: "#a855f7",
    accentDim: "rgba(168,85,247,0.12)",
    products: [
      { id: "sk1", name: "Muz (kg)", emoji: "🍌", price: 28, token: "FOODAID", desc: "Taze sarı muz", tag: "produce" },
      { id: "sk2", name: "Üzüm (500 g)", emoji: "🍇", price: 20, token: "FOODAID", desc: "Razakı beyaz üzüm", tag: "produce" },
      { id: "sk3", name: "Brokoli", emoji: "🥦", price: 18, token: "FOODAID", desc: "Taze organik brokoli", tag: "produce" },
      { id: "sk4", name: "Mandalina (kg)", emoji: "🍊", price: 22, token: "FOODAID", desc: "Sulu Mersin mandalinası", tag: "produce" },
      { id: "sk5", name: "Havuç (kg)", emoji: "🥕", price: 16, token: "FOODAID", desc: "Taze kırmızı havuç", tag: "produce" },
      { id: "sk6", name: "Armut (kg)", emoji: "🍐", price: 24, token: "FOODAID", desc: "Sulu Santa Maria armudu", tag: "produce" },
      { id: "sk7", name: "Tadım Cips", emoji: "🍟", price: 16, token: "FOODAID", desc: "Tadım tuzlu cips 100g", tag: "snack" },
      { id: "sk8", name: "Tadım Çikolata", emoji: "🍫", price: 14, token: "FOODAID", desc: "Tadım fındıklı çikolata 60g", tag: "snack" },
      { id: "sk9", name: "Meşrubat (1L)", emoji: "🥤", price: 20, token: "FOODAID", desc: "Portakallı gazlı içecek", tag: "snack" },
      { id: "sk10", name: "Tadım Gofret", emoji: "🥐", price: 8, token: "FOODAID", desc: "Tadım fındıklı gofret 36g", tag: "snack" },
      { id: "sk11", name: "Tadım Kuruyemiş", emoji: "🥜", price: 22, token: "FOODAID", desc: "Karışık kuruyemiş Mix 100g", tag: "snack" },
      { id: "sk12", name: "Şeker", emoji: "🍬", price: 8, token: "FOODAID", desc: "Meyve aromalı şeker 200g", tag: "snack" },
    ],
  },

  /* ── Kitapçılar ────────────────────────────────────────── */
  {
    id: "dr",
    name: "İşler Kitap Evi",
    logo: "📗",
    group: "kitap",
    accentColor: "var(--book)",
    accentDim: "var(--book-dim)",
    products: [
      { id: "dr1", name: "3D AYT Matematik", emoji: "📐", price: 110, token: "BOOKAID", desc: "Güncel müfredat AYT mat soru bankası", tag: "general" },
      { id: "dr2", name: "Orijinal TYT Deneme", emoji: "📝", price: 85, token: "BOOKAID", desc: "TYT formatında 10 deneme sınavı", tag: "general" },
      { id: "dr3", name: "345 Paragraf Test", emoji: "📖", price: 70, token: "BOOKAID", desc: "TYT/AYT Türkçe paragraf soru kitabı", tag: "general" },
      { id: "dr4", name: "Serway Fizik Cilt 1", emoji: "⚛️", price: 160, token: "BOOKAID", desc: "Üniversite fizik — mekanik ve termodinamik", tag: "general" },
      { id: "dr5", name: "Organik Kimya (Clayden)", emoji: "🧪", price: 220, token: "BOOKAID", desc: "Üniversite 2. sınıf organik kimya", tag: "general" },
      { id: "dr6", name: "İngilizce YDS Soru Bankası", emoji: "🇬🇧", price: 90, token: "BOOKAID", desc: "YDS/YÖKDİL kapsamlı hazırlık", tag: "general" },
    ],
  },
  {
    id: "kitapyurdu",
    name: "Kitapyurdu",
    logo: "📦",
    group: "kitap",
    accentColor: "var(--book)",
    accentDim: "var(--book-dim)",
    products: [
      { id: "ky1", name: "TYT Türkçe Soru Bankası", emoji: "📚", price: 80, token: "BOOKAID", desc: "Tüm kazanımları kapsayan Türkçe soru kitabı", tag: "general" },
      { id: "ky2", name: "AYT Geometri", emoji: "📏", price: 95, token: "BOOKAID", desc: "AYT için analitik geometri soru bankası", tag: "general" },
      { id: "ky3", name: "Calculus (Thomas)", emoji: "∫", price: 190, token: "BOOKAID", desc: "Thomas — üniversite matematik birinci yıl", tag: "general" },
      { id: "ky4", name: "Python ile Veri Bilimi", emoji: "🐍", price: 130, token: "BOOKAID", desc: "Pandas, NumPy, Matplotlib uygulamalı kitap", tag: "general" },
      { id: "ky5", name: "Tarih TYT/AYT Özet", emoji: "🏛️", price: 60, token: "BOOKAID", desc: "Tüm dönemleri kapsayan özet + test", tag: "general" },
      { id: "ky6", name: "Biyoloji Soru Bankası", emoji: "🧬", price: 85, token: "BOOKAID", desc: "YKS biyoloji tüm üniteler soru kitabı", tag: "general" },
    ],
  },
];

const GROUP_TABS: { id: StoreGroup; label: string; emoji: string }[] = [
  { id: "restoran", label: "Restoran", emoji: "🍽️" },
  { id: "market", label: "Market", emoji: "🏪" },
  { id: "kitap", label: "Kitapçı", emoji: "📚" },
];

const TAG_FILTERS: { id: ProductTag | "all"; label: string; emoji: string }[] = [
  { id: "all", label: "Tümü", emoji: "🔍" },
  { id: "produce", label: "Meyve & Sebze", emoji: "🥬" },
  { id: "snack", label: "Abur Cubur", emoji: "🍿" },
];

function ProductCard({
  product,
  accentColor,
  accentDim,
  onBuy,
  balance,
}: {
  product: Product;
  accentColor: string;
  accentDim: string;
  onBuy: (p: Product) => void;
  balance: number;
}) {
  const canAfford = balance >= product.price;
  return (
    <div
      className="p-4 rounded-2xl flex flex-col gap-3 transition-all hover:translate-y-[-2px]"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
    >
      <div
        className="w-full h-20 rounded-xl flex items-center justify-center"
        style={{ background: accentDim, fontSize: "2.6rem" }}
      >
        {product.emoji}
      </div>

      <div className="flex-1">
        <div className="font-semibold text-sm mb-0.5" style={{ color: "var(--text)" }}>
          {product.name}
        </div>
        <div className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          {product.desc}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="font-bold text-sm" style={{ color: accentColor }}>
            {product.price}
          </span>{" "}
          <span className="text-xs" style={{ color: "var(--text-dim)" }}>
            {product.token}
          </span>
        </div>
        <button
          onClick={() => onBuy(product)}
          disabled={!canAfford}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
          style={{
            background: canAfford
              ? product.token === "FOODAID"
                ? "linear-gradient(135deg,#fb923c,#f472b6)"
                : "linear-gradient(135deg,#818cf8,#a78bfa)"
              : "rgba(255,255,255,0.06)",
            color: canAfford ? "white" : "var(--text-dim)",
          }}
        >
          {canAfford ? "Satın Al" : "Yetersiz"}
        </button>
      </div>
    </div>
  );
}

export default function MarketPage() {
  const { isConnected, savings, spendSavings, addActivity } = useWallet();
  const [activeGroup, setActiveGroup] = useState<StoreGroup>("restoran");
  const [selectedStore, setSelectedStore] = useState<Store>(STORES[0]);
  const [tagFilter, setTagFilter] = useState<ProductTag | "all">("all");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const groupStores = STORES.filter((s) => s.group === activeGroup);

  const switchGroup = (g: StoreGroup) => {
    setActiveGroup(g);
    const first = STORES.find((s) => s.group === g);
    if (first) setSelectedStore(first);
    setTagFilter("all");
  };

  const switchStore = (s: Store) => {
    setSelectedStore(s);
    setTagFilter("all");
  };

  const visibleProducts =
    tagFilter === "all" || selectedStore.group !== "market"
      ? selectedStore.products
      : selectedStore.products.filter((p) => p.tag === tagFilter);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleBuy = (product: Product) => {
    const success = spendSavings(
      product.price,
      product.token,
      `${selectedStore.name} — ${product.name}`
    );
    if (success) {
      addActivity(
        "spent",
        `${product.name} satın alındı`,
        `${product.price} ${product.token} — ${selectedStore.name}`
      );
      showToast(`✓ ${product.name} sepete eklendi!`, true);
    } else {
      showToast(`Yetersiz ${product.token} bakiyesi`, false);
    }
  };

  const balance =
    selectedStore.group === "kitap" ? savings.bookaid : savings.foodaid;
  const balanceLabel =
    selectedStore.group === "kitap" ? "BOOKAID" : "FOODAID";
  const balanceColor =
    selectedStore.group === "kitap" ? "var(--book)" : "var(--food)";

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text)" }}>
          🛒 Market
        </h1>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Kumbarandan token harca — restoran, market ve kitap alışverişi
        </p>
      </div>

      {/* Kumbara balances */}
      <div
        className="flex flex-wrap items-center gap-3 mb-6 p-4 rounded-2xl"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2 mr-1">
          <span style={{ fontSize: "1.3rem" }}>🐷</span>
          <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            KUMBARA
          </span>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: "var(--food-dim)", border: "1px solid rgba(251,146,60,0.2)" }}
        >
          <span className="text-xs font-bold" style={{ color: "var(--food)" }}>
            {savings.foodaid.toFixed(2)} FOODAID
          </span>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: "var(--book-dim)", border: "1px solid rgba(129,140,248,0.2)" }}
        >
          <span className="text-xs font-bold" style={{ color: "var(--book)" }}>
            {savings.bookaid.toFixed(2)} BOOKAID
          </span>
        </div>
        {!isConnected && (
          <span className="ml-auto text-xs" style={{ color: "var(--text-dim)" }}>
            Giriş yaparak alışveriş yapın
          </span>
        )}
      </div>

      {/* Category group tabs */}
      <div className="flex gap-2 mb-5">
        {GROUP_TABS.map((g) => {
          const isActive = activeGroup === g.id;
          return (
            <button
              key={g.id}
              onClick={() => switchGroup(g.id)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all"
              style={
                isActive
                  ? { background: "linear-gradient(135deg,#f472b6,#a78bfa)", color: "white" }
                  : {
                      background: "var(--bg-card)",
                      color: "var(--text-muted)",
                      border: "1px solid var(--border)",
                    }
              }
            >
              <span>{g.emoji}</span>
              <span>{g.label}</span>
            </button>
          );
        })}
      </div>

      {/* Layout: store list (left) + products (right) */}
      <div className="flex gap-5">
        {/* Store sidebar */}
        <div className="flex flex-col gap-2" style={{ width: "160px", flexShrink: 0 }}>
          <div
            className="text-xs font-semibold px-1 mb-1"
            style={{ color: "var(--text-dim)" }}
          >
            MAĞAZALAR
          </div>
          {groupStores.map((s) => {
            const isSelected = selectedStore.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => switchStore(s)}
                className="flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold text-left transition-all"
                style={
                  isSelected
                    ? {
                        background: `${s.accentColor}22`,
                        border: `1px solid ${s.accentColor}55`,
                        color: "var(--text)",
                      }
                    : {
                        background: "var(--bg-card)",
                        border: "1px solid var(--border)",
                        color: "var(--text-muted)",
                      }
                }
              >
                <span style={{ fontSize: "1.2rem" }}>{s.logo}</span>
                <span className="text-xs">{s.name}</span>
              </button>
            );
          })}
        </div>

        {/* Products panel */}
        <div className="flex-1 min-w-0">
          {/* Store banner */}
          <div
            className="flex items-center justify-between gap-3 mb-4 p-4 rounded-2xl"
            style={{
              background: selectedStore.accentDim,
              border: `1px solid ${selectedStore.accentColor}35`,
            }}
          >
            <div className="flex items-center gap-3">
              <span style={{ fontSize: "1.8rem" }}>{selectedStore.logo}</span>
              <div>
                <div className="font-bold" style={{ color: "var(--text)" }}>
                  {selectedStore.name}
                </div>
                <div
                  className="text-xs px-2 py-0.5 rounded-md inline-block mt-0.5"
                  style={{
                    background: selectedStore.accentDim,
                    color: selectedStore.accentColor,
                    border: `1px solid ${selectedStore.accentColor}40`,
                  }}
                >
                  {balanceLabel} ile öde
                </div>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-xs" style={{ color: "var(--text-dim)" }}>
                Bakiye
              </div>
              <div className="font-bold text-sm" style={{ color: balanceColor }}>
                {balance.toFixed(2)} {balanceLabel}
              </div>
            </div>
          </div>

          {/* Tag filter chips — only for market stores */}
          {selectedStore.group === "market" && (
            <div className="flex gap-2 mb-4 flex-wrap">
              {TAG_FILTERS.map((t) => {
                const isActive = tagFilter === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTagFilter(t.id as ProductTag | "all")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                    style={
                      isActive
                        ? { background: selectedStore.accentColor, color: "white" }
                        : {
                            background: "var(--bg-elevated)",
                            color: "var(--text-muted)",
                            border: "1px solid var(--border)",
                          }
                    }
                  >
                    <span>{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Products grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {visibleProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                accentColor={selectedStore.accentColor}
                accentDim={selectedStore.accentDim}
                onBuy={isConnected ? handleBuy : () => {}}
                balance={balance}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 px-5 py-3 rounded-2xl text-sm font-semibold shadow-xl"
          style={{
            background: toast.ok ? "rgba(52,211,153,0.15)" : "rgba(239,68,68,0.15)",
            border: `1px solid ${toast.ok ? "rgba(52,211,153,0.4)" : "rgba(239,68,68,0.4)"}`,
            color: toast.ok ? "var(--green)" : "#f87171",
            zIndex: 100,
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
