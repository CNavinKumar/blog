import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../../components/common/Breadcrumb';
import { TargetIcon, LayersIcon, ShieldIcon } from '../../components/common/CorporateIcons';
import { authorService } from '../../services/authorService';
import { resolveMediaUrl } from '../../services/api';
import { sampleAuthors } from '../../data/sampleAuthors';

function AboutPage() {
  const breadcrumbs = [{ label: 'About Us' }];
  const [team, setTeam] = useState(sampleAuthors);

  useEffect(() => {
    authorService
      .getAuthors()
      .then((res) => {
        if (res.success && res.data.length > 0) {
          setTeam(res.data);
        }
      })
      .catch(() => {
        setTeam(sampleAuthors);
      });
  }, []);

  return (
    <div style={{ padding: '48px 0 80px 0', backgroundColor: '#ffffff' }}>
      <div className="container">
        <Breadcrumb items={breadcrumbs} />

        {/* Hero Banner */}
        <div style={{ maxWidth: '780px', margin: '0 auto 64px auto', textAlign: 'center' }}>
          <span className="badge badge-primary" style={{ marginBottom: '12px' }}>
            About NOKO Tech
          </span>
          <h1 style={{ fontSize: 'var(--text-4xl)', marginBottom: '16px' }}>
            Engineering Clarity in an Era of Complexity
          </h1>
          <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
            NOKO Tech is an independent corporate technology publication dedicated to
            full-stack software engineering, applied machine learning, cloud infrastructure,
            and application security.
          </p>
        </div>

        {/* Editorial Values Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            marginBottom: '80px',
          }}
        >
          <div
            style={{
              padding: '32px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <TargetIcon size={28} />
            </div>
            <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: '8px' }}>Production-Tested Insights</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              Every architectural guide, code pattern, and deployment blueprint is grounded in
              real production workflows and engineering trade-offs.
            </p>
          </div>

          <div
            style={{
              padding: '32px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <LayersIcon size={28} />
            </div>
            <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: '8px' }}>Structured Technical Depth</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              From React domain boundaries to hybrid retrieval pipelines and zero-trust Express guards,
              we document the mechanics behind reliable systems.
            </p>
          </div>

          <div
            style={{
              padding: '32px',
              backgroundColor: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <ShieldIcon size={28} />
            </div>
            <h3 style={{ fontSize: 'var(--text-xl)', marginBottom: '8px' }}>Clear, Practical Writing</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
              Our editorial standard prioritizes clarity, maintainability, and actionable guidance
              without marketing noise.
            </p>
          </div>
        </div>

        {/* Meet the Editorial & Engineering Team */}
        <div>
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 48px auto' }}>
            <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
              Our Contributors
            </span>
            <h2 style={{ fontSize: 'var(--text-3xl)' }}>Meet Our Technical Authors</h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-base)' }}>
              The seven engineering leads and domain specialists who author NOKO Tech articles.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '28px',
            }}
          >
            {team.map((member) => (
              <Link
                key={member._id || member.username}
                to={`/authors/${member.username}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: '32px 24px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-sm)',
                  textDecoration: 'none',
                }}
              >
                <img
                  src={resolveMediaUrl(member.avatar)}
                  alt={member.name}
                  style={{
                    width: '92px',
                    height: '92px',
                    borderRadius: 'var(--radius-full)',
                    objectFit: 'cover',
                    marginBottom: '16px',
                    border: '3px solid var(--color-primary-light)',
                  }}
                />
                <h4 style={{ fontSize: 'var(--text-xl)', marginBottom: '2px', color: 'var(--color-text-primary)' }}>
                  {member.name}
                </h4>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                  @{member.username}
                </div>
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-primary)',
                    fontWeight: 'var(--font-semibold)',
                    marginBottom: '12px',
                  }}
                >
                  {member.role}
                </div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {member.bio}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
