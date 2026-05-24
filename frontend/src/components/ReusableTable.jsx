import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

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
    <div className="table-card-wrapper">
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
          currentPageReportTemplate="Showing {first}–{last} of {totalRecords}"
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
            <Column header="Actions" body={actionsBody} style={{ width: '110px' }} />
          )}
        </DataTable>

        {!loading && data.length === 0 && (
          <div className="table-empty">
            <div className="table-empty-icon">
              <i className="pi pi-inbox" style={{ fontSize: '1.6rem', color: '#cbd5e1' }} />
            </div>
            <p>{emptyMessage || 'No records found.'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
