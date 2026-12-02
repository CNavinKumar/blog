import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/hero.css';

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="container hero-inner">
        <div className="hero-badge">
          <span className="hero-badge-dot"></span>
          <span>Official Corporate Engineering Publication</span>
        </div>

        <h1 className="hero-title">
          Empowering Innovation <br className="hero-br" />
          Through Technology
        </h1>

        <p className="hero-subtitle">
          Architectural blueprints, full-stack development tutorials, AI research updates,
          and cloud security case studies written by developers, for developers.
        </p>

        <div className="hero-actions">
          <Link to="/blog" className="btn btn-primary hero-btn">
            Explore All Articles →
          </Link>
          <a href="#categories" className="btn btn-outline hero-btn-secondary">
            Browse Categories
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
