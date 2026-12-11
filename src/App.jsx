import { useState, useEffect } from "react";
import "./App.css";
import ReferEarnBanner from "./components/referEarBanner/ReferEarnBanner";
import SwapCenterBanner from "./components/swapCenterBanner/swapCenterBanner";
import BonusVEsBanner from "./components/bonusVEsBanner/BonusVEsBanner";
import CaptchaTasksBanner from "./components/captchaTaskBanner/captchaTaskBanner";
import ExchangeCenterBanner from "./components/exchangeCenterBanner/ExchangeCenterBanner";
function generateReferralCode(){
  return `VELOOP-${Date.now()}`;
}
const rewards = [
  { id: 1, name: "Amazon Gift Card", points: 500, icon: "🎁" },
  { id: 2, name: "Shopping Voucher", points: 750, icon: "🛍️" },
  { id: 3, name: "Movie Ticket", points: 300, icon: "🎬" },
  { id: 4, name: "Coffee Voucher", points: 200, icon: "☕" },
];

const initialHistory = [
  { id: 1, title: "Welcome Bonus", type: "Earned", points: 500, date: "Today" },
  { id: 2, title: "Daily Login", type: "Earned", points: 100, date: "Yesterday" },
];

function App() {
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("veloopUser") || "null")
  );
  const [points, setPoints] = useState(() =>
    Number(localStorage.getItem("veloopPoints") || 1200)
  );
  const [history, setHistory] = useState(() =>
    JSON.parse(localStorage.getItem("veloopHistory") || "null") || initialHistory
  );
  const [users, setUsers] = useState(() =>
    JSON.parse(localStorage.getItem("veloopUsers") || "[]")
  );
  const [userSearch, setUserSearch] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "",referralCode:"", });
  const [message, setMessage]=useState("");
  const [notifications, setNotifications] = useState(() =>
  JSON.parse(localStorage.getItem("veloopNotifications") || "[]")
);
  useEffect(() => {
    localStorage.setItem("veloopUser", JSON.stringify(user));
    localStorage.setItem("veloopPoints", points);
    localStorage.setItem("veloopHistory", JSON.stringify(history));
    localStorage.setItem("veloopUsers",JSON.stringify(users));
    localStorage.setItem("veloopNotifications", JSON.stringify(notifications));
  }, [user, points, history, users, notifications]);
  function addNotification(text) {
    const newNotification ={
      id: Date.now(),
      text: text,
      date: new Date().toLocaleString(),
    };
    setNotifications(old =>
    [newNotification, ...old]);
  }
  function addTransaction(title, type, amount) {
    const transaction ={
      id: Date.now(),
      title,
      type,
      points: amount,
      date: new Date().toLocaleDateString(),
    };
  
    setHistory(old => 
  [transaction, ...old]);
    setPoints(old =>
      type === "Earned" 
        ? old + amount 
        : old - amount
    );
    if (user?.email){
      setUsers(oldUsers =>
        oldUsers.map(savedUser =>
          (savedUser.email ?? "").toLowerCase() ===
  user.email.toLowerCase()
            ? {
                 ...savedUser,
                 points: (savedUser.points ?? points) +
                 (type === "Earned" ? amount : -amount),
                    history: [
                      transaction,
                      ...(savedUser.history ||
  []),
                    ],
                  }
                :savedUser  
          )
       );
    }
  }

  function handleAuth(e) {
    e.preventDefault();
    setMessage("");

    if (form.email.toLowerCase() === "admin@veloop.com") {
      setUser({ name: "Admin", email: form.email, role: "admin", referralCode: "VELOOP-ADMIN" });
      setPage("admin");
      return;
    }

    if (authMode === "register") {
      const exists = users.some(
        u => u.email.toLowerCase() === form.email.toLowerCase()
      );

      if (exists) {
        setMessage("This email is already registered.");
        return;
      }
      const enteredReferralCode = form.referralCode.trim().toUpperCase();
      if (enteredReferralCode && users.some(u =>
        u.referralCode?.toUpperCase() === enteredReferralCode &&
        u.email.trim().toLowerCase() === form.email.trim().toLowerCase()
      )) {
        setMessage("You cannot use your own referral code!");
        return;
      }
      const referrer= enteredReferralCode 
        ? users.find(u => u.referralCode?.toUpperCase() === 
      enteredReferralCode)
        : null;
      if (enteredReferralCode && !referrer){
        setMessage("Invalid referral code!");
        return;
      }
      const newUser = {
        name: form.name,
        email: form.email.trim().toLowerCase(),
        password: form.password,
        points:1200,
        referralCode: generateReferralCode(),
        referredBy:referrer ? referrer.email :"", 
        history: initialHistory,
        referralBonusAwarded: false,  
      };

       setUsers(old => {
        if(!referrer){
          return [...old,newUser];
        }
  const referrerIndex = old.findIndex(u =>
    String(u.email ?? "").trim().toLowerCase() ===
    String(referrer.email ?? "").trim().toLowerCase()
  );

  if (referrerIndex === -1) {
    return [...old, newUser];
  }

  const referrerUser = old[referrerIndex];

  const alreadyReferred = (referrerUser.referredUsers || []).some(email =>
    String(email).trim().toLowerCase() === newUser.email
  );

  if (alreadyReferred) {
    return [...old, newUser];
  }

  const updatedUsers = old.map((u, index) =>
    index === referrerIndex
      ? {
          ...u,
          referredUsers: [
            ...(u.referredUsers || []),
            newUser.email
          ],
          points: (u.points ?? 1200) + 500,
          history: [
            ...(u.history || []),
            {
              id: Date.now(),
              title: "Referral Bonus",
              type: "Earned",
              points: 500,
              date: new Date().toLocaleDateString()
            }
          ]
        }
      : u
  );

  return [...updatedUsers, newUser];
});
      setUser({ name: newUser.name, 
        email: newUser.email, 
        role: "user" ,
        referralCode:newUser.referralCode});
      setPoints(newUser.points);
      setHistory(initialHistory);
      setPage("dashboard");
    } else {
      const found = users.find(
        u => (u.email || "").trim().toLowerCase() === form.email.trim().toLowerCase()
          && u.password === form.password
      );

      if (!found) {
        setMessage("Invalid email or password. Please register first.");
        return;
      }

      setUser({ name: found.name,
         email: found.email,
          role: "user",
          referralCode:found.referralCode });
      setPoints(found.points ?? 1200); 
      setHistory(found.history || initialHistory); 
    }
  }

  function redeemReward(reward) {
    if (points < reward.points) {
      setMessage("Not enough points to redeem this reward.");
      return;
    }

    addTransaction(reward.name, "Redeemed", reward.points);
    setMessage(`${reward.name} redeemed successfully!`);
    addNotification(`${reward.name} redeemed successfully!`);
  }

  function logout() {
    setUser(null);
    setPage("dashboard");
    setMessage("");
    localStorage.removeItem("veloopUser");
  }

  async function copyReferral() {
    try {
      await navigator.clipboard.writeText(user.referralCode);
      setMessage("Referral code copied!");
    } catch {
      setMessage("Copy is not available in this browser.");
    }
  }

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand auth-brand">
            <span className="brand-icon">V</span>
            <span className="brand-light">Veloop</span>
            <span className="brand-light">Rewards</span>
          </div>

          <h1>{authMode === "login" ? "Welcome back!" : "Create your account"}</h1>
          <p className="muted">
            {authMode === "login"
              ? "Login to manage your rewards and points."
              : "Join Veloop and start earning rewards."}
          </p>

          <form onSubmit={handleAuth}>
            {authMode === "register" && (
              <input
                placeholder="Full name"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
            {authMode === "register" && (
            <input
              type="text"
              placeholder="Referral Code(optional)"
              value={form.referralCode}
              onChange={(e)=>
                setForm({ ...form, referralCode:e.target.value })}
            /> 
            )} 
            {message && <p className="message">{message}</p>}

            <button className="primary-btn full-btn">
              {authMode === "login" ? "Login" : "Create Account"}
            </button>
          </form>

          <p className="switch-auth">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}
            <button onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setMessage("");
            }}>
              {authMode === "login" ? " Register" : " Login"}
            </button>
          </p>

          <p className="demo-note">
            Demo admin: admin@veloop.com (any password)
          </p>
        </div>
      </div>
    );
  }

  const menu = [
    { id: "dashboard", icon: "▦", label: "Dashboard" },
    { id: "rewards", icon: "🎁", label: "Rewards" },
    { id: "referral", icon: "♧", label: "Referrals" },
    { id: "history", icon: "↻", label: "Transactions" },
    ...(user.role === "admin"
      ? [{ id: "admin", icon: "⚙", label: "Admin Panel" }]
      : []),
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">V</span>
          <span>Veloop<span className="brand-light"> Rewards</span></span>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {menu.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => {
                setPage(item.id);
                setMessage("");
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role === "admin" ? "Administrator" : "Member"}</small>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>↪ Logout</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {menu.find(item => item.id === page)?.label || "Dashboard"}
            </h2>
            <p>Welcome back, {user.name}!</p>
          </div>
          <div className="top-user">
            <span
              onClick={() => setPage("notifications")}
              style={{ cursor: "pointer" }}
              >🔔
            </span>
            <div className="avatar">S</div>
          </div>
        </header>

        {message && (
          <div className="message-banner">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {page === "dashboard" && (
          <>
            <section className="welcome-banner">
              <div>
                <p>YOUR REWARDS JOURNEY</p>
                <h1>Earn more. Redeem more.</h1>
                <span>Every action brings you closer to exciting rewards.</span>
                <button onClick={() => setPage("rewards")}>
                  Explore Rewards →
                </button>
              </div>
              <div className="banner-gift">🎁</div>
            </section>
              <ReferEarnBanner onExplore={() =>
                setPage("referral")}/>
                <SwapCenterBanner onExplore={() => setPage("swap")} />
                  <BonusVEsBanner onExplore={() => setPage("bonus")} />
                    <CaptchaTasksBanner onExplore={() => setPage("captcha")} />
                      <ExchangeCenterBanner onExplore={() => setPage("exchange")}/>
                <section className="stats-grid">
              <div className="stat-card purple">
                <span>⭐</span>
                <p>Total Points</p>
                <h2>{points.toLocaleString()}</h2>
                <small>Available balance</small>
              </div>
              <div className="stat-card">
                <span>🎁</span>
                <p>Rewards Available</p>
                <h2>{rewards.length}</h2>
                <small>Choose your reward</small>
              </div>
              <div className="stat-card">
                <span>↗</span>
                <p>Transactions</p>
                <h2>{history.length}</h2>
                <small>Total activities</small>
              </div>
            </section>

            <section className="section-block">
              <div className="section-title">
                <h2>Popular Rewards</h2>
                <button onClick={() => setPage("rewards")}>View all →</button>
              </div>
              <div className="reward-grid">
                {rewards.slice(0, 3).map(reward => (
                  <div className="reward-card" key={reward.id}>
                    <div className="reward-icon">{reward.icon}</div>
                    <h3>{reward.name}</h3>
                    <p>{reward.points} points</p>
                    <button onClick={() => redeemReward(reward)}>
                      Redeem Now
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <TransactionList history={history.slice(0, 4)} />
          </>
        )}
        {page === "captcha" && (
  <section className="section-block">
    <h2>Captcha Tasks</h2>
    <p>Complete eligible captcha tasks and verify your activity to earn rewards.</p>

    <div className="how-it-works-card">
      <h3>How it works</h3>
      <p>1. Choose an eligible task.</p>
      <p>2. Complete the captcha verification.</p>
      <p>3. Receive rewards after successful completion.</p>
    </div>

    <button onClick={() => setPage("dashboard")}>
      Back to Dashboard
    </button>
  </section>
)}
{page === "exchange" && (
  <section className="section-block">
    <h2>Exchange Center</h2>
    <p>
      Explore supported exchange options and redeem your
      eligible VEs for exciting rewards.
    </p>

    <div className="how-it-works-card">
      <h3>How it works</h3>
      <p>1. Review available exchange options.</p>
      <p>2. Choose an eligible reward.</p>
      <p>3. Confirm your exchange.</p>
    </div>

    <button onClick={() => setPage("dashboard")}>
      Back to Dashboard
    </button>
  </section>
)}
{page === "swap" && (
  <section className="section-block">
    <h2>Swap Center</h2>
    <p>
      Swap supported VEs into SVEs and explore available options.
    </p>

    <div className="how-it-works-card">
      <h3>How it works</h3>
      <p>1. Review the supported swap options.</p>
      <p>2. Choose the eligible amount.</p>
      <p>3. Confirm your swap.</p>
    </div>

    <button onClick={() => setPage("dashboard")}>
      Back to Dashboard
    </button>
  </section>
)}
{page === "bonus" && (
  <section className="section-block">
    <h2>Bonus VEs</h2>
    <p>
      Discover eligible campaigns and special activities to unlock bonus opportunities.
    </p>

    <div className="how-it-works-card">
      <h3>How it works</h3>
      <p>1. Explore eligible campaigns.</p>
      <p>2. Complete the required activities.</p>
      <p>3. Receive bonus VEs after successful completion.</p>
    </div>

    <button onClick={() => setPage("dashboard")}>
      Back to Dashboard
    </button>
  </section>
)}
        {page === "notifications" && (
          <section className="section-block">
            <h2>Notifications</h2>
            <p>Stay Updated with your rewards activity.</p>
            {notifications.length === 0 ? (
              <p>No notifications yet</p>
            ) : (
              notifications.map((item) => (
                <div key={item.id}
          className="stat-card">
            <h3>{item.text}</h3>
            <p>{item.date}</p>
          </div>
              ))
            )}
            <button onClick={() => setPage("dashboard")}>
              Back to Dashboard
            </button>
          </section>
        )}
        {page === "rewards" && (
          <section className="section-block">
            <div className="balance-strip">
              <span>⭐ Your available balance</span>
              <strong>{points.toLocaleString()} points</strong>
            </div>
            <h2>Explore Rewards</h2>
            <p className="muted">Choose a reward and redeem your points.</p>
            <div className="reward-grid">
              {rewards.map(reward => (
                <div className="reward-card" key={reward.id}>
                  <div className="reward-icon">{reward.icon}</div>
                  <h3>{reward.name}</h3>
                  <p>{reward.points} points</p>
                  <button onClick={() => redeemReward(reward)}>
                    Redeem Now
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === "referral" && (
          <section className="referral-card">
            <div className="referral-icon">👥</div>
            <h1>Invite friends. Earn rewards.</h1>
            <p>Share your referral code with friends and grow your Veloop community.</p>
            <div className="referral-code">
              <strong>{user.referralCode}</strong>
              <button onClick={copyReferral}>Copy Code</button>
            </div>  
            <div className="referral-info">
              <h3>How it works</h3>
              <p>1. Share your referral code with friends.</p>
              <p>2. Your friends register using your code.</p>
              <p>3. Earn bonus points when referrals are verified.</p>
            </div>
            <p className="muted">
              Referral tracking and bonus credits require backend integration.
            </p>
          </section>
        )}

        {page === "history" && (
          <section className="section-block">
            <h2>Transaction History</h2>
            <p className="muted">Track all your points activity.</p>
            <TransactionList history={history} />
          </section>
        )}

        {page === "admin" && user.role === "admin" && (
          <section className="section-block">
            <h2>Admin Overview</h2>
            <p className="muted">Welcome to the Veloop administration panel.</p>
            <div className="stats-grid">
              <div className="stat-card purple">
                <span>👥</span>
                <p>Registered Users</p>
                <h2>{users.length}</h2>
              </div>
              <div className="stat-card">
                <span>🎁</span>
                <p>Available Rewards</p>
                <h2>{rewards.length}</h2>
              </div>
              <div className="stat-card">
                <span>↗</span>
                <p>Transactions</p>
                <h2>{history.length}</h2>
              </div>
            </div>

            <h2 className="admin-heading">Registered Members</h2>
            <div className="search-box">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={userSearch}
              onChange={(e) =>
            setUserSearch(e.target.value)}    
            />
            <button onClick={() =>
              setUserSearch("")}>Clear</button>
            </div>  
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => 
                  String(u.name || 
                    "").toLowerCase().includes(userSearch.toLowerCase()) ||
                  String(u.email || 
                    "").toLowerCase().includes(userSearch.toLowerCase())
                  ).map((u,i) => (
                    <tr key={i}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td><span className="status">Active</span></td>
                      <td>
                        <button onClick={() => {
                          if (u.email.toLowerCase() === "admin@veloop.com") {
                            alert("admin account cannot be deleted!");
                            return;
                          }
                          if (window.confirm("are you sure want to delete this member?")){
                            setUsers(old => old.filter(member => member.email !==u.email));
                          }
                        }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {userSearch.trim() !== "" &&
                    users.filter(u =>
                      String(u.name ||
                        "").toLowerCase().includes(userSearch.toLowerCase()) ||
                      String(u.email ||
                        "").toLowerCase().includes(userSearch.toLowerCase())
                      ).length === 0 && (
                    <tr><td colSpan="4">No Matching members found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <footer>© 2026 Veloop Rewards. All rights reserved.</footer>
      </main>
    </div>
  );
}
function TransactionList({ history }) {
  return (
    <section className="section-block">
      <div className="section-title">
        <h2>Recent Transactions</h2>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Activity</th>
              <th>Type</th>
              <th>Points</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map(item => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>
                  <span className={item.type === "Earned" ? "status" : "used"}>
                    {item.type}
                  </span>
                </td>
                <td className={item.type === "Earned" ? "positive" : "negative"}>
                  {item.type === "Earned" ? "+" : "-"}{item.points}
                </td>
                <td>{item.date}</td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr><td colSpan="4">No transactions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;