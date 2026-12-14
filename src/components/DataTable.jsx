import React, { useMemo, useState } from 'react';
import { Search, ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import EmptyState from './EmptyState';
import { SkeletonTable } from './Skeleton';

// Qidiruv, tartiblash (sorting) va sahifalash (pagination) bilan qayta ishlatiluvchi jadval komponenti
export default function DataTable({
  columns,
  data = [],
  searchPlaceholder = 'Qidirish...',
  searchKeys = [],
  filters,
  actions,
  pageSize = 8,
  loading = false,
  emptyTitle = "Ma'lumot topilmadi",
  emptyDescription = "Qidiruv yoki filtr shartlariga mos yozuvlar mavjud emas.",
  onRowClick,
}) {
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchKeys.length) return data;
    return data.filter((row) =>
      searchKeys.some((key) => {
        const val = typeof key === 'function' ? key(row) : row[key];
        return String(val ?? '').toLowerCase().includes(q);
      })
    );
  }, [data, search, searchKeys]);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    const col = columns.find((c) => c.key === sortConfig.key);
    const copy = [...filteredData];
    copy.sort((a, b) => {
      const aVal = col?.sortValue ? col.sortValue(a) : a[sortConfig.key];
      const bVal = col?.sortValue ? col.sortValue(b) : b[sortConfig.key];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal), 'uz')
        : String(bVal).localeCompare(String(aVal), 'uz');
    });
    return copy;
  }, [filteredData, sortConfig, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  const handleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: 'asc' };
    });
  };

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {/* Qidiruv va filtrlar paneli */}
      {(searchKeys.length > 0 || filters || actions) && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, flex: 1 }}>
            {searchKeys.length > 0 && (
              <div style={{ position: 'relative', minWidth: 220, flex: '1 1 240px', maxWidth: 340 }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 13,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: 38 }}
                  placeholder={searchPlaceholder}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            )}
            {filters}
          </div>
          {actions && <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
        </div>
      )}

      {loading ? (
        <SkeletonTable rows={pageSize > 6 ? 6 : pageSize} />
      ) : paginatedData.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((col) => {
                    const sortable = col.sortable !== false && col.key !== 'actions';
                    const isActive = sortConfig.key === col.key;
                    return (
                      <th
                        key={col.key}
                        onClick={() => sortable && handleSort(col.key)}
                        style={{
                          cursor: sortable ? 'pointer' : 'default',
                          userSelect: 'none',
                          textAlign: col.align || 'left',
                          width: col.width,
                        }}
                      >
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            color: isActive ? 'var(--accent-yellow)' : undefined,
                          }}
                        >
                          <span>{col.label}</span>
                          {sortable &&
                            (isActive ? (
                              sortConfig.direction === 'asc' ? (
                                <ArrowUp size={13} />
                              ) : (
                                <ArrowDown size={13} />
                              )
                            ) : (
                              <ArrowUpDown size={13} style={{ opacity: 0.45 }} />
                            ))}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, index) => (
                  <tr
                    key={row.id || index}
                    onClick={() => onRowClick?.(row)}
                    style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  >
                    {columns.map((col) => (
                      <td key={col.key} style={{ textAlign: col.align || 'left' }}>
                        {col.render ? col.render(row, index) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Sahifalash paneli */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '13px 20px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-elevated)',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span>
              Jami: <strong>{sortedData.length}</strong> ta yozuv (Sahifa {safePage} / {totalPages})
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
                Oldingi
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Keyingi
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
