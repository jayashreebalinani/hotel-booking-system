import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { ConfirmDialog } from 'primereact/confirmdialog';
import UsersPage from './pages/UsersPage';
import HotelsPage from './pages/HotelsPage';
import BookingsPage from './pages/BookingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ConfirmDialog />
      <div className="app-wrapper">
        <nav className="app-nav">
          <div className="nav-brand">
            <div className="nav-brand-icon">
              <i className="pi pi-building" style={{ fontSize: '1.1rem', color: '#c7d2fe' }} />
            </div>
            <span className="nav-title">Hotel Booking System</span>
          </div>
          <div className="nav-links">
            <NavLink to="/users" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              <i className="pi pi-users" /><span>Users</span>
            </NavLink>
            <NavLink to="/hotels" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              <i className="pi pi-building" /><span>Hotels</span>
            </NavLink>
            <NavLink to="/bookings" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
              <i className="pi pi-calendar" /><span>Bookings</span>
            </NavLink>
          </div>
        </nav>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/users" replace />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
