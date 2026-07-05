import { useState, useEffect } from "react";

const API = "http://localhost:8000/api";

const token = () => localStorage.getItem("tw_token");
const user = () => JSON.parse(localStorage.getItem("tw_user") || "null");

const api = {
  post: async (path, body, auth = true) => {
    const res = await fetch(API + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(auth && token() ? { Authorization: `Bearer ${token()}` } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Request failed");
    }
    return res.json();
  },
  get: async (path, params = {}) => {
    const q = new URLSearchParams(params).toString();
    const res = await fetch(API + path + (q ? `?${q}` : ""), {
      headers: token() ? { Authorization: `Bearer ${token()}` } : {},
    });
    if (!res.ok) throw new Error("Request failed");
    return res.json();
  },
};

const surgeColor = (level) =>
  ({ none: "#10b981", moderate: "#f59e0b", high: "#f97316", urgent: "#ef4444" }[level] || "#10b981");

const surgeLabel = (level, mult) =>
  level === "none" ? null : `+${Math.round((mult - 1) * 100)}% surge`;

const statusColor = {
  pending: { bg: "#fef3c7", text: "#92400e" },
  paid: { bg: "#d1fae5", text: "#065f46" },
  in_transit: { bg: "#dbeafe", text: "#1e40af" },
  delivered: { bg: "#f0fdf4", text: "#14532d" },
  cancelled: { bg: "#fee2e2", text: "#991b1b" },
};

// ── STYLES ────────────────────────────────────────────────────────────────────

const S = {
  page: { minHeight: "100vh", background: "#0d1117", color: "#e6edf3", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" },
  card: { background: "#161b22", border: "1px solid #30363d", borderRadius: 12, padding: "1.5rem" },
  input: {
    width: "100%", padding: "10px 14px", background: "#0d1117",
    border: "1px solid #30363d", borderRadius: 8, color: "#e6edf3",
    fontSize: 14, outline: "none", boxSizing: "border-box",
  },
  btn: {
    padding: "10px 20px", borderRadius: 8, border: "none",
    fontWeight: 600, fontSize: 14, cursor: "pointer",
    background: "#238636", color: "#fff", transition: "opacity .15s",
  },
  btnSec: {
    padding: "10px 20px", borderRadius: 8, border: "1px solid #30363d",
    fontWeight: 500, fontSize: 14, cursor: "pointer",
    background: "transparent", color: "#8b949e", transition: "all .15s",
  },
  label: { fontSize: 13, color: "#8b949e", marginBottom: 4, display: "block" },
  row: { display: "flex", gap: 12 },
  col: { flex: 1 },
  title: { fontSize: 22, fontWeight: 700, color: "#e6edf3", margin: 0 },
  sub: { fontSize: 14, color: "#8b949e", margin: "4px 0 0" },
  err: { background: "#3d1515", border: "1px solid #ef4444", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#fca5a5" },
  stat: { background: "#161b22", border: "1px solid #30363d", borderRadius: 10, padding: "1rem", textAlign: "center" },
  nav: {
    background: "#161b22", borderBottom: "1px solid #30363d",
    padding: "0 2rem", display: "flex", alignItems: "center",
    height: 56, gap: 8, position: "sticky", top: 0, zIndex: 100,
  },
  badge: (color, bg) => ({
    display: "inline-block", padding: "2px 10px", borderRadius: 20,
    fontSize: 11, fontWeight: 600, background: bg, color,
  }),
};

// ── COMPONENTS ────────────────────────────────────────────────────────────────

const Input = ({ label, ...p }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={S.label}>{label}</label>}
    <input style={S.input} {...p} />
  </div>
);

const Select = ({ label, children, ...p }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={S.label}>{label}</label>}
    <select style={{ ...S.input, appearance: "none" }} {...p}>{children}</select>
  </div>
);

const Err = ({ msg }) => msg ? <div style={S.err}>{msg}</div> : null;

const StatCard = ({ label, value, unit }) => (
  <div style={S.stat}>
    <div style={{ fontSize: 24, fontWeight: 700, color: "#58a6ff" }}>{value}</div>
    <div style={{ fontSize: 11, color: "#8b949e", marginTop: 2 }}>{unit && <span style={{ color: "#8b949e" }}>{unit} </span>}{label}</div>
  </div>
);

const CapBar = ({ used, total, label }) => {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const color = pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : "#238636";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#8b949e", marginBottom: 4 }}>
        <span>{label}</span><span>{Math.round(pct)}% filled</span>
      </div>
      <div style={{ background: "#0d1117", borderRadius: 4, height: 6, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, background: color, height: "100%", borderRadius: 4, transition: "width .3s" }} />
      </div>
    </div>
  );
};

const Nav = ({ screen, setScreen, onLogout }) => {
  const u = user();
  const isCompany = u?.role === "logistics_company";
  const links = isCompany
    ? [["dashboard", "Dashboard"], ["post_truck", "List a Truck"], ["my_listings", "My Listings"]]
    : [["home", "Find Trucks"], ["my_bookings", "My Bookings"], ["carbon", "Carbon Savings"]];

  return (
    <nav style={S.nav}>
      <div style={{ fontWeight: 800, fontSize: 18, color: "#58a6ff", marginRight: 24, letterSpacing: -0.5 }}>
        Truck<span style={{ color: "#238636" }}>Wise</span>
      </div>
      {links.map(([s, l]) => (
        <button key={s} onClick={() => setScreen(s)} style={{
          background: "none", border: "none", cursor: "pointer", padding: "4px 12px",
          borderRadius: 6, fontSize: 14, fontWeight: screen === s ? 600 : 400,
          color: screen === s ? "#e6edf3" : "#8b949e",
          background: screen === s ? "#21262d" : "transparent",
        }}>{l}</button>
      ))}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ fontSize: 13, color: "#8b949e" }}>{u?.name}</div>
        <span style={S.badge(isCompany ? "#1d4ed8" : "#065f46", isCompany ? "#dbeafe" : "#d1fae5")}>
          {isCompany ? "Logistics Co." : "Customer"}
        </span>
        <button onClick={onLogout} style={{ ...S.btnSec, padding: "6px 14px", fontSize: 13 }}>Logout</button>
      </div>
    </nav>
  );
};

// ── SCREENS ───────────────────────────────────────────────────────────────────

function Landing({ setScreen }) {
  return (
    <div style={{ ...S.page, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "2rem" }}>
      <div style={{ textAlign: "center", maxWidth: 560 }}>
        <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: -2, marginBottom: 8 }}>
          Truck<span style={{ color: "#238636" }}>Wise</span>
        </div>
        <div style={{ fontSize: 18, color: "#8b949e", marginBottom: 12 }}>
          Share space. Save money. Ship smarter.
        </div>
        <div style={{ fontSize: 14, color: "#6e7681", marginBottom: 40, lineHeight: 1.6 }}>
          India's marketplace for unused truck capacity. List your truck's empty space or book a slot on a truck already heading your way.
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={{ ...S.btn, padding: "14px 28px", fontSize: 15 }} onClick={() => setScreen("register_company")}>
            I'm a Logistics Company
          </button>
          <button style={{ ...S.btnSec, padding: "14px 28px", fontSize: 15, color: "#e6edf3", borderColor: "#58a6ff" }} onClick={() => setScreen("register_customer")}>
            I want to Ship
          </button>
        </div>
        <div style={{ marginTop: 20, fontSize: 13, color: "#8b949e" }}>
          Already registered?{" "}
          <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("login")}>Login</span>
        </div>

        <div style={{ display: "flex", gap: 24, marginTop: 56, justifyContent: "center" }}>
          {[["🚛", "List your truck's empty space"], ["📦", "Customers book partial slots"], ["💰", "Both sides save money"]].map(([icon, text]) => (
            <div key={text} style={{ textAlign: "center", flex: 1, maxWidth: 140 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
              <div style={{ fontSize: 13, color: "#8b949e", lineHeight: 1.5 }}>{text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegisterCompany({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", company_name: "", gst_number: "", address: "", fleet_size: "1-10" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.email || !form.password || !form.name || !form.company_name) return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      const data = await api.post("/auth/register", { ...form, role: "logistics_company" }, false);
      localStorage.setItem("tw_token", data.token);
      localStorage.setItem("tw_user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={S.title}>Register as Logistics Company</div>
          <div style={S.sub}>List your truck's available space and earn more per trip</div>
        </div>
        <div style={S.card}>
          <div style={S.row}>
            <div style={S.col}><Input label="Contact Person Name *" value={form.name} onChange={f("name")} placeholder="Ramesh Kumar" /></div>
            <div style={S.col}><Input label="Phone" value={form.phone} onChange={f("phone")} placeholder="9876543210" /></div>
          </div>
          <Input label="Email Address *" type="email" value={form.email} onChange={f("email")} placeholder="ramesh@vrlogistics.com" />
          <Input label="Password *" type="password" value={form.password} onChange={f("password")} placeholder="Min 8 characters" />
          <Input label="Company Name *" value={form.company_name} onChange={f("company_name")} placeholder="VRL Logistics Pvt Ltd" />
          <div style={S.row}>
            <div style={S.col}><Input label="GST Number" value={form.gst_number} onChange={f("gst_number")} placeholder="29AABCV1234A1Z5" /></div>
            <div style={S.col}>
              <Select label="Fleet Size" value={form.fleet_size} onChange={f("fleet_size")}>
                {["1-10", "10-50", "50-100", "100+"].map(s => <option key={s}>{s} trucks</option>)}
              </Select>
            </div>
          </div>
          <Input label="Registered Address" value={form.address} onChange={f("address")} placeholder="123 Industrial Area, Pune" />
          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .6 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Creating account..." : "Create Company Account"}
          </button>
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#8b949e" }}>
            Already registered? <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("login")}>Login</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterCustomer({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", customer_type: "individual", business_name: "", customer_gst: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.email || !form.password || !form.name) return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      const data = await api.post("/auth/register", { ...form, role: "customer" }, false);
      localStorage.setItem("tw_token", data.token);
      localStorage.setItem("tw_user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={S.title}>Create Shipping Account</div>
          <div style={S.sub}>Book partial truck space at a fraction of full-truck cost</div>
        </div>
        <div style={S.card}>
          <div style={{ display: "flex", gap: 0, marginBottom: 20, background: "#0d1117", borderRadius: 8, padding: 4 }}>
            {["individual", "small_business"].map(t => (
              <button key={t} onClick={() => setForm({ ...form, customer_type: t })} style={{
                flex: 1, padding: "8px", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer",
                background: form.customer_type === t ? "#238636" : "transparent",
                color: form.customer_type === t ? "#fff" : "#8b949e", fontWeight: form.customer_type === t ? 600 : 400,
              }}>
                {t === "individual" ? "Individual" : "Small Business"}
              </button>
            ))}
          </div>
          <Input label="Full Name *" value={form.name} onChange={f("name")} placeholder="Raj Sharma" />
          <div style={S.row}>
            <div style={S.col}><Input label="Email *" type="email" value={form.email} onChange={f("email")} placeholder="raj@email.com" /></div>
            <div style={S.col}><Input label="Phone" value={form.phone} onChange={f("phone")} placeholder="9876543210" /></div>
          </div>
          <Input label="Password *" type="password" value={form.password} onChange={f("password")} />
          {form.customer_type === "small_business" && (
            <div style={S.row}>
              <div style={S.col}><Input label="Business Name" value={form.business_name} onChange={f("business_name")} placeholder="Sharma Traders" /></div>
              <div style={S.col}><Input label="GST (optional)" value={form.customer_gst} onChange={f("customer_gst")} /></div>
            </div>
          )}
          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .6 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#8b949e" }}>
            Already registered? <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("login")}>Login</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Login({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setErr("");
    try {
      const data = await api.post("/auth/login", form, false);
      localStorage.setItem("tw_token", data.token);
      localStorage.setItem("tw_user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (e) { setErr("Invalid email or password"); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>Truck<span style={{ color: "#238636" }}>Wise</span></div>
          <div style={{ fontSize: 14, color: "#8b949e", marginTop: 4 }}>Sign in to your account</div>
        </div>
        <div style={S.card}>
          <Input label="Email Address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .6 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
          <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "#8b949e" }}>
            New to TruckWise?{" "}
            <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("register_company")}>Logistics Company</span>
            {" or "}
            <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("register_customer")}>Customer</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyDashboard({ setScreen }) {
  const [listings, setListings] = useState([]);
  const u = user();

  useEffect(() => {
    api.get("/trucks/my").then(setListings).catch(() => { });
  }, []);

  return (
    <div style={{ padding: "2rem", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <div style={S.title}>Good morning, {u?.name?.split(" ")[0]} 👋</div>
          <div style={S.sub}>Manage your truck listings and track bookings</div>
        </div>
        <button style={{ ...S.btn, padding: "12px 20px" }} onClick={() => setScreen("post_truck")}>
          + List a Truck
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        <StatCard label="Active Listings" value={listings.filter(l => l.status === "open").length} />
        <StatCard label="Total Listings" value={listings.length} />
        <StatCard label="Completed Trips" value={listings.filter(l => l.status === "completed").length} />
        <StatCard label="Company" value={u?.company_name?.split(" ")[0] || "—"} />
      </div>

      <div style={{ ...S.card, marginBottom: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 16 }}>Active Listings</div>
        {listings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "#8b949e" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🚛</div>
            <div>No listings yet. <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("post_truck")}>List your first truck</span></div>
          </div>
        ) : (
          listings.map(l => (
            <div key={l.id} style={{ border: "1px solid #30363d", borderRadius: 10, padding: "1rem", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{l.from_city} → {l.to_city}</div>
                  <div style={{ fontSize: 13, color: "#8b949e", marginTop: 2 }}>
                    Departs: {new Date(l.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    {l.distance_km && ` · ${l.distance_km} km`}
                  </div>
                </div>
                <span style={S.badge(
                  l.status === "open" ? "#065f46" : l.status === "in_transit" ? "#1e40af" : "#374151",
                  l.status === "open" ? "#d1fae5" : l.status === "in_transit" ? "#dbeafe" : "#f3f4f6"
                )}>
                  {l.status.replace("_", " ").toUpperCase()}
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <CapBar used={l.used_weight_kg || 0} total={l.total_weight_kg} label="Weight capacity" />
                <CapBar used={l.used_volume_cuft || 0} total={l.total_volume_cuft} label="Volume capacity" />
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 13, color: "#8b949e" }}>
                <span>🚛 {l.truck_model || "Truck"}</span>
                <span>⛽ {l.fuel_type}</span>
                <span>📦 {l.cargo_types_accepted}</span>
                <span>Available: {(l.total_weight_kg - (l.used_weight_kg || 0)).toFixed(0)}kg / {(l.total_volume_cuft - (l.used_volume_cuft || 0)).toFixed(1)} cu.ft</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PostTruck({ setScreen }) {
  const [form, setForm] = useState({
    from_city: "", to_city: "",
    from_lat: 18.5204, from_lng: 73.8567,
    to_lat: 19.076, to_lng: 72.8777,
    departure_time: "", booking_window_hours: 3,
    total_weight_kg: "", total_volume_cuft: "",
    cargo_types_accepted: "All",
    truck_number: "", truck_model: "", fuel_type: "diesel",
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.from_city || !form.to_city || !form.departure_time || !form.total_weight_kg || !form.total_volume_cuft)
      return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      const payload = {
        ...form,
        total_weight_kg: parseFloat(form.total_weight_kg),
        total_volume_cuft: parseFloat(form.total_volume_cuft),
        booking_window_hours: parseInt(form.booking_window_hours),
        departure_time: new Date(form.departure_time).toISOString(),
      };
      const data = await api.post("/trucks/post", payload);
      setSuccess(data);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (success) return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...S.card, maxWidth: 480, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Truck Listed Successfully!</div>
        <div style={{ color: "#8b949e", fontSize: 14, marginBottom: 8 }}>
          {form.from_city} → {form.to_city}
        </div>
        {success.route?.distance_km && (
          <div style={{ fontSize: 13, color: "#8b949e", marginBottom: 8 }}>
            Distance: {success.route.distance_km} km · ~{success.route.duration_minutes} min drive
          </div>
        )}
        <div style={{ background: "#0d1117", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#f59e0b", marginBottom: 20 }}>
          Bookings close: {success.closes_at ? new Date(success.closes_at).toLocaleString("en-IN") : "—"}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button style={S.btn} onClick={() => setScreen("dashboard")}>Go to Dashboard</button>
          <button style={S.btnSec} onClick={() => { setSuccess(null); setForm({ ...form, from_city: "", to_city: "", departure_time: "", total_weight_kg: "", total_volume_cuft: "" }); }}>
            List Another
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "2rem", maxWidth: 720, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={S.title}>List Available Truck Space</div>
        <div style={S.sub}>Other businesses will see your available space and can book slots</div>
      </div>

      <div style={S.card}>
        <div style={{ fontWeight: 600, marginBottom: 16, color: "#58a6ff", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>Route Details</div>
        <div style={S.row}>
          <div style={S.col}><Input label="From City *" value={form.from_city} onChange={f("from_city")} placeholder="Pune" /></div>
          <div style={S.col}><Input label="To City *" value={form.to_city} onChange={f("to_city")} placeholder="Mumbai" /></div>
        </div>
        <div style={S.row}>
          <div style={S.col}><Input label="Departure Date & Time *" type="datetime-local" value={form.departure_time} onChange={f("departure_time")} /></div>
          <div style={S.col}>
            <Select label="Booking Window" value={form.booking_window_hours} onChange={f("booking_window_hours")}>
              <option value={1}>Closes 1 hour before</option>
              <option value={2}>Closes 2 hours before</option>
              <option value={3}>Closes 3 hours before</option>
            </Select>
          </div>
        </div>

        <div style={{ borderTop: "1px solid #30363d", margin: "16px 0" }} />
        <div style={{ fontWeight: 600, marginBottom: 16, color: "#58a6ff", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>Truck Capacity</div>
        <div style={S.row}>
          <div style={S.col}><Input label="Total Weight Capacity (kg) *" type="number" value={form.total_weight_kg} onChange={f("total_weight_kg")} placeholder="15000" /></div>
          <div style={S.col}><Input label="Total Volume Capacity (cu.ft) *" type="number" value={form.total_volume_cuft} onChange={f("total_volume_cuft")} placeholder="60" /></div>
        </div>

        <div style={{ background: "#0d1117", borderRadius: 8, padding: "12px", fontSize: 13, color: "#8b949e", marginBottom: 16 }}>
          ℹ️ Enter your truck's <strong style={{ color: "#e6edf3" }}>total</strong> capacity. Customers will book from available space after your own goods are loaded.
        </div>

        <div style={{ borderTop: "1px solid #30363d", margin: "16px 0" }} />
        <div style={{ fontWeight: 600, marginBottom: 16, color: "#58a6ff", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>Truck & Cargo Details</div>
        <div style={S.row}>
          <div style={S.col}><Input label="Truck Number" value={form.truck_number} onChange={f("truck_number")} placeholder="MH-12-AB-4567" /></div>
          <div style={S.col}><Input label="Truck Model" value={form.truck_model} onChange={f("truck_model")} placeholder="Tata Prima 4025" /></div>
        </div>
        <div style={S.row}>
          <div style={S.col}>
            <Select label="Fuel Type" value={form.fuel_type} onChange={f("fuel_type")}>
              <option value="diesel">Diesel</option>
              <option value="cng">CNG</option>
              <option value="electric">Electric</option>
            </Select>
          </div>
          <div style={S.col}>
            <Select label="Cargo Types Accepted" value={form.cargo_types_accepted} onChange={f("cargo_types_accepted")}>
              <option value="All">All cargo types</option>
              <option value="Non-fragile only">Non-fragile only</option>
              <option value="Dry goods only">Dry goods only</option>
            </Select>
          </div>
        </div>

        <Err msg={err} />
        <button style={{ ...S.btn, width: "100%", marginTop: 8, padding: "14px", fontSize: 15, opacity: loading ? .6 : 1 }} onClick={submit} disabled={loading}>
          {loading ? "Listing truck..." : "Post Available Space"}
        </button>
      </div>
    </div>
  );
}

function CustomerHome({ setScreen, setBookingTarget }) {
  const [form, setForm] = useState({ from_city: "", to_city: "", weight_needed: "", volume_needed: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [err, setErr] = useState("");

  const search = async () => {
    if (!form.from_city || !form.to_city) return setErr("Please enter origin and destination cities");
    setLoading(true); setErr(""); setSearched(true);
    try {
      const data = await api.get("/trucks/search", {
        from_city: form.from_city, to_city: form.to_city,
        weight_needed: form.weight_needed || 0, volume_needed: form.volume_needed || 0,
      });
      setResults(data);
    } catch (e) { setErr("Search failed. Please try again."); }
    setLoading(false);
  };

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ marginBottom: 28 }}>
        <div style={S.title}>Find Available Trucks</div>
        <div style={S.sub}>Search trucks with space on your route and book your slot</div>
      </div>

      <div style={{ ...S.card, marginBottom: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 140px 140px auto", gap: 12, alignItems: "flex-end" }}>
          <div>
            <label style={S.label}>From City *</label>
            <input style={S.input} placeholder="Pune" value={form.from_city} onChange={e => setForm({ ...form, from_city: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>To City *</label>
            <input style={S.input} placeholder="Mumbai" value={form.to_city} onChange={e => setForm({ ...form, to_city: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Weight (kg)</label>
            <input style={S.input} type="number" placeholder="500" value={form.weight_needed} onChange={e => setForm({ ...form, weight_needed: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Volume (cu.ft)</label>
            <input style={S.input} type="number" placeholder="10" value={form.volume_needed} onChange={e => setForm({ ...form, volume_needed: e.target.value })} />
          </div>
          <button style={{ ...S.btn, padding: "10px 20px", whiteSpace: "nowrap" }} onClick={search} disabled={loading}>
            {loading ? "Searching..." : "Find Trucks"}
          </button>
        </div>
        <Err msg={err} />
      </div>

      {searched && (
        results.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#8b949e" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🔍</div>
            <div style={{ fontSize: 15 }}>No trucks found on this route right now</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Try a different date or check back later</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 13, color: "#8b949e", marginBottom: 12 }}>{results.length} truck{results.length !== 1 ? "s" : ""} found</div>
            {results.map(t => (
              <div key={t.id} style={{ ...S.card, marginBottom: 12, cursor: "pointer", transition: "border-color .15s", borderColor: "#30363d" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#58a6ff"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#30363d"}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 16 }}>{t.from_city} → {t.to_city}</span>
                      {t.surge_level !== "none" && (
                        <span style={{ ...S.badge("#fff", surgeColor(t.surge_level)), fontSize: 11 }}>
                          ⚡ {surgeLabel(t.surge_level, t.surge_multiplier || 1)}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: "#8b949e", marginBottom: 10 }}>
                      Departs: {new Date(t.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      {t.distance_km && ` · ${t.distance_km} km`}
                      {t.duration_minutes && ` · ~${Math.round(t.duration_minutes / 60)}h ${Math.round(t.duration_minutes % 60)}m`}
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <CapBar used={t.available_weight_kg ? 0 : 1} total={1} label="" />
                      <div style={{ display: "flex", gap: 16, marginTop: 6, fontSize: 13 }}>
                        <span style={{ color: "#238636" }}>✓ {t.available_weight_kg?.toFixed(0)} kg available</span>
                        <span style={{ color: "#238636" }}>✓ {t.available_volume_cuft?.toFixed(1)} cu.ft available</span>
                        <span style={{ color: "#8b949e" }}>{t.utilization_pct}% filled</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#8b949e" }}>
                      <span>⛽ {t.fuel_type}</span>
                      {t.truck_model && <span>🚛 {t.truck_model}</span>}
                      <span>📦 {t.cargo_types_accepted}</span>
                      <span style={{ color: t.hours_until_departure < 2 ? "#ef4444" : t.hours_until_departure < 6 ? "#f59e0b" : "#8b949e" }}>
                        ⏱ Closes in {t.hours_until_departure?.toFixed(1)}h
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", marginLeft: 20 }}>
                    <div style={{ fontSize: 12, color: "#8b949e", marginBottom: 4 }}>From</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#58a6ff" }}>
                      ₹{t.distance_km >= 300 ? "3.80" : "4.50"}/kg
                    </div>
                    <div style={{ fontSize: 11, color: "#8b949e", marginBottom: 12 }}>chargeable weight</div>
                    <button style={{ ...S.btn, padding: "8px 18px" }} onClick={() => { setBookingTarget(t); setScreen("book_space"); }}>
                      Book Space
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function BookSpace({ listing, setScreen }) {
  const [form, setForm] = useState({
    cargo_description: "", weight_kg: "", length_cm: "", width_cm: "", height_cm: "",
    has_insurance: false, declared_goods_value: "",
  });
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [err, setErr] = useState("");
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const getEstimate = async () => {
    if (!form.weight_kg || !form.length_cm || !form.width_cm || !form.height_cm) return;
    try {
      const data = await api.post("/bookings/price-estimate", {
        listing_id: listing.id,
        weight_kg: parseFloat(form.weight_kg),
        length_cm: parseFloat(form.length_cm),
        width_cm: parseFloat(form.width_cm),
        height_cm: parseFloat(form.height_cm),
        has_insurance: form.has_insurance,
        declared_goods_value: parseFloat(form.declared_goods_value) || 0,
      });
      setEstimate(data.price_breakdown);
    } catch (e) { }
  };

  useEffect(() => { getEstimate(); }, [form.weight_kg, form.length_cm, form.width_cm, form.height_cm, form.has_insurance, form.declared_goods_value]);

  const submit = async () => {
    if (!form.cargo_description || !form.weight_kg || !form.length_cm) return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      const data = await api.post("/bookings/", {
        listing_id: listing.id,
        cargo_description: form.cargo_description,
        weight_kg: parseFloat(form.weight_kg),
        length_cm: parseFloat(form.length_cm),
        width_cm: parseFloat(form.width_cm),
        height_cm: parseFloat(form.height_cm),
        has_insurance: form.has_insurance,
        declared_goods_value: parseFloat(form.declared_goods_value) || 0,
      });
      setBooking(data);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (booking) return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...S.card, maxWidth: 500, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Booking Confirmed!</div>
        <div style={{ color: "#8b949e", fontSize: 14, marginBottom: 16 }}>{listing.from_city} → {listing.to_city}</div>
        <div style={{ background: "#0d1117", borderRadius: 8, padding: 16, marginBottom: 20, textAlign: "left" }}>
          {[
            ["Chargeable Weight", `${booking.price_breakdown?.chargeable_weight_kg} kg`],
            ["Base Price", `₹${booking.price_breakdown?.base_price?.toFixed(2)}`],
            ["Platform Fee", `₹${booking.price_breakdown?.platform_fee?.toFixed(2)}`],
            ["Total Paid", `₹${booking.price_breakdown?.total_price?.toFixed(2)}`],
            ["CO₂ Saved", `${booking.carbon?.carbon_saved_kg} kg`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid #21262d" }}>
              <span style={{ color: "#8b949e" }}>{k}</span><span style={{ fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12, color: "#8b949e", marginBottom: 20 }}>Booking ID: {booking.booking_id}</div>
        <button style={{ ...S.btn, width: "100%" }} onClick={() => setScreen("my_bookings")}>View My Bookings</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <button style={{ ...S.btnSec, marginBottom: 16, fontSize: 13 }} onClick={() => setScreen("home")}>← Back to search</button>
      <div style={{ marginBottom: 20 }}>
        <div style={S.title}>Book Space on This Truck</div>
        <div style={S.sub}>{listing.from_city} → {listing.to_city} · Departs {new Date(listing.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 20 }}>
        <div>
          <div style={S.card}>
            <div style={{ fontWeight: 600, marginBottom: 16, color: "#58a6ff", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>Cargo Details</div>
            <Input label="Cargo Description *" value={form.cargo_description} onChange={f("cargo_description")} placeholder="e.g. Pharma supplies, 20 cartons" />
            <Input label="Actual Weight (kg) *" type="number" value={form.weight_kg} onChange={f("weight_kg")} placeholder="500" />

            <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 10, marginTop: 4 }}>Cargo Dimensions *</div>
            <div style={S.row}>
              <div style={S.col}><Input label="Length (cm)" type="number" value={form.length_cm} onChange={f("length_cm")} placeholder="100" /></div>
              <div style={S.col}><Input label="Width (cm)" type="number" value={form.width_cm} onChange={f("width_cm")} placeholder="80" /></div>
              <div style={S.col}><Input label="Height (cm)" type="number" value={form.height_cm} onChange={f("height_cm")} placeholder="60" /></div>
            </div>

            <div style={{ background: "#0d1117", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#8b949e", marginBottom: 16 }}>
              ℹ️ Dimensions are used to calculate <strong style={{ color: "#e6edf3" }}>volumetric weight</strong> using the standard road freight formula: (L×W×H)/5000. You are charged whichever is higher — actual or volumetric weight.
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: form.has_insurance ? 10 : 16 }}>
              <input type="checkbox" id="ins" checked={form.has_insurance} onChange={e => setForm({ ...form, has_insurance: e.target.checked })} style={{ width: 16, height: 16 }} />
              <label htmlFor="ins" style={{ fontSize: 14, cursor: "pointer" }}>Add cargo insurance (₹150 min / 0.5% of value)</label>
            </div>
            {form.has_insurance && (
              <Input label="Declared Goods Value (₹)" type="number" value={form.declared_goods_value} onChange={f("declared_goods_value")} placeholder="50000" />
            )}

            <Err msg={err} />
            <button style={{ ...S.btn, width: "100%", padding: 14, fontSize: 15, opacity: loading ? .6 : 1 }} onClick={submit} disabled={loading}>
              {loading ? "Confirming booking..." : `Confirm Booking${estimate ? ` · ₹${estimate.total_price?.toFixed(2)}` : ""}`}
            </button>
          </div>
        </div>

        <div>
          <div style={{ ...S.card, position: "sticky", top: 76 }}>
            <div style={{ fontWeight: 600, marginBottom: 16 }}>Price Breakdown</div>
            {estimate ? (
              <div>
                <div style={{ background: "#0d1117", borderRadius: 8, padding: 12, marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: "#8b949e", marginBottom: 6 }}>Chargeable Weight Calculation</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span style={{ color: "#8b949e" }}>Actual weight</span><span>{estimate.actual_weight_kg} kg</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span style={{ color: "#8b949e" }}>Volumetric weight</span><span>{estimate.volumetric_weight_kg} kg</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, borderTop: "1px solid #30363d", paddingTop: 6, marginTop: 4 }}>
                    <span style={{ color: "#58a6ff" }}>Chargeable weight</span><span style={{ color: "#58a6ff" }}>{estimate.chargeable_weight_kg} kg ✓</span>
                  </div>
                </div>

                {[
                  ["Base rate", `₹${estimate.base_rate_per_kg}/kg`],
                  ["Base price", `₹${estimate.base_price?.toFixed(2)}`],
                  estimate.surge_multiplier > 1 && ["Surge (" + (estimate.surge_reason?.replace(/_/g, " ")) + ")", `×${estimate.surge_multiplier}`],
                  estimate.surge_multiplier > 1 && ["After surge", `₹${estimate.surged_price?.toFixed(2)}`],
                  ["Platform fee (" + estimate.platform_fee_pct + "%)", `₹${estimate.platform_fee?.toFixed(2)}`],
                  estimate.insurance_cost > 0 && ["Insurance", `₹${estimate.insurance_cost?.toFixed(2)}`],
                ].filter(Boolean).map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "5px 0", borderBottom: "1px solid #21262d" }}>
                    <span style={{ color: "#8b949e" }}>{k}</span><span>{v}</span>
                  </div>
                ))}

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, marginTop: 12, color: "#238636" }}>
                  <span>Total</span><span>₹{estimate.total_price?.toFixed(2)}</span>
                </div>

                {estimate.surge_multiplier > 1 && (
                  <div style={{ background: "#3d1515", border: "1px solid #ef4444", borderRadius: 6, padding: "8px 12px", fontSize: 12, color: "#fca5a5", marginTop: 12 }}>
                    ⚡ Surge pricing active — subscribe to waive this
                  </div>
                )}

                <div style={{ marginTop: 14, background: "#0d1117", borderRadius: 8, padding: 10, fontSize: 12, color: "#8b949e" }}>
                  🌱 This booking saves approx. {listing.distance_km ? Math.round(listing.distance_km * 0.04) : "~12"} kg of CO₂ vs a dedicated truck
                </div>
              </div>
            ) : (
              <div style={{ color: "#8b949e", fontSize: 13, textAlign: "center", padding: "2rem 0" }}>
                Enter cargo details to see price breakdown
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/bookings/my").then(setBookings).catch(() => { }).finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={S.title}>My Bookings</div>
        <div style={S.sub}>Track all your shipments in one place</div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["all", "pending", "paid", "in_transit", "delivered"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "6px 14px", borderRadius: 20, border: "1px solid #30363d", cursor: "pointer", fontSize: 13,
            background: filter === s ? "#238636" : "transparent", color: filter === s ? "#fff" : "#8b949e", fontWeight: filter === s ? 600 : 400,
          }}>
            {s.replace("_", " ").charAt(0).toUpperCase() + s.replace("_", " ").slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#8b949e" }}>Loading bookings...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#8b949e" }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>📦</div>
          <div>No bookings found</div>
        </div>
      ) : (
        filtered.map(b => {
          const sc = statusColor[b.status] || { bg: "#f3f4f6", text: "#374151" };
          return (
            <div key={b.id} style={{ ...S.card, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{b.cargo_description || "Shipment"}</span>
                    <span style={{ ...S.badge(sc.text, sc.bg) }}>{b.status.replace("_", " ").toUpperCase()}</span>
                    {b.surge_multiplier > 1 && (
                      <span style={S.badge("#92400e", "#fef3c7")}>⚡ {Math.round((b.surge_multiplier - 1) * 100)}% surge applied</span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#8b949e", marginBottom: 10 }}>
                    <span>Weight: {b.weight_kg} kg</span>
                    <span>Chargeable: {b.chargeable_weight_kg} kg</span>
                    {b.carbon_saved_kg && <span>🌱 {b.carbon_saved_kg} kg CO₂ saved</span>}
                  </div>
                  <div style={{ fontSize: 12, color: "#6e7681" }}>
                    Booked: {new Date(b.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    · ID: {b.id?.slice(0, 8)}...
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#58a6ff" }}>₹{b.total_price?.toFixed(2)}</div>
                  <div style={{ fontSize: 12, color: "#8b949e" }}>Platform fee: ₹{b.platform_fee?.toFixed(2)}</div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function CarbonDashboard() {
  const [bookings, setBookings] = useState([]);
  useEffect(() => { api.get("/bookings/my").then(setBookings).catch(() => { }); }, []);

  const totalCarbon = bookings.reduce((s, b) => s + (b.carbon_saved_kg || 0), 0);
  const trees = (totalCarbon / 21.77).toFixed(2);

  return (
    <div style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <div style={S.title}>Carbon Savings Dashboard</div>
        <div style={S.sub}>Your environmental impact from shared shipping</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="CO₂ Saved (kg)" value={totalCarbon.toFixed(1)} unit="" />
        <StatCard label="Trees Equivalent" value={trees} unit="🌱" />
        <StatCard label="Total Shipments" value={bookings.length} unit="" />
      </div>

      <div style={S.card}>
        <div style={{ fontWeight: 600, marginBottom: 16 }}>Per Shipment Breakdown</div>
        {bookings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "#8b949e" }}>No bookings yet — your carbon savings will appear here</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #30363d" }}>
                {["Cargo", "Weight", "CO₂ Saved", "Trees equiv.", "Date"].map(h => (
                  <th key={h} style={{ padding: "8px 0", color: "#8b949e", fontWeight: 500, textAlign: "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} style={{ borderBottom: "1px solid #21262d" }}>
                  <td style={{ padding: "10px 0" }}>{b.cargo_description?.slice(0, 24) || "—"}</td>
                  <td style={{ padding: "10px 0" }}>{b.weight_kg} kg</td>
                  <td style={{ padding: "10px 0", color: "#238636" }}>{(b.carbon_saved_kg || 0).toFixed(2)} kg</td>
                  <td style={{ padding: "10px 0", color: "#238636" }}>🌱 {((b.carbon_saved_kg || 0) / 21.77).toFixed(2)}</td>
                  <td style={{ padding: "10px 0", color: "#8b949e" }}>{new Date(b.created_at).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ ...S.card, marginTop: 16, background: "#0d2818", border: "1px solid #238636" }}>
        <div style={{ fontSize: 13, color: "#86efac", lineHeight: 1.7 }}>
          🌍 <strong>How we calculate this:</strong> Every shared trip emits less CO₂ per unit than a dedicated truck. We use ICCT (International Council on Clean Transportation) India HDV emission factors and compare your cargo's proportional share on a shared truck vs. a dedicated truck carrying only your goods.
        </div>
      </div>
    </div>
  );
}

function MyListings({ setScreen }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/trucks/my").then(setListings).catch(() => { }).finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? listings : listings.filter(l => l.status === filter);

  return (
    <div style={{ padding: "2rem", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <div style={S.title}>My Listings</div>
          <div style={S.sub}>All your truck listings and their booking status</div>
        </div>
        <button style={S.btn} onClick={() => setScreen("post_truck")}>+ List a Truck</button>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["all", "open", "in_transit", "completed"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "6px 14px", borderRadius: 20, border: "1px solid #30363d", cursor: "pointer", fontSize: 13,
            background: filter === s ? "#238636" : "transparent", color: filter === s ? "#fff" : "#8b949e",
          }}>
            {s.replace("_", " ").charAt(0).toUpperCase() + s.replace("_", " ").slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#8b949e" }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#8b949e" }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🚛</div>
          <div>No listings found. <span style={{ color: "#58a6ff", cursor: "pointer" }} onClick={() => setScreen("post_truck")}>List a truck</span></div>
        </div>
      ) : (
        filtered.map(l => (
          <div key={l.id} style={{ ...S.card, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{l.from_city} → {l.to_city}</div>
                <div style={{ fontSize: 13, color: "#8b949e", marginTop: 2 }}>
                  {new Date(l.departure_time).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}
                  {l.distance_km && ` · ${l.distance_km} km`}
                </div>
              </div>
              <span style={S.badge(
                l.status === "open" ? "#065f46" : l.status === "in_transit" ? "#1e40af" : "#374151",
                l.status === "open" ? "#d1fae5" : l.status === "in_transit" ? "#dbeafe" : "#e5e7eb"
              )}>{l.status.replace("_", " ").toUpperCase()}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <CapBar used={l.used_weight_kg || 0} total={l.total_weight_kg} label="Weight" />
              <CapBar used={l.used_volume_cuft || 0} total={l.total_volume_cuft} label="Volume" />
            </div>
            <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#8b949e" }}>
              <span>Total: {l.total_weight_kg} kg / {l.total_volume_cuft} cu.ft</span>
              <span>Used: {(l.used_weight_kg || 0).toFixed(0)} kg / {(l.used_volume_cuft || 0).toFixed(1)} cu.ft</span>
              <span>Available: {(l.total_weight_kg - (l.used_weight_kg || 0)).toFixed(0)} kg</span>
              {l.truck_number && <span>🚛 {l.truck_number}</span>}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ── APP ROOT ──────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState(() => {
    const u = localStorage.getItem("tw_user");
    if (!u) return "landing";
    const role = JSON.parse(u)?.role;
    return role === "logistics_company" ? "dashboard" : "home";
  });
  const [bookingTarget, setBookingTarget] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tw_user")); } catch { return null; }
  });

  const onLogin = (u) => {
    setCurrentUser(u);
    setScreen(u.role === "logistics_company" ? "dashboard" : "home");
  };

  const onLogout = () => {
    localStorage.removeItem("tw_token");
    localStorage.removeItem("tw_user");
    setCurrentUser(null);
    setScreen("landing");
  };

  const isCompany = currentUser?.role === "logistics_company";

  const noNavScreens = ["landing", "login", "register_company", "register_customer"];
  const showNav = currentUser && !noNavScreens.includes(screen);

  return (
    <div style={S.page}>
      {showNav && <Nav screen={screen} setScreen={setScreen} onLogout={onLogout} />}
      {screen === "landing" && <Landing setScreen={setScreen} />}
      {screen === "login" && <Login setScreen={setScreen} onLogin={onLogin} />}
      {screen === "register_company" && <RegisterCompany setScreen={setScreen} onLogin={onLogin} />}
      {screen === "register_customer" && <RegisterCustomer setScreen={setScreen} onLogin={onLogin} />}
      {screen === "dashboard" && isCompany && <CompanyDashboard setScreen={setScreen} />}
      {screen === "post_truck" && isCompany && <PostTruck setScreen={setScreen} />}
      {screen === "my_listings" && isCompany && <MyListings setScreen={setScreen} />}
      {screen === "home" && !isCompany && <CustomerHome setScreen={setScreen} setBookingTarget={setBookingTarget} />}
      {screen === "book_space" && !isCompany && bookingTarget && <BookSpace listing={bookingTarget} setScreen={setScreen} />}
      {screen === "my_bookings" && !isCompany && <MyBookings />}
      {screen === "carbon" && !isCompany && <CarbonDashboard />}
    </div>
  );
}
return (
  <nav style={S.nav}>
    <div style={{ fontWeight: 800, fontSize: 18, color: "#0f172a", marginRight: 32, letterSpacing: "-0.5px" }}>
      Truck<span style={{ color: "#2563eb" }}>Wise</span>
    </div>
    {links.map(([s, l]) => (
      <button key={s} onClick={() => setScreen(s)} style={{
        background: "none", border: "none", cursor: "pointer", padding: "6px 12px",
        borderRadius: 6, fontSize: 14, fontWeight: screen === s ? 600 : 500,
        color: screen === s ? "#0f172a" : "#64748b",
        background: screen === s ? "#f1f5f9" : "transparent", transition: "all .15s"
      }}>{l}</button>
    ))}
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ fontSize: 13, color: "#475569", fontWeight: 500 }}>{u?.name}</div>
      <span style={S.badge(isCompany ? "#1e40af" : "#166534", isCompany ? "#eff6ff" : "#f0fdf4")}>
        {isCompany ? "Logistics Co." : "Customer"}
      </span>
      <button onClick={onLogout} style={{ ...S.btnSec, padding: "6px 16px", fontSize: 13 }}>Sign Out</button>
    </div>
  </nav>
);
};

// ── SCREENS ───────────────────────────────────────────────────────────────────

function Landing({ setScreen }) {
  return (
    <div style={{ ...S.page, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "2rem" }}>
      <div style={{ textAlign: "center", maxWidth: 600 }}>
        <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-1.5px", marginBottom: 12, color: "#0f172a" }}>
          Truck<span style={{ color: "#2563eb" }}>Wise</span>
        </div>
        <div style={{ fontSize: 20, color: "#475569", marginBottom: 16, fontWeight: 500 }}>
          Professional Logistics & Freight Sharing
        </div>
        <div style={{ fontSize: 15, color: "#64748b", marginBottom: 48, lineHeight: 1.6 }}>
          The enterprise marketplace for unused truck capacity. Optimize your fleet's efficiency or book partial truckloads with verified logistics partners.
        </div>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={{ ...S.btn, padding: "14px 32px", fontSize: 15 }} onClick={() => setScreen("register_company")}>
            Register as Logistics Partner
          </button>
          <button style={{ ...S.btnSec, padding: "14px 32px", fontSize: 15 }} onClick={() => setScreen("register_customer")}>
            Ship Goods
          </button>
        </div>
        <div style={{ marginTop: 24, fontSize: 14, color: "#64748b" }}>
          Already registered?{" "}
          <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => setScreen("login")}>Sign in</span>
        </div>
      </div>
    </div>
  );
}

function RegisterCompany({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", company_name: "", gst_number: "", address: "", fleet_size: "1-10" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.email || !form.password || !form.name || !form.company_name) return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      await api.post("/auth/register", {
        email: form.email,
        password_hash: form.password,
        name: form.name,
        phone: form.phone,
        role: "logistics_company",
        company_name: form.company_name,
        gst_number: form.gst_number,
        registered_address: form.address,
        fleet_size: form.fleet_size
      }, false);

      const loginData = await api.post("/auth/login", { email: form.email, password_hash: form.password }, false);
      localStorage.setItem("tw_token", loginData.access_token);
      const userData = { role: loginData.role, name: loginData.name, company_name: loginData.company_name };
      localStorage.setItem("tw_user", JSON.stringify(userData));
      onLogin(userData);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 500 }}>
        <div style={{ marginBottom: 24, textAlign: "center" }}>
          <div style={S.title}>Partner Registration</div>
          <div style={S.sub}>List your fleet's available space and maximize revenue</div>
        </div>
        <div style={S.card}>
          <div style={S.row}>
            <div style={S.col}><Input label="Contact Person *" value={form.name} onChange={f("name")} placeholder="Ramesh Kumar" /></div>
            <div style={S.col}><Input label="Phone Number" value={form.phone} onChange={f("phone")} placeholder="+91 98765 43210" /></div>
          </div>
          <Input label="Business Email *" type="email" value={form.email} onChange={f("email")} placeholder="ramesh@vrlogistics.com" />
          <Input label="Password *" type="password" value={form.password} onChange={f("password")} placeholder="Min 8 characters" />

          <div style={{ borderTop: "1px solid #e2e8f0", margin: "24px 0 16px" }} />
          <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", marginBottom: 16 }}>COMPANY DETAILS</div>

          <Input label="Company Name *" value={form.company_name} onChange={f("company_name")} placeholder="VRL Logistics Pvt Ltd" />
          <div style={S.row}>
            <div style={S.col}><Input label="GST Number" value={form.gst_number} onChange={f("gst_number")} placeholder="29AABCV1234A1Z5" /></div>
            <div style={S.col}>
              <Select label="Fleet Size" value={form.fleet_size} onChange={f("fleet_size")}>
                {["1-10", "10-50", "50-100", "100+"].map(s => <option key={s}>{s} trucks</option>)}
              </Select>
            </div>
          </div>
          <Input label="Registered Address" value={form.address} onChange={f("address")} placeholder="123 Industrial Area, Pune" />

          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .7 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Registering..." : "Complete Registration"}
          </button>
          <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" }}>
            Already have an account? <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => setScreen("login")}>Sign in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterCustomer({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", phone: "", customer_type: "individual", business_name: "", customer_gst: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.email || !form.password || !form.name) return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      await api.post("/auth/register", {
        email: form.email,
        password_hash: form.password,
        name: form.name,
        phone: form.phone,
        role: "customer",
        customer_type: form.customer_type,
        company_name: form.business_name,
        gst_number: form.customer_gst
      }, false);

      const loginData = await api.post("/auth/login", { email: form.email, password_hash: form.password }, false);
      localStorage.setItem("tw_token", loginData.access_token);
      const userData = { role: loginData.role, name: loginData.name, company_name: loginData.company_name };
      localStorage.setItem("tw_user", JSON.stringify(userData));
      onLogin(userData);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ marginBottom: 24, textAlign: "center" }}>
          <div style={S.title}>Shipper Registration</div>
          <div style={S.sub}>Book freight capacity seamlessly directly from carriers</div>
        </div>
        <div style={S.card}>
          <div style={{ display: "flex", gap: 8, marginBottom: 24, background: "#f1f5f9", borderRadius: 8, padding: 6 }}>
            {["individual", "small_business"].map(t => (
              <button key={t} onClick={() => setForm({ ...form, customer_type: t })} style={{
                flex: 1, padding: "8px", border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer", transition: "all .15s",
                background: form.customer_type === t ? "#ffffff" : "transparent",
                boxShadow: form.customer_type === t ? "0 1px 2px rgba(0,0,0,0.1)" : "none",
                color: form.customer_type === t ? "#0f172a" : "#64748b", fontWeight: form.customer_type === t ? 600 : 500,
              }}>
                {t === "individual" ? "Individual" : "Business Entity"}
              </button>
            ))}
          </div>
          <Input label="Full Name *" value={form.name} onChange={f("name")} placeholder="Raj Sharma" />
          <div style={S.row}>
            <div style={S.col}><Input label="Email Address *" type="email" value={form.email} onChange={f("email")} placeholder="raj@example.com" /></div>
            <div style={S.col}><Input label="Phone Number" value={form.phone} onChange={f("phone")} placeholder="+91 98765 43210" /></div>
          </div>
          <Input label="Password *" type="password" value={form.password} onChange={f("password")} placeholder="••••••••" />

          {form.customer_type === "small_business" && (
            <>
              <div style={{ borderTop: "1px solid #e2e8f0", margin: "24px 0 16px" }} />
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", marginBottom: 16 }}>BUSINESS DETAILS</div>
              <div style={S.row}>
                <div style={S.col}><Input label="Business Name" value={form.business_name} onChange={f("business_name")} placeholder="Sharma Traders" /></div>
                <div style={S.col}><Input label="GST Number (optional)" value={form.customer_gst} onChange={f("customer_gst")} placeholder="29AABCV..." /></div>
              </div>
            </>
          )}
          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .7 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Registering..." : "Complete Registration"}
          </button>
          <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" }}>
            Already have an account? <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => setScreen("login")}>Sign in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Login({ setScreen, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setErr("");
    try {
      const data = await api.post("/auth/login", { email: form.email, password_hash: form.password }, false);
      localStorage.setItem("tw_token", data.access_token);
      const userData = { role: data.role, name: data.name, company_name: data.company_name, is_subscriber: data.is_subscriber };
      localStorage.setItem("tw_user", JSON.stringify(userData));
      onLogin(userData);
    } catch (e) { setErr("Invalid email or password"); }
    setLoading(false);
  };

  return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-1px", color: "#0f172a" }}>Truck<span style={{ color: "#2563eb" }}>Wise</span></div>
          <div style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Sign in to your account</div>
        </div>
        <div style={S.card}>
          <Input label="Email Address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          <Err msg={err} />
          <button style={{ ...S.btn, width: "100%", marginTop: 8, opacity: loading ? .7 : 1 }} onClick={submit} disabled={loading}>
            {loading ? "Authenticating..." : "Sign In"}
          </button>
          <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "#64748b" }}>
            New to TruckWise?{" "}
            <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => setScreen("register_company")}>Logistics Partner</span>
            {" or "}
            <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 600 }} onClick={() => setScreen("register_customer")}>Shipper</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyDashboard({ setScreen }) {
  const [listings, setListings] = useState([]);
  const u = user();

  useEffect(() => {
    // Shows all platform listings as dashboard info
    api.get("/listings/all").then(setListings).catch(() => { });
  }, []);

  return (
    <div style={{ padding: "2.5rem 2rem", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <div style={S.title}>Welcome back, {u?.name?.split(" ")[0]}</div>
          <div style={S.sub}>Platform overview and your active capacities</div>
        </div>
        <button style={{ ...S.btn, padding: "12px 24px" }} onClick={() => setScreen("post_truck")}>
          + List Capacity
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        <StatCard label="Platform Active Listings" value={listings.filter(l => l.status === "OPEN").length} />
        <StatCard label="Total Platform Listings" value={listings.length} />
        <StatCard label="Account" value={u?.company_name?.split(" ")[0] || "—"} />
      </div>

      <div style={{ ...S.card, marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 20, color: "#0f172a" }}>Recent Platform Listings</div>
        {listings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🚛</div>
            <div style={{ fontWeight: 500 }}>No listings available on the platform yet.</div>
          </div>
        ) : (
          listings.map(l => (
            <div key={l.id} style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: "1.25rem", marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>{l.from_city} → {l.to_city}</div>
                  <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 500 }}>
                    Departs: {new Date(l.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </div>
                </div>
                <span style={S.badge(
                  statusColor[l.status]?.text || "#374151",
                  statusColor[l.status]?.bg || "#f3f4f6"
                )}>
                  {l.status.replace("_", " ")}
                </span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
                <CapBar used={l.used_weight_kg || 0} total={l.total_weight_kg} label="Weight Capacity" />
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 16, fontSize: 13, color: "#475569", fontWeight: 500 }}>
                <span>💰 ₹{l.price_per_kg?.toFixed(2)} / kg</span>
                <span>📦 Total: {l.total_weight_kg} kg</span>
                <span>Available: {(l.total_weight_kg - (l.used_weight_kg || 0)).toFixed(0)} kg</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PostTruck({ setScreen }) {
  const [form, setForm] = useState({
    from_city: "", to_city: "",
    departure_time: "", total_weight_kg: ""
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.from_city || !form.to_city || !form.departure_time || !form.total_weight_kg)
      return setErr("Please fill all required fields");
    setLoading(true); setErr("");
    try {
      await api.post("/listings/create", {
        from_city: form.from_city,
        to_city: form.to_city,
        total_weight_kg: parseFloat(form.total_weight_kg),
        departure_time: new Date(form.departure_time).toISOString()
      });
      setSuccess(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (success) return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...S.card, maxWidth: 480, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: "#0f172a" }}>Listing Created Successfully</div>
        <div style={{ color: "#64748b", fontSize: 15, marginBottom: 24, fontWeight: 500 }}>
          {form.from_city} → {form.to_city}
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button style={S.btn} onClick={() => setScreen("dashboard")}>Go to Dashboard</button>
          <button style={S.btnSec} onClick={() => { setSuccess(false); setForm({ from_city: "", to_city: "", departure_time: "", total_weight_kg: "" }); }}>
            List Another
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "2.5rem 2rem", maxWidth: 720, margin: "0 auto" }}>
      <button style={{ ...S.btnSec, marginBottom: 20, fontSize: 13, padding: "8px 16px" }} onClick={() => setScreen("dashboard")}>← Dashboard</button>
      <div style={{ marginBottom: 28 }}>
        <div style={S.title}>List Available Fleet Capacity</div>
        <div style={S.sub}>Enter route details to allow shippers to book partial space</div>
      </div>

      <div style={S.card}>
        <div style={{ fontWeight: 700, marginBottom: 16, color: "#0f172a", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.5px" }}>Route Details</div>
        <div style={S.row}>
          <div style={S.col}><Input label="Origin City *" value={form.from_city} onChange={f("from_city")} placeholder="Pune" /></div>
          <div style={S.col}><Input label="Destination City *" value={form.to_city} onChange={f("to_city")} placeholder="Mumbai" /></div>
        </div>
        <div style={S.row}>
          <div style={S.col}><Input label="Departure Date & Time *" type="datetime-local" value={form.departure_time} onChange={f("departure_time")} /></div>
          <div style={S.col}><Input label="Total Weight Capacity (kg) *" type="number" value={form.total_weight_kg} onChange={f("total_weight_kg")} placeholder="15000" /></div>
        </div>

        <div style={{ background: "#f1f5f9", borderRadius: 6, padding: "12px 16px", fontSize: 13, color: "#475569", marginBottom: 20, borderLeft: "4px solid #3b82f6", fontWeight: 500 }}>
          Provide the total available capacity. The system will automatically compute remaining space as bookings occur.
        </div>

        <Err msg={err} />
        <button style={{ ...S.btn, width: "100%", marginTop: 8, padding: "14px", fontSize: 15, opacity: loading ? .7 : 1 }} onClick={submit} disabled={loading}>
          {loading ? "Publishing Listing..." : "Publish Capacity"}
        </button>
      </div>
    </div>
  );
}

function CustomerHome({ setScreen, setBookingTarget }) {
  const [form, setForm] = useState({ from_city: "", to_city: "", weight_needed: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [err, setErr] = useState("");

  const search = async () => {
    if (!form.from_city || !form.to_city) return setErr("Please enter origin and destination cities");
    setLoading(true); setErr(""); setSearched(true);
    try {
      const data = await api.get("/listings/all");
      const matched = data.filter(l =>
        l.from_city.toLowerCase() === form.from_city.toLowerCase() &&
        l.to_city.toLowerCase() === form.to_city.toLowerCase() &&
        l.status === "OPEN"
      );
      setResults(matched);
    } catch (e) { setErr("Search failed. Please try again."); }
    setLoading(false);
  };

  return (
    <div style={{ padding: "2.5rem 2rem", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ marginBottom: 32 }}>
        <div style={S.title}>Find Freight Capacity</div>
        <div style={S.sub}>Search verified carriers on your route and book partial space instantly</div>
      </div>

      <div style={{ ...S.card, marginBottom: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 160px auto", gap: 16, alignItems: "flex-end" }}>
          <div>
            <label style={S.label}>Origin City *</label>
            <input style={S.input} placeholder="Pune" value={form.from_city} onChange={e => setForm({ ...form, from_city: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Destination City *</label>
            <input style={S.input} placeholder="Mumbai" value={form.to_city} onChange={e => setForm({ ...form, to_city: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Weight (kg)</label>
            <input style={S.input} type="number" placeholder="500" value={form.weight_needed} onChange={e => setForm({ ...form, weight_needed: e.target.value })} />
          </div>
          <button style={{ ...S.btn, padding: "10px 24px", whiteSpace: "nowrap" }} onClick={search} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
        <Err msg={err} />
      </div>

      {searched && (
        results.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "#64748b" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>No availability found on this route</div>
            <div style={{ fontSize: 14, marginTop: 6 }}>Modify your search criteria or check back later</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 14, color: "#475569", marginBottom: 16, fontWeight: 600 }}>{results.length} listing{results.length !== 1 ? "s" : ""} found</div>
            {results.map(t => (
              <div key={t.id} style={{ ...S.card, marginBottom: 16, transition: "border-color .2s, box-shadow .2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#94a3b8"; e.currentTarget.style.boxShadow = "0 4px 6px rgba(0,0,0,0.05)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.05)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 18, color: "#0f172a", letterSpacing: "-0.5px" }}>{t.from_city} → {t.to_city}</span>
                    </div>
                    <div style={{ fontSize: 14, color: "#64748b", marginBottom: 16, fontWeight: 500 }}>
                      Departure: {new Date(t.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                    <div style={{ marginBottom: 12, maxWidth: 400 }}>
                      <CapBar used={t.used_weight_kg || 0} total={t.total_weight_kg} label="Vehicle Capacity" />
                    </div>
                  </div>
                  <div style={{ textAlign: "right", marginLeft: 24 }}>
                    <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4, fontWeight: 500 }}>Base Rate</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: "#0f172a" }}>
                      ₹{t.price_per_kg?.toFixed(2)}/kg
                    </div>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>chargeable weight</div>
                    <button style={{ ...S.btn, padding: "10px 24px" }} onClick={() => { setBookingTarget(t); setScreen("book_space"); }}>
                      Book Space
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

function BookSpace({ listing, setScreen }) {
  const [form, setForm] = useState({
    weight_kg: "", length_cm: "", width_cm: "", height_cm: "", has_insurance: false
  });
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [err, setErr] = useState("");
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    if (!form.weight_kg || !form.length_cm || !form.width_cm || !form.height_cm)
      return setErr("Please fill all required dimensions and weight");

    setLoading(true); setErr("");
    try {
      const data = await api.post("/bookings/create", {
        pickup_city: listing.from_city,
        drop_city: listing.to_city,
        weight_kg: parseFloat(form.weight_kg),
        length_cm: parseFloat(form.length_cm),
        width_cm: parseFloat(form.width_cm),
        height_cm: parseFloat(form.height_cm),
        has_insurance: form.has_insurance
      });
      if (data.error) throw new Error(data.error);
      setBooking(data);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (booking) return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...S.card, maxWidth: 500, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
        <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, color: "#0f172a" }}>Booking Confirmed</div>
        <div style={{ color: "#64748b", fontSize: 15, marginBottom: 24, fontWeight: 500 }}>{listing.from_city} → {listing.to_city}</div>

        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: 20, marginBottom: 24, textAlign: "left" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, color: "#0f172a" }}>
            <span>Total Payable</span><span>₹{booking.total_price?.toFixed(2)}</span>
          </div>
        </div>

        <button style={{ ...S.btn, width: "100%", padding: "14px" }} onClick={() => setScreen("home")}>Return to Search</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: "2.5rem 2rem", maxWidth: 640, margin: "0 auto" }}>
      <button style={{ ...S.btnSec, marginBottom: 20, fontSize: 13, padding: "8px 16px" }} onClick={() => setScreen("home")}>← Back to Results</button>
      <div style={{ marginBottom: 28 }}>
        <div style={S.title}>Reserve Freight Space</div>
        <div style={S.sub}>{listing.from_city} → {listing.to_city} · Departs {new Date(listing.departure_time).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</div>
      </div>

      <div style={S.card}>
        <div style={{ fontWeight: 700, marginBottom: 20, color: "#0f172a", fontSize: 13, textTransform: "uppercase", letterSpacing: "0.5px" }}>Consignment Details</div>
        <Input label="Actual Weight (kg) *" type="number" value={form.weight_kg} onChange={f("weight_kg")} placeholder="500" />

        <div style={{ fontWeight: 600, fontSize: 13, color: "#475569", marginBottom: 12, marginTop: 8 }}>Package Dimensions (cm) *</div>
        <div style={S.row}>
          <div style={S.col}><Input label="Length" type="number" value={form.length_cm} onChange={f("length_cm")} placeholder="100" /></div>
          <div style={S.col}><Input label="Width" type="number" value={form.width_cm} onChange={f("width_cm")} placeholder="80" /></div>
          <div style={S.col}><Input label="Height" type="number" value={form.height_cm} onChange={f("height_cm")} placeholder="60" /></div>
        </div>

        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "12px 16px", fontSize: 13, color: "#475569", marginBottom: 20, fontWeight: 500 }}>
          Note: Billed amount is calculated using the higher of actual weight or volumetric weight.
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, padding: "16px", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <input type="checkbox" id="ins" checked={form.has_insurance} onChange={e => setForm({ ...form, has_insurance: e.target.checked })} style={{ width: 18, height: 18, accentColor: "#0f172a" }} />
          <label htmlFor="ins" style={{ fontSize: 14, cursor: "pointer", fontWeight: 500, color: "#1e293b" }}>Opt-in for Cargo Insurance coverage</label>
        </div>

        <Err msg={err} />
        <button style={{ ...S.btn, width: "100%", padding: "14px", fontSize: 15, opacity: loading ? .7 : 1 }} onClick={submit} disabled={loading}>
          {loading ? "Processing..." : "Confirm Booking & Calculate Price"}
        </button>
      </div>
    </div>
  );
}

// ── APP ROOT ──────────────────────────────────────────────────────────────────

export default function App() {
  const [screen, setScreen] = useState(() => {
    const u = localStorage.getItem("tw_user");
    if (!u) return "landing";
    const role = JSON.parse(u)?.role;
    return role === "logistics_company" ? "dashboard" : "home";
  });
  const [bookingTarget, setBookingTarget] = useState(null);
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tw_user")); } catch { return null; }
  });

  const onLogin = (u) => {
    setCurrentUser(u);
    setScreen(u.role === "logistics_company" ? "dashboard" : "home");
  };

  const onLogout = () => {
    localStorage.removeItem("tw_token");
    localStorage.removeItem("tw_user");
    setCurrentUser(null);
    setScreen("landing");
  };

  const isCompany = currentUser?.role === "logistics_company";

  const noNavScreens = ["landing", "login", "register_company", "register_customer"];
  const showNav = currentUser && !noNavScreens.includes(screen);

  return (
    <div style={S.page}>
      {showNav && <Nav screen={screen} setScreen={setScreen} onLogout={onLogout} />}
      {screen === "landing" && <Landing setScreen={setScreen} />}
      {screen === "login" && <Login setScreen={setScreen} onLogin={onLogin} />}
      {screen === "register_company" && <RegisterCompany setScreen={setScreen} onLogin={onLogin} />}
      {screen === "register_customer" && <RegisterCustomer setScreen={setScreen} onLogin={onLogin} />}
      {screen === "dashboard" && isCompany && <CompanyDashboard setScreen={setScreen} />}
      {screen === "post_truck" && isCompany && <PostTruck setScreen={setScreen} />}
      {screen === "home" && !isCompany && <CustomerHome setScreen={setScreen} setBookingTarget={setBookingTarget} />}
      {screen === "book_space" && !isCompany && bookingTarget && <BookSpace listing={bookingTarget} setScreen={setScreen} />}
    </div>
  );
}
