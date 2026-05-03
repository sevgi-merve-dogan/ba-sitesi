import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-10">
      {/* Hero */}
      <div className="text-center flex flex-col items-center gap-5 max-w-xl">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-xl"
          style={{
            background: "linear-gradient(135deg,#f472b6,#a78bfa)",
            boxShadow: "0 8px 32px rgba(167,139,250,0.35)",
          }}
        >
          🎓
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-3" style={{ color: "var(--text)" }}>
            Öğrenci Yardım{" "}
            <span
              style={{
                background: "linear-gradient(90deg,#f472b6,#a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Platformu
            </span>
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Doğrulanmış üniversite öğrencileri için{" "}
            <span style={{ color: "var(--purple-soft)", fontWeight: 600 }}>Stellar blockchain</span>{" "}
            üzerinde şeffaf yardım sistemi
          </p>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
        {[
          {
            icon: "🔐",
            title: "Kimlik Doğrulama",
            desc: "Sadece .edu mail ile sisteme giriş yapılır",
            color: "var(--purple)",
            dim: "var(--purple-dim)",
          },
          {
            icon: "🔗",
            title: "Tam Şeffaflık",
            desc: "Tüm bağışlar Stellar'da kalıcı olarak kayıtlıdır",
            color: "var(--book)",
            dim: "var(--book-dim)",
          },
          {
            icon: "🪙",
            title: "Amaç Kontrolü",
            desc: "FOODAID ve BOOKAID ile kategori bazlı harcama",
            color: "var(--food)",
            dim: "var(--food-dim)",
          },
        ].map(({ icon, title, desc, color, dim }) => (
          <div
            key={title}
            className="p-5 rounded-2xl flex flex-col gap-3 hover:translate-y-[-2px] transition-all"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: dim, color }}
            >
              {icon}
            </div>
            <div className="font-semibold text-sm" style={{ color: "var(--text)" }}>
              {title}
            </div>
            <div className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {desc}
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/food">
          <button
            className="px-6 py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#fb923c,#f472b6)" }}
          >
            🍽️ Yemek Yardımı
          </button>
        </Link>
        <Link href="/book">
          <button
            className="px-6 py-3 rounded-xl font-semibold text-white text-sm transition-all active:scale-95 hover:opacity-90"
            style={{ background: "linear-gradient(135deg,#818cf8,#a78bfa)" }}
          >
            📚 Kitap Yardımı
          </button>
        </Link>
        <Link href="/verify">
          <button
            className="px-6 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: "var(--bg-card)",
              color: "var(--text-muted)",
              border: "1px solid var(--border)",
            }}
          >
            🎓 Öğrenci Doğrula
          </button>
        </Link>
      </div>

      {/* Token info */}
      <div
        className="flex gap-8 px-8 py-4 rounded-2xl"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        <div className="text-center">
          <div className="font-bold" style={{ color: "var(--food)" }}>FOODAID</div>
          <div className="text-xs" style={{ color: "var(--text-dim)" }}>Yemek Tokeni</div>
        </div>
        <div className="w-px" style={{ background: "var(--border)" }} />
        <div className="text-center">
          <div className="font-bold" style={{ color: "var(--book)" }}>BOOKAID</div>
          <div className="text-xs" style={{ color: "var(--text-dim)" }}>Kitap Tokeni</div>
        </div>
        <div className="w-px" style={{ background: "var(--border)" }} />
        <div className="text-center">
          <div className="font-bold" style={{ color: "var(--purple-soft)" }}>Stellar</div>
          <div className="text-xs" style={{ color: "var(--text-dim)" }}>Blockchain</div>
        </div>
      </div>
    </div>
  );
}
