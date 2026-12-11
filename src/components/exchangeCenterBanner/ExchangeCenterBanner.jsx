import "./ExchangeCenterBanner.css";

function ExchangeCenterBanner({ onExplore }) {
  return (
    <section className="exchange-center-banner">
      <div className="exchange-center-content">
        <span className="banner-label">REWARDS & REDEMPTION</span>

        <h2>Turn your VEs into exciting rewards.</h2>

        <p>
          Explore supported exchange options and redeem your
          eligible VEs for exciting rewards.
        </p>

        <button onClick={onExplore}>
          Explore Exchange Center →
        </button>
      </div>

      <div className="exchange-center-visual" aria-hidden="true">
        <div className="exchange-card">VE</div>
        <div className="exchange-arrow">↔</div>
        <div className="exchange-reward">★</div>
      </div>
    </section>
  );
}

export default ExchangeCenterBanner;