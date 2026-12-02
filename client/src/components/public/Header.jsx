import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { BrandMark, SearchIcon, MenuIcon, CloseIcon } from '../common/CorporateIcons';
import '../../styles/header.css';

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" onClick={closeMobileMenu}>
          <BrandMark size={26} />
          <span className="brand-name">NOKO Tech</span>
        </Link>

        {/* Desktop & Mobile Navigation */}
        <nav className={`nav-menu ${isMobileMenuOpen ? 'nav-menu-open' : ''}`} aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={closeMobileMenu}
          >
            Home
          </NavLink>
          <NavLink
            to="/blog"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={closeMobileMenu}
          >
            Blog
          </NavLink>
          <NavLink
            to="/authors"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={closeMobileMenu}
          >
            Authors
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={closeMobileMenu}
          >
            About
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="header-actions">
          <Link to="/search" className="search-btn" title="Search articles" aria-label="Search articles">
            <SearchIcon size={18} />
          </Link>
          <Link to="/admin/login" className="btn btn-outline admin-link">
            CMS Portal
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={toggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
