import { useEffect, useState } from "react";
import api from "../api/client.js";

function PatientDashboard() {
  const [filters, setFilters] = useState({ city: "", pincode: "", name: "" });
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [slotDate, setSlotDate] = useState(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadHospitals = async () => {
    try {
      const { data } = await api.get("/hospitals", { params: filters });
      setHospitals(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load hospitals");
    }
  };

  const loadSlots = async () => {
    if (!selectedHospitalId) return;
    try {
      const { data } = await api.get("/slots", {
        params: { hospitalId: selectedHospitalId, date: slotDate },
      });
      setSlots(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load slots");
    }
  };

  const loadBookings = async () => {
    try {
      const { data } = await api.get("/bookings/my");
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    }
  };

  useEffect(() => {
    loadHospitals();
    loadBookings();
  }, []);

  useEffect(() => {
    loadSlots();
  }, [selectedHospitalId, slotDate]);

  const onBook = async (slotId) => {
    setError("");
    setMessage("");
    try {
      await api.post("/bookings", { slotId });
      setMessage("Booking confirmed");
      loadSlots();
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
    }
  };

  const onCancel = async (bookingId) => {
    setError("");
    setMessage("");
    try {
      await api.put(`/bookings/cancel/${bookingId}`);
      setMessage("Booking cancelled");
      loadSlots();
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Cancellation failed");
    }
  };

  return (
    <div className="grid-2">
      <section className="card">
        <h2>Hospital Search</h2>
        <div className="grid">
          <input
            placeholder="City"
            value={filters.city}
            onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
          />
          <input
            placeholder="Pincode"
            value={filters.pincode}
            onChange={(e) => setFilters((p) => ({ ...p, pincode: e.target.value }))}
          />
          <input
            placeholder="Hospital name"
            value={filters.name}
            onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
          />
          <button onClick={loadHospitals}>Search Hospitals</button>
        </div>

        <div className="list">
          {hospitals.map((hospital) => (
            <button
              key={hospital._id}
              className={`list-item ${selectedHospitalId === hospital._id ? "active" : ""}`}
              onClick={() => setSelectedHospitalId(hospital._id)}
            >
              <strong>{hospital.name}</strong> - {hospital.city} ({hospital.pincode})
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Availability & Booking</h2>
        <label>Date</label>
        <input type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} />

        <div className="list">
          {slots.map((slot) => {
            const remaining = slot.totalSlots - slot.bookedSlots;
            return (
              <div key={slot._id} className="list-item">
                <p>
                  <strong>{slot.vaccine?.name}</strong> | Price: Rs.{slot.vaccine?.price}
                </p>
                <p>
                  Booked {slot.bookedSlots}/{slot.totalSlots} | Remaining: {remaining}
                </p>
                <button disabled={remaining <= 0} onClick={() => onBook(slot._id)}>
                  {remaining <= 0 ? "Full" : "Book slot"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card full-width">
        <h2>My Bookings</h2>
        <div className="list">
          {bookings.map((booking) => (
            <div key={booking._id} className="list-item">
              <p>
                <strong>{booking.hospital?.name}</strong> | {booking.vaccine?.name} | {booking.date}
              </p>
              <p>Status: {booking.status}</p>
              {booking.status === "confirmed" ? (
                <button onClick={() => onCancel(booking._id)}>Cancel</button>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {message ? <p className="success full-width">{message}</p> : null}
      {error ? <p className="error full-width">{error}</p> : null}
    </div>
  );
}

export default PatientDashboard;
