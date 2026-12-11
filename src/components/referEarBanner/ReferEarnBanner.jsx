import "./ReferEarnBanner.css";
function ReferEarnBanner({ onExplore }) {
  return (
    <section className="refer-earn-banner">
      <div className="refer-earn-content">
        <span className="banner-label">GROW WITH VELOOP</span>

        <h2>Share the joy. Earn together.</h2>

        <p>
          Invite your friends to Veloop and build a rewarding
          community together.
        </p>

        <button
          className="refer-earn-btn"
          onClick={onExplore}
        >
          Invite Friends →
        </button>
      </div>

      <div className="refer-earn-visual" aria-hidden="true">
        <div className="refer-circle">
          <span>👥</span>
        </div>
        <div className="refer-gift">🎁</div>
        <div className="refer-coins">✦</div>
      </div>
    </section>
  );
}

export default ReferEarnBanner;