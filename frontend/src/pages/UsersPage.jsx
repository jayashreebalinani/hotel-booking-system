import React, { useState, useEffect, useCallback } from 'react';
import { Toast } from 'primereact/toast';
import { useRef } from 'react';
import { fetchUsers } from '../api';
import ReusableFilter from '../components/ReusableFilter';
import ReusableTable from '../components/ReusableTable';

const filterConfig = [
  { field: 'search', label: 'Search', type: 'text', placeholder: 'Name, email or phone...' },
];

const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

export default function UsersPage() {
  const toast = useRef(null);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10 });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [filters, setFilters] = useState({ search: '' });

  const loadUsers = useCallback(async (overridePage = null, overrideFilters = null, overrideSort = null) => {
    setLoading(true);
    try {
      const f = overrideFilters ?? filters;
      const s = overrideSort ?? sort;
      const p = overridePage ?? pagination.page;
      const { data } = await fetchUsers({
        page: p,
        limit: pagination.limit,
        search: f.search,
        sortBy: s.sortBy,
        sortOrder: s.sortOrder,
      });
      setUsers(data.data);
      setPagination((prev) => ({ ...prev, page: p, total: data.pagination.total }));
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load users', life: 3000 });
    } finally {
      setLoading(false);
    }
  }, [filters, sort, pagination.page, pagination.limit]);

  useEffect(() => { loadUsers(); }, []);

  const onApplyFilters = (vals) => {
    setFilters(vals);
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadUsers(1, vals, sort);
  };

  const onClearFilters = (vals) => {
    setFilters(vals);
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadUsers(1, vals, sort);
  };

  const onPageChange = ({ page, limit }) => {
    setPagination((prev) => ({ ...prev, page, limit }));
    loadUsers(page, filters, sort);
  };

  const onSortChange = ({ field, order }) => {
    const newSort = { sortBy: field, sortOrder: order };
    setSort(newSort);
    loadUsers(pagination.page, filters, newSort);
  };

  const columns = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'email', header: 'Email', sortable: true },
    { field: 'phone', header: 'Phone', sortable: false },
    {
      field: 'createdAt',
      header: 'Created Date',
      sortable: true,
      body: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <div>
      <Toast ref={toast} />
      <h1 className="page-title">Users</h1>

      <ReusableFilter
        filterConfig={filterConfig}
        value={filters}
        onApply={onApplyFilters}
        onClear={onClearFilters}
      />

      <div className="p-card p-component">
        <div className="p-card-body">
          <div className="p-card-content">
            <ReusableTable
              columns={columns}
              data={users}
              loading={loading}
              total={pagination.total}
              page={pagination.page}
              limit={pagination.limit}
              emptyMessage="No users found."
              onPageChange={onPageChange}
              onSortChange={onSortChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
