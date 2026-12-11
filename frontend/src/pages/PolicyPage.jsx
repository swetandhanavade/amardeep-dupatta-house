import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import "./PolicyPage.css";

export default function PolicyPage({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "privacy-policy";

  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    api
      .get(`/pages/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!active) return;
        setPage(res.data?.page || null);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="container section-pad policy-page">
        <p className="notice">Loading page...</p>
      </main>
    );
  }

  if (notFound || !page) {
    return (
      <main className="container section-pad policy-page">
        <div className="empty-state">
          <h1>Page not found</h1>
          <p>This store page is unavailable right now.</p>
          <Link to="/" className="btn btn-dark">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container section-pad policy-page">
      <div className="policy-header">
        {page.eyebrow && <span className="eyebrow">{page.eyebrow}</span>}
        <h1>{page.title}</h1>
        {page.subtitle && <p>{page.subtitle}</p>}
      </div>

      {page.content && (
        <div className="policy-section-card" style={{ marginBottom: 24 }}>
          <p>{page.content}</p>
        </div>
      )}

      <div className="policy-sections">
        {(page.sections || []).map((sec, idx) => (
          <article className="policy-section-card" key={idx}>
            <h2>{sec.heading}</h2>
            <p>{sec.body}</p>
          </article>
        ))}
      </div>

      <div className="policy-actions">
        <Link to="/products" className="btn btn-dark">
          Explore Collection
        </Link>
        <Link to="/contact" className="btn btn-outline-light">
          Contact Support
        </Link>
      </div>
    </main>
  );
}
