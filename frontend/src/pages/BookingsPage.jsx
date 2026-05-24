import React, { useState, useEffect, useRef } from 'react';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { confirmDialog } from 'primereact/confirmdialog';
import {
  fetchBookings, fetchBookedUsers, fetchHotels, fetchUsers,
  createBooking, cancelBooking, downloadBookings,
} from '../api';
import ReusableFilter from '../components/ReusableFilter';
import ReusableTable from '../components/ReusableTable';

// ─── Status helpers ───────────────────────────────────────────────────────────

const STATUS_MAP = {
  0: { label: 'Confirmed', severity: 'success' },
  1: { label: 'Cancelled', severity: 'danger' },
  2: { label: 'Completed', severity: 'info' },
};
const statusLabel = (s) => STATUS_MAP[s]?.label ?? 'Unknown';
const statusSeverity = (s) => STATUS_MAP[s]?.severity ?? 'secondary';

const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const filterConfig = [
  { field: 'userId', label: 'Guest', type: 'dropdown', optionsKey: 'bookedUsers', placeholder: 'All guests' },
  { field: 'hotelId', label: 'Hotel', type: 'dropdown', optionsKey: 'hotels', placeholder: 'All hotels' },
  {
    field: 'status', label: 'Status', type: 'dropdown', optionsKey: 'statuses',
    options: [
      { label: 'Confirmed', value: '0' },
      { label: 'Cancelled', value: '1' },
      { label: 'Completed', value: '2' },
    ],
  },
  { field: 'checkIn', label: 'Check-in Date Range', type: 'daterange' },
];

const emptyForm = { userId: '', hotelId: '', checkinDate: null, guestCount: 1, requirements: '' };

export default function BookingsPage() {
  const toast = useRef(null);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10 });
  const [sort, setSort] = useState({ sortBy: 'createdAt', sortOrder: 'desc' });
  const [filters, setFilters] = useState({
    userId: '', hotelId: '', status: '', checkInFrom: null, checkInTo: null,
  });

  const [optionsMap, setOptionsMap] = useState({
    bookedUsers: [],
    hotels: [],
    statuses: [
      { label: 'Confirmed', value: '0' },
      { label: 'Cancelled', value: '1' },
      { label: 'Completed', value: '2' },
    ],
  });

  // Dialog state
  const [showDetail, setShowDetail] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  // Create form dropdown options (all users + all active hotels)
  const [allUsers, setAllUsers] = useState([]);
  const [allHotels, setAllHotels] = useState([]);

  // ─── Data loading ──────────────────────────────────────────────────────────

  const loadBookings = async (overridePage, overrideFilters, overrideSort) => {
    setLoading(true);
    try {
      const f = overrideFilters ?? filters;
      const s = overrideSort ?? sort;
      const p = overridePage ?? pagination.page;
      const params = {
        page: p,
        limit: pagination.limit,
        userId: f.userId || '',
        hotelId: f.hotelId || '',
        status: f.status ?? '',
        sortBy: s.sortBy,
        sortOrder: s.sortOrder,
      };
      if (f.checkInFrom) {
        params.checkInFrom = f.checkInFrom.toISOString();
        if (f.checkInTo) {
          params.checkInTo = f.checkInTo.toISOString();
        } else {
          const endOfDay = new Date(f.checkInFrom);
          endOfDay.setHours(23, 59, 59, 999);
          params.checkInTo = endOfDay.toISOString();
        }
      } else if (f.checkInTo) {
        params.checkInTo = f.checkInTo.toISOString();
      }

      const { data } = await fetchBookings(params);
      setBookings(data.data);
      setPagination((prev) => ({ ...prev, page: p, total: data.pagination.total }));
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load bookings', life: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const loadFilterDropdowns = async () => {
    const [usersRes, hotelsRes] = await Promise.all([
      fetchBookedUsers(),
      fetchHotels({ limit: 100 }),
    ]);
    setOptionsMap((prev) => ({
      ...prev,
      bookedUsers: usersRes.data.data.map((u) => ({ label: u.name, value: u._id })),
      hotels: hotelsRes.data.data.map((h) => ({ label: h.name, value: h._id })),
    }));
  };

  const loadFormDropdowns = async () => {
    const [usersRes, hotelsRes] = await Promise.all([
      fetchUsers({ limit: 100 }),
      fetchHotels({ limit: 100, isActive: 'true' }),
    ]);
    setAllUsers(usersRes.data.data);
    setAllHotels(hotelsRes.data.data);
  };

  useEffect(() => {
    loadFilterDropdowns();
    loadBookings(1, filters, sort);
  }, []);

  // ─── Filter / sort / page handlers ────────────────────────────────────────

  const onApplyFilters = (vals) => {
    setFilters(vals);
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadBookings(1, vals, sort);
  };

  const onClearFilters = (vals) => {
    setFilters(vals);
    setPagination((prev) => ({ ...prev, page: 1 }));
    loadBookings(1, vals, sort);
  };

  const onPageChange = ({ page, limit }) => {
    setPagination((prev) => ({ ...prev, page, limit }));
    loadBookings(page, filters, sort);
  };

  const onSortChange = ({ field, order }) => {
    const newSort = { sortBy: field, sortOrder: order };
    setSort(newSort);
    loadBookings(pagination.page, filters, newSort);
  };

  // ─── Download ──────────────────────────────────────────────────────────────

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const params = {
        userId: filters.userId || '',
        hotelId: filters.hotelId || '',
        status: filters.status ?? '',
        sortBy: sort.sortBy,
        sortOrder: sort.sortOrder,
      };
      if (filters.checkInFrom) {
        params.checkInFrom = filters.checkInFrom.toISOString();
        if (filters.checkInTo) {
          params.checkInTo = filters.checkInTo.toISOString();
        } else {
          const endOfDay = new Date(filters.checkInFrom);
          endOfDay.setHours(23, 59, 59, 999);
          params.checkInTo = endOfDay.toISOString();
        }
      } else if (filters.checkInTo) {
        params.checkInTo = filters.checkInTo.toISOString();
      }
      await downloadBookings(params);
      toast.current?.show({ severity: 'success', summary: 'Downloaded', detail: 'Bookings exported to Excel', life: 3000 });
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Download failed', life: 3000 });
    } finally {
      setDownloading(false);
    }
  };

  // ─── View dialog ──────────────────────────────────────────────────────────

  const viewBooking = (row) => {
    setSelectedBooking(row);
    setShowDetail(true);
  };

  // ─── Cancel booking ───────────────────────────────────────────────────────

  const handleCancel = (row) => {
    confirmDialog({
      message: `Cancel booking for ${row.userId?.name} at ${row.hotelId?.name}?`,
      header: 'Cancel Booking',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes, Cancel',
      rejectLabel: 'No',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await cancelBooking(row._id);
          toast.current?.show({ severity: 'success', summary: 'Cancelled', detail: 'Booking cancelled', life: 3000 });
          loadBookings();
        } catch (err) {
          const msg = err.response?.data?.message || 'Cancel failed';
          toast.current?.show({ severity: 'error', summary: 'Error', detail: msg, life: 4000 });
        }
      },
    });
  };

  // ─── Create booking ───────────────────────────────────────────────────────

  const openCreateDialog = async () => {
    await loadFormDropdowns();
    setForm({ ...emptyForm });
    setShowCreate(true);
  };

  const submitBooking = async () => {
    if (!form.userId || !form.hotelId || !form.checkinDate || !form.guestCount) {
      toast.current?.show({ severity: 'warn', summary: 'Validation', detail: 'All fields except special requests are required', life: 3000 });
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        userId: form.userId,
        hotelId: form.hotelId,
        checkinDate: form.checkinDate.toISOString(),
        guestCount: form.guestCount,
        requirements: form.requirements,
      });
      toast.current?.show({ severity: 'success', summary: 'Created', detail: 'Booking created successfully', life: 3000 });
      setShowCreate(false);
      loadBookings();
      loadFilterDropdowns();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create booking';
      toast.current?.show({ severity: 'error', summary: 'Error', detail: msg, life: 4000 });
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Table columns ────────────────────────────────────────────────────────

  const columns = [
    {
      field: 'guestName',
      header: 'Guest Name',
      sortable: false,
      body: (row) => row.userId?.name || '—',
    },
    {
      field: 'hotelName',
      header: 'Hotel Name',
      sortable: false,
      body: (row) => row.hotelId?.name || '—',
    },
    {
      field: 'checkInDate',
      header: 'Check-in Date',
      sortable: true,
      body: (row) => formatDate(row.checkInDate),
    },
    {
      field: 'status',
      header: 'Status',
      sortable: true,
      body: (row) => (
        <Tag value={statusLabel(row.status)} severity={statusSeverity(row.status)} />
      ),
    },
  ];

  const actionsBody = (row) => (
    <div className="table-actions">
      <Button
        icon="pi pi-eye"
        size="small"
        text
        rounded
        tooltip="View details"
        tooltipOptions={{ position: 'top' }}
        onClick={() => viewBooking(row)}
      />
      {row.status === 0 && (
        <Button
          icon="pi pi-times-circle"
          size="small"
          text
          rounded
          severity="danger"
          tooltip="Cancel booking"
          tooltipOptions={{ position: 'top' }}
          onClick={() => handleCancel(row)}
        />
      )}
    </div>
  );

  // BUGFIX: after 9 pm the earliest valid check-in is tomorrow
  const getMinCheckinDate = () => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (now.getHours() >= 21) d.setDate(d.getDate() + 1);
    return d;
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  const createFooter = (
    <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'flex-end' }}>
      <Button label="Cancel" severity="secondary" text onClick={() => setShowCreate(false)} />
      <Button label="Create Booking" icon="pi pi-check" loading={submitting} onClick={submitBooking} />
    </div>
  );

  return (
    <div>
      <Toast ref={toast} />

      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Bookings</h1>
          <p className="page-subtitle">Manage and track all hotel reservations</p>
        </div>
        <div className="header-actions">
          <Button label="New Booking" icon="pi pi-plus" onClick={openCreateDialog} />
          <Button
            label="Export"
            icon="pi pi-download"
            severity="secondary"
            outlined
            loading={downloading}
            onClick={handleDownload}
          />
        </div>
      </div>

      <ReusableFilter
        filterConfig={filterConfig}
        optionsMap={optionsMap}
        value={filters}
        onApply={onApplyFilters}
        onClear={onClearFilters}
      />

      <ReusableTable
        columns={columns}
        data={bookings}
        loading={loading}
        total={pagination.total}
        page={pagination.page}
        limit={pagination.limit}
        emptyMessage="No bookings found."
        onPageChange={onPageChange}
        onSortChange={onSortChange}
        actionsBody={actionsBody}
      />

      {/* ── Booking Detail Dialog ── */}
      <Dialog
        visible={showDetail}
        onHide={() => setShowDetail(false)}
        header="Booking Details"
        modal
        style={{ width: '480px' }}
      >
        {selectedBooking && (
          <div className="detail-grid">
            <div className="detail-row"><span className="detail-key">Guest</span><span>{selectedBooking.userId?.name}</span></div>
            <div className="detail-row"><span className="detail-key">Email</span><span>{selectedBooking.userId?.email}</span></div>
            <div className="detail-row"><span className="detail-key">Phone</span><span>{selectedBooking.userId?.phone}</span></div>
            <div className="detail-row"><span className="detail-key">Hotel</span><span>{selectedBooking.hotelId?.name}</span></div>
            <div className="detail-row"><span className="detail-key">City</span><span>{selectedBooking.hotelId?.city}</span></div>
            <div className="detail-row"><span className="detail-key">Check-in</span><span>{formatDate(selectedBooking.checkInDate)}</span></div>
            <div className="detail-row"><span className="detail-key">Guests</span><span>{selectedBooking.numberOfGuests}</span></div>
            <div className="detail-row">
              <span className="detail-key">Status</span>
              <Tag value={statusLabel(selectedBooking.status)} severity={statusSeverity(selectedBooking.status)} />
            </div>
            {selectedBooking.specialRequests && (
              <div className="detail-row"><span className="detail-key">Requests</span><span>{selectedBooking.specialRequests}</span></div>
            )}
          </div>
        )}
      </Dialog>

      {/* ── Create Booking Dialog ── */}
      <Dialog
        visible={showCreate}
        onHide={() => setShowCreate(false)}
        header="Create New Booking"
        modal
        style={{ width: '520px' }}
        footer={createFooter}
      >
        <div className="form-grid">
          <div className="form-field">
            <label>Guest (User)</label>
            <Dropdown
              value={form.userId || null}
              options={allUsers}
              optionLabel="name"
              optionValue="_id"
              placeholder="Select user"
              filter
              className="w-full"
              appendTo={document.body}
              onChange={(e) => setForm((prev) => ({ ...prev, userId: e.value }))}
            />
          </div>
          <div className="form-field">
            <label>Hotel</label>
            <Dropdown
              value={form.hotelId || null}
              options={allHotels}
              optionLabel="name"
              optionValue="_id"
              placeholder="Select hotel"
              filter
              className="w-full"
              appendTo={document.body}
              onChange={(e) => setForm((prev) => ({ ...prev, hotelId: e.value }))}
            />
          </div>
          <div className="form-field">
            <label>Check-in Date</label>
            <Calendar
              value={form.checkinDate}
              onChange={(e) => setForm((prev) => ({ ...prev, checkinDate: e.value }))}
              dateFormat="yy-mm-dd"
              minDate={getMinCheckinDate()}
              showIcon
              className="w-full"
              appendTo={document.body}
            />
          </div>
          <div className="form-field">
            <label>Number of Guests</label>
            <InputText
              value={form.guestCount}
              type="number"
              min="1"
              className="w-full"
              placeholder="1"
              onChange={(e) => setForm((prev) => ({ ...prev, guestCount: e.target.value }))}
            />
          </div>
          <div className="form-field form-field--full">
            <label>Special Requests (optional)</label>
            <InputText
              value={form.requirements}
              className="w-full"
              placeholder="Any special requirements..."
              onChange={(e) => setForm((prev) => ({ ...prev, requirements: e.target.value }))}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
