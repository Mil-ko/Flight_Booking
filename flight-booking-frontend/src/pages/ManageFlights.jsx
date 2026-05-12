import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Plane,
  ArrowRight,
  Trash2,
  Edit2,
  X,
} from "lucide-react";
import "./Dashboard.css";
import { API_BASE_URL, LOCAL_STORAGE_KEYS } from "../constants";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

  const ManageFlights = () => {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [flights, setFlights] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showTable, setShowTable] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [airplanes, setAirplanes] = useState([]);
  const [singleData, setSingleData]= useState([])
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [newFlight, setNewFlight] = useState({
  flightNumber: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  gate: "",
  airplaneId: "",
});

  useEffect(() => {
    const token = localStorage.getItem("skyway_token");
    axios
      .get(`${API_BASE_URL}/admin/airplanes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setAirplanes(res.data.planes);
        console.log("==========loggggg", res.data.planes);
      });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("skyway_token");

    axios
      .get(`${API_BASE_URL}/admin/flights`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        console.log(":============", res.data.flights);
        console.log(typeof res.data);
        setFlights(res.data.flights);
      })
      .catch((err) => {
        console.log(err.response?.data || err.message);
      });
  }, []);

  useEffect ((id)=>{
       const token = localStorage.getItem("skyway_token");
          axios.get(`${API_BASE_URL}/flight/${id}`,{
            headers:{
              Authorization:`Bearer ${token}`,
            }
          })
          .then((res)=>{  setSingleData(res.data.flight)})
        
  },[])

  useEffect(() => {
    console.log("UPDATED FLIGHTS:", flights);
  }, [flights]);
  console.log(flights, "check for flights");

  // Helper function to format date to ISO string for datetime-local input
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 16);
    } catch (e) {
      return dateString;
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this flight?")) {
      setFlights(flights.filter((f) => f.id !== id));
    }
  };

  const handleEdit = (flight) => {
    setEditingFlight(flight);
    setNewFlight({
      flightNumber: flight.flight_number || "",
      origin: flight.origin || "",
      destination: flight.destination || "",
      departureTime: formatDateForInput(flight.departure_time),
      arrivalTime: formatDateForInput(flight.arrival_time),
      gate: flight.gate || "",
      airplaneId: flight.airplane_id || "",
    });
    setShowAddModal(true);
  }; 
  const showDetail = (flight) => {
  setSelectedFlight(flight);
  setShowDetails(true);
  setShowTable(false)
  setShowAddModal(false)
  };
  const closeModal = () => {
    setShowAddModal(false);
    setShowTable(true);
    setEditingFlight(null);
    setNewFlight({
      flightNumber: "",
      origin: "",
      destination: "",
      departureTime: "",
      arrivalTime: "",
      gate: "",
      airplaneId: "",
    });
  };
  const handleSubmit = async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("skyway_token");

  // CHECK EMPTY FIELDS
  const hasEmptyField = Object.values(newFlight).some(
    (value) => !value?.toString().trim()
  );

  if (hasEmptyField) {
    toast.error("Please fill all fields");
    return;
  }

  // CHECK ORIGIN & DESTINATION
  if (newFlight.origin === newFlight.destination) {
    toast.error("Origin and destination cannot be the same");
    return;
  }

  // Convert camelCase to snake_case for backend
  const flightData = {
    flightNumber: newFlight.flightNumber,
    origin: newFlight.origin,
    destination: newFlight.destination,
    departureTime: newFlight.departureTime,
    arrivalTime: newFlight.arrivalTime,
    gate: newFlight.gate,
    airplaneId: newFlight.airplaneId,
  };

  console.log("Submitting flight:", flightData);

  try {

    // =========================
    // EDIT FLIGHT
    // =========================
    if (editingFlight) {

      // UPDATE BACKEND
      await axios.put(
        `${API_BASE_URL}/admin/flights/${editingFlight.id}`,
        flightData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // UPDATE FRONTEND STATE
      setFlights(
        flights.map((f) =>
          f.id === editingFlight.id
            ? {
                ...f,
                flight_number: flightData.flightNumber,
                origin: flightData.origin,
                destination: flightData.destination,
                departure_time: flightData.departureTime,
                arrival_time: flightData.arrivalTime,
                gate: flightData.gate,
                airplane_id: flightData.airplaneId,
              }
            : f
        )
      );

      toast.success("Flight updated successfully");
    }

    // =========================
    // CREATE FLIGHT
    // =========================
    else {

      const response = await axios.post(
        `${API_BASE_URL}/admin/flights`,
        flightData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("SERVER RESPONSE:", response.data);

      setFlights([
        ...flights,
        {
          id: response.data.flightId,
          flight_number: flightData.flightNumber,
          origin: flightData.origin,
          destination: flightData.destination,
          departure_time: flightData.departureTime,
          arrival_time: flightData.arrivalTime,
          gate: flightData.gate,
          airplane_id: flightData.airplaneId,
          airplane_model: airplanes.find(p => p.id == flightData.airplaneId)?.model || '',
          total_bookings: 0,
        },
      ]);

      toast.success("Flight created successfully");
    }

    closeModal();

  } catch (error) {

    console.error("Flight error:", error);

    toast.error(
      error.response?.data?.message ||
      "Something went wrong"
    );
  }
  };
  const filteredFlights = flights.filter(
    (f) =>
      (f.flight_number || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      (f.origin || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.destination || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const openAddModal = () => {
    setShowAddModal(true);
    setShowTable(false);
    setShowDetails(false)
  };
  const openTable = () => {
    setShowAddModal(false);
    setShowDetails(false)
    setShowTable(true);
  };
 

  return (
    <div className="animate-in">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="page-title">Flight Fleet Management</h1>
          <p className="page-subtitle">
            Schedule, monitor and optimize active routes
          </p>
        </div>

        {showTable ? (
          <button onClick={openAddModal} className="add-flight-btn">
            <Plus size={20} /> ADD NEW FLIGHT
          </button>
        ) : (
          <button
            onClick={() => {
              openTable(); // First action
              setShowTable(true); // Second action
            }}
            className="add-flight-btn"
          >
            BROWSE TABLE
          </button>
        )}
      </div>

      {showTable && (
        <div className="glass-effect frosted-card overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/2">
            <div className="flex items-center gap-6">
              <div className="relative search-container">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary pointer-events-none"
                  size={30}
                />
                <input
                  type="text"
                  placeholder="Search by flight, origin, destination..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>
            <div className="text-xs font-bold text-secondary">
              Showing {filteredFlights.length} Flights
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] font-black text-secondary uppercase tracking-widest bg-white/2">
                  <th className="px-8 py-5">ID</th>
                  <th className="px-8 py-5">Airplane Model</th>
                  <th className="px-8 py-5">Destination</th>
                  <th className="px-8 py-5">Origin</th>
                  <th className="px-8 py-5">Arrival Time</th>
                  <th className="px-8 py-5">Departure Time</th>
                  <th className="px-8 py-5">Flight Number</th>
                  <th className="px-8 py-5">Total Booking</th>
                  <th className="px-8 py-5">Gate</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y  divide-dar/5">
                {filteredFlights.length > 0 ? (
                  filteredFlights.map((flight) => (
                    <tr
                      key={flight.id}
                      className="hover:bg-white/2 transition-colors" onClick={() => showDetail(flight)}
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-7">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <Plane size={15} />
                          </div>
                          <div className="font-bold text-white">
                            {flight.id}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3 text-sm font-bold text-white">
                          {flight.airplane_model}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-bold text-white">
                          {flight.destination}
                        </div>
                        <div className="text-[10px] text-secondary font-bold uppercase"></div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-bold text-white">
                          {flight.origin}
                        </div>
                        <div className="text-[10px] text-secondary font-bold uppercase"></div>
                      </td>
                      <td className="px-8 py-6">
                        <span
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                            flight.status === "On Time"
                              ? "bg-green-500/10 text-green-400"
                              : flight.status === "Delayed"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-blue-500/10 text-blue-400"
                          }`}
                        >
                          {flight.arrival_time}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{}}></div>
                          </div>
                          <span className="text-xs font-bold text-white">
                            {flight.departure_time}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{}}></div>
                          </div>
                          <span className="text-xs font-bold text-white">
                            {flight.flight_number}
                          </span>
                        </div>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{}}></div>
                          </div>
                          <span className="text-xs font-bold text-white">
                            {flight.total_bookings}
                          </span>
                        </div>
                      </td>

                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{}}></div>
                          </div>
                          <span className="text-xs font-bold text-white">
                            {flight.gate}
                          </span>
                        </div>
                      </td>

                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => handleEdit(flight)}
                            className="action-btn action-btn-edit"
                            title="Edit Flight"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(flight.id)}
                            className="action-btn action-btn-delete"
                            title="Delete Flight"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-8 py-20 text-center text-secondary font-bold"
                    >
                      No flights found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Flight Modal */}
      {showAddModal && (
        <div className="addModal" onClick={closeModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingFlight ? "Edit Flight" : "Add New Flight"}
              </h2>

              <button onClick={closeModal} className="close-btn">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form-container">
              {/* Flight & Airplane Section */}
              <div className="modal-form-section">
                <div className="grid grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="modal-label">Flight Number *</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="e.g., FL001"
                      value={newFlight.flightNumber}
                      onChange={(e) =>
                        setNewFlight({ ...newFlight, flightNumber: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="modal-label">Airplane *</label>
                    <select
                      className="modal-input "
                      value={newFlight.airplaneId}
                      onChange={(e) =>
                        setNewFlight({ ...newFlight, airplaneId: e.target.value })
                      }
                      required
                    >
                      <option value="" className="option">Select airplane</option>
                      {airplanes.map((plane) => (
                        <option  className="option" key={plane.id} value={plane.id}>
                          {plane.model} ({plane.id})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Route Section */}
              <div className="modal-form-section">
                <h3 className="modal-section-title">Route</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="modal-label">Origin *</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="e.g., New York"
                      value={newFlight.origin}
                      onChange={(e) =>
                        setNewFlight({ ...newFlight, origin: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="modal-label">Destination *</label>
                    <input
                      type="text"
                      className="modal-input"
                      placeholder="e.g., Los Angeles"
                      value={newFlight.destination}
                      onChange={(e) =>
                        setNewFlight({ ...newFlight, destination: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Schedule Section */}
              <div className="modal-form-section">
                <h3 className="modal-section-title">Schedule</h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="form-group">
                    <label className="modal-label">Departure Time *</label>
                    <input
                      type="datetime-local"
                      className="modal-input"
                      value={newFlight.departureTime}
                      onChange={(e) =>
                        setNewFlight({
                          ...newFlight,
                          departureTime: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="modal-label">Arrival Time *</label>
                    <input
                      type="datetime-local"
                      className="modal-input"
                      value={newFlight.arrivalTime}
                      onChange={(e) =>
                        setNewFlight({
                          ...newFlight,
                          arrivalTime: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Gate Section */}
              <div className="modal-form-section">
                <div className="form-group">
                  <label className="modal-label">Gate *</label>
                  <input
                    type="text"
                    className="modal-input"
                    placeholder="e.g., A1"
                    value={newFlight.gate}
                    onChange={(e) =>
                      setNewFlight({ ...newFlight, gate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <button type="submit" className="modal-submit-btn mt-8">
                {editingFlight ? "UPDATE FLIGHT" : "CREATE FLIGHT"}
              </button>
            </form>
          </div>
        </div>
      )}

    {showDetails && selectedFlight && (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    
    {/* BACKDROP */}
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => {setShowDetails(false)
                      setShowTable(true)
                      setShowAddModal(false)
      }}
    >what is this</div>

    {/* MODAL */}
    <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#111] border border-white/10 p-8 text-white shadow-2xl">

      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black">
          Flight Details
        </h2>

        <button
          onClick={() => {setShowDetails(false)
                      setShowTable(true)
                      setShowAddModal(false)}}
          className="text-white/60 hover:text-white"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">

        <div>
          <p className="text-secondary text-xs uppercase">
            Flight Number
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.flight_number}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Airplane Model
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.airplane_model}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Origin
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.origin}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Destination
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.destination}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Departure Time
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.departure_time}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Arrival Time
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.arrival_time}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Gate
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.gate}
          </h3>
        </div>

        <div>
          <p className="text-secondary text-xs uppercase">
            Total Bookings
          </p>
          <h3 className="font-bold text-lg">
            {selectedFlight.total_bookings}
          </h3>
        </div>

      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default ManageFlights;
