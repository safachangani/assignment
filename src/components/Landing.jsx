import "./landing.css";

export default function Landing({ onJoin }) {
  return (
    <div className="landing-page-lo-fi">
      <div className="nav">
        <div className="logo-placeholder" />
        <div className="navbar">
          <div className="text-wrapper">Nav 1</div>
          <div className="text-wrapper">Nav 2</div>
          <div className="text-wrapper">Nav 3</div>
          <div className="text-wrapper">Nav 4</div>
        </div>
        <div className="frame">
          <div className="div" style={{ cursor: "pointer" }} onClick={onJoin}>Sign In</div>
          <div className="sign-in-button" style={{ cursor: "pointer" }} onClick={onJoin}>
            <div className="text-wrapper-2">Join as a Creator</div>
          </div>
        </div>
      </div>
      <div className="hero">
        <div className="text-wrapper-3">PLACEHOLDER EYEBROW TEXT</div>
        <p className="p">Lo-Fi Dummy Headline Goes Here</p>
        <p className="text-wrapper-4">
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>
        <div className="CTA-row">
          <button className="primary-button">
            <div className="text-wrapper-2">Get Started</div>
          </button>
          <button className="secondary-button">
            <div className="text-wrapper-5">Learn More</div>
          </button>
        </div>
        <div className="hero-image">
          <div className="text-wrapper-6">IMAGE PLACEHOLDER</div>
        </div>
      </div>
    </div>
  );
}