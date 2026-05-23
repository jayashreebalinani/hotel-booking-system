import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

/**
 * ReusableTable — wraps PrimeReact DataTable with server-side pagination,
 * loading state, empty-state, sort forwarding, and an optional actions column.
 *
 * Props:
 *   columns      - [{ field, header, sortable?, body? }]
 *                  body is (rowData) => JSX for custom cell rendering
 *   data         - array of row objects
 *   loading      - boolean
 *   total        - total record count (server-side)
 *   page         - current page (1-based)
 *   limit        - rows per page
 *   emptyMessage - shown when data is empty and not loading
 *   onPageChange - ({ page, limit }) => void
 *   onSortChange - ({ field, order: 'asc'|'desc' }) => void
 *   actionsBody  - (rowData) => JSX — renders an "Actions" column when provided
 */
export default function ReusableTable({
  columns = [],
  data = [],
  loading = false,
  total = 0,
  page = 1,
  limit = 10,
  emptyMessage,
  onPageChange,
  onSortChange,
  actionsBody,
}) {
  const first = (page - 1) * limit;

  const handlePage = (e) => {
    const newPage = Math.floor(e.first / e.rows) + 1;
    onPageChange?.({ page: newPage, limit: e.rows });
  };

  const handleSort = (e) => {
    if (e.sortField) {
      onSortChange?.({ field: e.sortField, order: e.sortOrder === 1 ? 'asc' : 'desc' });
    }
  };

  return (
    <div className="table-wrapper">
      <DataTable
        value={data}
        lazy
        paginator={total > 0}
        first={first}
        rows={limit}
        totalRecords={total}
        onPage={handlePage}
        onSort={handleSort}
        loading={loading}
        rowsPerPageOptions={[10, 25, 50]}
        removableSort
        emptyMessage=" "
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown CurrentPageReport"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
        style={{ width: '100%' }}
      >
        {columns.map((col) => (
          <Column
            key={col.field}
            field={col.field}
            header={col.header}
            sortable={col.sortable || false}
            body={col.body}
          />
        ))}
        {actionsBody && (
          <Column header="Actions" body={actionsBody} style={{ width: '120px' }} />
        )}
      </DataTable>

      {!loading && data.length === 0 && (
        <div className="table-empty">
          <i className="pi pi-inbox" style={{ fontSize: '2.5rem', color: '#cbd5e1' }} />
          <p>{emptyMessage || 'No records found.'}</p>
        </div>
      )}
    </div>
  );
}
