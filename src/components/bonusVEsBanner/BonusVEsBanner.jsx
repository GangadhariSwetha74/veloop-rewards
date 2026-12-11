import "./BonusVEsBanner.css";

function BonusVEsBanner({ onExplore }) {
  return (
    <section className="bonus-ves-banner">
      <div className="bonus-ves-content">
        <span className="banner-label">EXCLUSIVE REWARDS</span>

        <h2>More activities. More bonus VEs.</h2>

        <p>
          Discover eligible campaigns and special activities.
          Complete them to unlock exciting bonus opportunities.
        </p>

        <button onClick={onExplore}>
          Explore Bonus VEs →
        </button>
      </div>

      <div className="bonus-ves-visual" aria-hidden="true">
        <div className="bonus-coin">VE</div>
        <div className="bonus-sparkle">✦</div>
        <div className="bonus-reward">+</div>
      </div>
    </section>
  );
}

export default BonusVEsBanner;