import "./swapCenterBanner.css";
function SwapCenterBanner({ onExplore }) {
  return (
    <section className="swap-center-banner">
      <div className="swap-center-content">
        <span className="banner-label">SMART REWARDS EXCHANGE</span>
        <h2>Swap your VEs. Unlock more rewards.</h2>
        <p>
          Exchange supported reward points with ease.
          Explore your options and make every VE count.
        </p>
        <button onClick={onExplore}>
          Explore Swap Center →
        </button>
      </div>

      <div className="swap-center-visual" aria-hidden="true">
        <div className="swap-card">VE</div>
        <div className="swap-arrow">⇄</div>
        <div className="swap-card swap-card-secondary">SVE</div>
      </div>
    </section>
  );
}

export default SwapCenterBanner;