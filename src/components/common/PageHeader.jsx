import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, description, breadcrumbs = [], actions = null }) {
  return (
    <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        {breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-sm font-medium text-[#69766D] mb-2"
          >
            <Link to="/" className="hover:text-[#174D3A] transition-colors">
              Dashboard
            </Link>
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight className="w-4 h-4 text-[#69766D]/60" />
                {b.to ? (
                  <Link to={b.to} className="hover:text-[#174D3A] transition-colors">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-[#174D3A] font-semibold">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#26352E] tracking-tight leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-base text-[#69766D] max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3 flex-wrap no-print">{actions}</div>}
    </div>
  );
}
