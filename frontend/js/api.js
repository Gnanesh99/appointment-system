// api.js - all backend API calls in one place

const BASE_URL = 'https://appointment-system-2c0p.onrender.com/api';

async function apiFetch(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('token');

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ─── Auth ─────────────────────────────────────────────────
// POST /api/auth/register
// POST /api/auth/login
// GET  /api/auth/professors
const AuthAPI = {
  register:      (body) => apiFetch('/auth/register', 'POST', body),
  login:         (body) => apiFetch('/auth/login', 'POST', body),
  getProfessors: ()     => apiFetch('/auth/professors'),
};

// ─── Slots ────────────────────────────────────────────────
// POST /api/slots          → professor adds a slot
// GET  /api/slots/:profId  → student views professor's slots
const SlotAPI = {
  addSlot:  (body)        => apiFetch('/availability', 'POST', body),
  getSlots: (professorId) => apiFetch(`/availability/${professorId}`),
};

// ─── Appointments ─────────────────────────────────────────
// POST   /api/appointments      → student books a slot
// GET    /api/appointments/my   → student views own appointments
// DELETE /api/appointments/:id  → professor cancels appointment
const AppointmentAPI = {
  book:           (body) => apiFetch('/appointments', 'POST', body),
  myAppointments: ()     => apiFetch('/appointments/my'),
  professorAppointments:()     => apiFetch('/appointments/professor'),
  cancel:               (id)   => apiFetch(`/appointments/${id}/cancel`, 'PATCH'),
};