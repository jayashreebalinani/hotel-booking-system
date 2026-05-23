import React, { useState, useEffect, useRef } from 'react';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import { fetchHotels, fetchStates, fetchCities } from '../api';
import ReusableFilter from '../components/ReusableFilter';
import ReusableTable from '../components/ReusableTable';

const filterConfig = [
  { field: 'search', label: 'Hotel Name', type: 'text', placeholder: 'Search hotel...' },
  { field: 'state', label: 'State', type: 'dropdown', optionsKey: 'states', placeholder: 'All states' },
  { field: 'city', label: 'City', type: 'dropdown', optionsKey: 'cities', placeholder: 'All cities' },
  {
    field: 'rating', label: 'Rating', type: 'dropdown', optionsKey: 'ratings',
    options: [
      { label: '⭐ 1 Star', value: '1' },
      { label: '⭐⭐ 2 Stars', value: '2' },
      { label: '⭐⭐⭐ 3 Stars', value: '3' },
      { label: '⭐⭐⭐⭐ 4 Stars', value: '4' },
      { label: '⭐⭐⭐⭐⭐ 5 Stars', value: '5' },
    ],
  },
  {
    field: 'isActive', label: 'Status', type: 'dropdown', optionsKey: 'statuses',
    options: [
      { label: 'Active', value: 'true' },
      { label: 'Inactive', value: 'false' },
    ],
  },
];

const StarRating = ({ value }) => (
  <span className="stars">
    {[1, 2, 3, 4, 5].map((i) => (
      <i
        key={i}
        className={`pi ${i <= value ? 'pi-star-fill star-filled' : 'pi-star star-empty'}`}
      />
    ))}
  </span>
);

export default function HotelsPage() {
  const toast = useRef(null);

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10 });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [filters, setFilters] = useState({ search: '', state: '', city: '', rating: '', isActive: '' });
  const [optionsMap, setOptionsMap] = useState({
    states: [],
    cities: [],
    ratings: [
      { label: '⭐ 1 Star', value: '1' },
      { label: '⭐⭐ 2 Stars', value: '2' },
      { label: '⭐⭐⭐ 3 Stars', value: '3' },
      { label: '⭐⭐⭐⭐ 4 Stars', value: '4' },
      { label: '⭐⭐⭐⭐⭐ 5 Stars', value: '5' },
    ],
    statuses: [
      { label: 'Active', value: 'true' },
      { label: 'Inactive', value: 'false' },
    ],
  });

  const loadHotels = async (overridePage, overrideFilters, overrideSort) => {
    setLoading(true);
    try {
      const f = overrideFilters ?? filters;
      const s = overrideSort ?? sort;
      const p = overridePage ?? pagination.page;
      const { data } = await fetchHotels({
        page: p,
        limit: pagination.limit,
        ...f,
        sortBy: s.sortBy,
        sortOrder: s.sortOrder,
      });
      setHotels(data.data);
      setPagination((prev) => ({ ...prev, page: p, total: data.pagination.total }));
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load hotels', life: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const loadReferenceData = async () => {
    const [statesRes, citiesRes] = await Promise.all([fetchStates(), fetchCities('')]);
    setOptionsMap((prev) => ({
      ...prev,
      states: statesRes.data.data.map((s) => ({ label: s.name, value: s.name })),
      cities: citiesRes.data.data.map((c) => ({ label: c.name, value: c.name })),
    }));
  };

  useEffect(() => {
    loadReferenceData();
    loadHotels(1, filters, sort);
  }, []);

  // Cascade: reload cities immediately when the state field changes in the filter
  const onFilterFieldChange = async (field, value) => {
    if (field === 'state') {
      const res = await fetchCities(value || '');
      setOptionsMap((prev) => ({
        ...prev,
        cities: res.data.data.map((c) => ({ label: c.name, value: c.name })),
      }));
    }
  };

  const onApplyFilters = (vals) => {
    setFilters(vals);
    loadHotels(1, vals, sort);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const onClearFilters = (vals) => {
    setFilters(vals);
    loadHotels(1, vals, sort);
    setPagination((prev) => ({ ...prev, page: 1 }));
    // Reload all cities when filters cleared
    fetchCities('').then((res) =>
      setOptionsMap((prev) => ({
        ...prev,
        cities: res.data.data.map((c) => ({ label: c.name, value: c.name })),
      }))
    );
  };

  const onPageChange = ({ page, limit }) => {
    setPagination((prev) => ({ ...prev, page, limit }));
    loadHotels(page, filters, sort);
  };

  const onSortChange = ({ field, order }) => {
    const newSort = { sortBy: field, sortOrder: order };
    setSort(newSort);
    loadHotels(pagination.page, filters, newSort);
  };

  const columns = [
    { field: 'name', header: 'Hotel Name', sortable: true },
    { field: 'location', header: 'Location', sortable: false },
    { field: 'city', header: 'City', sortable: true },
    {
      field: 'rating',
      header: 'Rating',
      sortable: true,
      body: (row) => <StarRating value={row.rating} />,
    },
    {
      field: 'isActive',
      header: 'Status',
      sortable: true,
      body: (row) => (
        <Tag
          value={row.isActive ? 'Active' : 'Inactive'}
          severity={row.isActive ? 'success' : 'danger'}
        />
      ),
    },
  ];

  return (
    <div>
      <Toast ref={toast} />
      <h1 className="page-title">Hotels</h1>

      <ReusableFilter
        filterConfig={filterConfig}
        optionsMap={optionsMap}
        value={filters}
        onApply={onApplyFilters}
        onClear={onClearFilters}
        onFieldChange={onFilterFieldChange}
      />

      <div className="p-card p-component">
        <div className="p-card-body">
          <div className="p-card-content">
            <ReusableTable
              columns={columns}
              data={hotels}
              loading={loading}
              total={pagination.total}
              page={pagination.page}
              limit={pagination.limit}
              emptyMessage="No hotels found."
              onPageChange={onPageChange}
              onSortChange={onSortChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
