import React from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../common/CorporateIcons';
import '../../styles/footer.css';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand & Bio */}
          <div className="footer-col footer-brand">
            <Link to="/" className="footer-logo">
              <BrandMark size={24} />
              <span className="brand-name">NOKO Tech</span>
            </Link>
            <p className="footer-desc">
              Empowering engineers and technology leaders with structured insights,
              architectural blueprints, and practical software engineering guides.
            </p>
          </div>

          {/* Column 2: Core Categories */}
          <div className="footer-col">
            <h4 className="footer-heading">Categories</h4>
            <ul className="footer-links">
              <li>
                <Link to="/category/software-development">Software Development</Link>
              </li>
              <li>
                <Link to="/category/artificial-intelligence-machine-learning">
                  AI &amp; Machine Learning
                </Link>
              </li>
              <li>
                <Link to="/category/web-and-mobile-app-development">
                  Web &amp; Mobile App Development
                </Link>
              </li>
              <li>
                <Link to="/category/technology-and-innovation">
                  Technology &amp; Innovation
                </Link>
              </li>
              <li>
                <Link to="/category/cybersecurity">Cybersecurity</Link>
              </li>
              <li>
                <Link to="/category/cloud-computing">Cloud Computing</Link>
              </li>
              <li>
                <Link to="/category/industry-insights">Industry Insights</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Publication */}
          <div className="footer-col">
            <h4 className="footer-heading">Publication</h4>
            <ul className="footer-links">
              <li>
                <Link to="/about">About NOKO Tech</Link>
              </li>
              <li>
                <Link to="/blog">All Articles</Link>
              </li>
              <li>
                <Link to="/authors">Editorial Authors</Link>
              </li>
              <li>
                <a href="/#newsletter">Newsletter</a>
              </li>
              <li>
                <Link to="/admin/login">Staff CMS Portal</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Connect */}
          <div className="footer-col">
            <h4 className="footer-heading">Connect</h4>
            <ul className="footer-links">
              <li>
                <a href="https://github.com/CNavinKumar/blog" target="_blank" rel="noopener noreferrer">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <Link to="/search">Search Articles</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {currentYear} NOKO Tech. All rights reserved. Built with the MERN Stack.
          </p>
          <div className="footer-legal">
            <Link to="/about">Editorial Policy</Link>
            <span className="dot">•</span>
            <Link to="/authors">Contributors</Link>
            <span className="dot">•</span>
            <Link to="/admin/login">CMS</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
