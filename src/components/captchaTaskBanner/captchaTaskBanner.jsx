import "./captchaTaskBanner.css";
function CaptchaTasksBanner({ onExplore }) {
  return (
    <section className="captcha-tasks-banner">
      <div className="captcha-tasks-content">
        <span className="banner-label">QUICK & EASY TASKS</span>

        <h2>Complete tasks. Earn rewards.</h2>

        <p>
          Take on eligible captcha tasks, complete the verification,
          and earn rewards for your successful activities.
        </p>

        <button onClick={onExplore}>
          Explore Captcha Tasks →
        </button>
      </div>

      <div className="captcha-tasks-visual" aria-hidden="true">
        <div className="captcha-card">
          <span>✓</span>
          <div className="captcha-lines">
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>
        <div className="captcha-check">✓</div>
      </div>
    </section>
  );
}

export default CaptchaTasksBanner;