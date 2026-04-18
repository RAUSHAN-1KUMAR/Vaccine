import { useEffect, useState } from "react";
import api from "../api/client.js";

function AdminDashboard() {
  const [hospitalForm, setHospitalForm] = useState({
    name: "",
    city: "",
    pincode: "",
    address: "",
  });
  const [vaccineForm, setVaccineForm] = useState({ name: "", price: "" });
  const [slotForm, setSlotForm] = useState({
    hospital: "",
    vaccine: "",
    date: new Date().toISOString().slice(0, 10),
    totalSlots: 20,
  });
  const [hospitals, setHospitals] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [bookingsDate, setBookingsDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadHospitals = async () => {
    try {
      const { data } = await api.get("/hospitals");
      setHospitals(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch hospitals");
    }
  };

  const loadVaccines = async () => {
    try {
      const { data } = await api.get("/vaccines");
      setVaccines(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch vaccines");
    }
  };

  const loadBookings = async () => {
    try {
      const { data } = await api.get("/bookings/admin/all", { params: { date: bookingsDate } });
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings");
    }
  };

  useEffect(() => {
    loadHospitals();
    loadVaccines();
    loadBookings();
  }, []);

  const createHospital = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hospitals", hospitalForm);
      setMessage("Hospital created");
      setHospitalForm({ name: "", city: "", pincode: "", address: "" });
      loadHospitals();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create hospital");
    }
  };

  const createVaccine = async (e) => {
    e.preventDefault();
    try {
      await api.post("/vaccines", { ...vaccineForm, price: Number(vaccineForm.price) });
      setMessage("Vaccine created");
      setVaccineForm({ name: "", price: "" });
      loadVaccines();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create vaccine");
    }
  };

  const createSlot = async (e) => {
    e.preventDefault();
    try {
      await api.post("/slots", { ...slotForm, totalSlots: Number(slotForm.totalSlots) });
      setMessage("Slot created");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create slot");
    }
  };

  return (
    <div className="grid-2">
      <section className="card">
        <h2>Add Hospital</h2>
        <form className="grid" onSubmit={createHospital}>
          <input
            placeholder="Name"
            value={hospitalForm.name}
            onChange={(e) => setHospitalForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            placeholder="City"
            value={hospitalForm.city}
            onChange={(e) => setHospitalForm((p) => ({ ...p, city: e.target.value }))}
            required
          />
          <input
            placeholder="Pincode"
            value={hospitalForm.pincode}
            onChange={(e) => setHospitalForm((p) => ({ ...p, pincode: e.target.value }))}
            required
          />
          <input
            placeholder="Address"
            value={hospitalForm.address}
            onChange={(e) => setHospitalForm((p) => ({ ...p, address: e.target.value }))}
            required
          />
          <button>Add Hospital</button>
        </form>
      </section>

      <section className="card">
        <h2>Add Vaccine</h2>
        <form className="grid" onSubmit={createVaccine}>
          <input
            placeholder="Vaccine name"
            value={vaccineForm.name}
            onChange={(e) => setVaccineForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <input
            placeholder="Price"
            type="number"
            value={vaccineForm.price}
            onChange={(e) => setVaccineForm((p) => ({ ...p, price: e.target.value }))}
            required
          />
          <button>Add Vaccine</button>
        </form>
      </section>

      <section className="card">
        <h2>Create Slot</h2>
        <form className="grid" onSubmit={createSlot}>
          <select
            value={slotForm.hospital}
            onChange={(e) => setSlotForm((p) => ({ ...p, hospital: e.target.value }))}
            required
          >
            <option value="">Select hospital</option>
            {hospitals.map((hospital) => (
              <option key={hospital._id} value={hospital._id}>
                {hospital.name}
              </option>
            ))}
          </select>
          <select
            value={slotForm.vaccine}
            onChange={(e) => setSlotForm((p) => ({ ...p, vaccine: e.target.value }))}
            required
          >
            <option value="">Select vaccine</option>
            {vaccines.map((vaccine) => (
              <option key={vaccine._id} value={vaccine._id}>
                {vaccine.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={slotForm.date}
            onChange={(e) => setSlotForm((p) => ({ ...p, date: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Total slots"
            value={slotForm.totalSlots}
            onChange={(e) => setSlotForm((p) => ({ ...p, totalSlots: e.target.value }))}
            required
          />
          <button>Create Slot</button>
        </form>
      </section>

      <section className="card">
        <h2>Bookings by Date</h2>
        <div className="grid">
          <input type="date" value={bookingsDate} onChange={(e) => setBookingsDate(e.target.value)} />
          <button onClick={loadBookings}>Load Bookings</button>
        </div>
        <div className="list">
          {bookings.map((booking) => (
            <div key={booking._id} className="list-item">
              <p>
                {booking.user?.name} ({booking.user?.email})
              </p>
              <p>
                {booking.hospital?.name} | {booking.vaccine?.name} | {booking.date}
              </p>
            </div>
          ))}
        </div>
      </section>

      {message ? <p className="success full-width">{message}</p> : null}
      {error ? <p className="error full-width">{error}</p> : null}
    </div>
  );
}

export default AdminDashboard;
