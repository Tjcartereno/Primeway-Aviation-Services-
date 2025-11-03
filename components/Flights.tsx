import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import type { Flight, FlightStatus } from '../types';
import { getFlights, addFlight, deleteFlight } from '../services/api';

const statusColorMap: { [key in FlightStatus]: string } = {
    'On Time': 'bg-green-100 text-green-800',
    'Delayed': 'bg-yellow-100 text-yellow-800',
    'Scheduled': 'bg-blue-100 text-blue-800',
    'Cancelled': 'bg-red-100 text-red-800',
};

const initialFlightState: Omit<Flight, 'id'> = {
  flightNo: '',
  airline: '',
  origin: '',
  destination: '',
  departure: new Date().toISOString().slice(0, 16),
  arrival: new Date().toISOString().slice(0, 16),
  status: 'Scheduled',
};

const Modal: React.FC<{onClose: () => void, children: React.ReactNode}> = ({onClose, children}) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl z-50 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
            {children}
        </div>
    </div>
)

const Flights: React.FC = () => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFlight, setNewFlight] = useState(initialFlightState);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [deletingFlightId, setDeletingFlightId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const flightsData = await getFlights();
        setFlights(flightsData);
      } catch (error) {
        console.error("Failed to fetch flights:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewFlight(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newFlight.flightNo || !newFlight.airline) {
        alert("Flight No and Airline are required.");
        return;
    }
    try {
      const addedFlight = await addFlight(newFlight);
      setFlights(prev => [...prev, addedFlight].sort((a, b) => a.id - b.id));
      setIsModalOpen(false);
      setNewFlight(initialFlightState);
    } catch (error) {
      console.error("Failed to add flight:", error);
    }
  };
  
  const handleOpenDeleteConfirm = (id: number) => {
      setDeletingFlightId(id);
      setIsConfirmModalOpen(true);
  };
  
  const handleCloseDeleteConfirm = () => {
      setDeletingFlightId(null);
      setIsConfirmModalOpen(false);
  };

  const handleDelete = async () => {
      if (deletingFlightId === null) return;
      try {
          await deleteFlight(deletingFlightId);
          setFlights(flights.filter(f => f.id !== deletingFlightId));
          handleCloseDeleteConfirm();
      } catch (error) {
          console.error("Failed to delete flight:", error);
      }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Flight Management</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200"
        >
          Add New Flight
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Flight No</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Airline</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Origin</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Departure</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Arrival</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={8} className="text-center py-10">Loading flights...</td></tr>
              ) : (
                flights.map((flight) => (
                  <tr key={flight.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{flight.flightNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{flight.airline}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{flight.origin}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{flight.destination}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(flight.departure).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(flight.arrival).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[flight.status]}`}>
                        {flight.status}
                      </span>
                    </td>
                     <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => alert("Edit functionality to be added!")} className="text-indigo-600 hover:text-indigo-900 focus:outline-none">
                        Edit
                      </button>
                      <button onClick={() => handleOpenDeleteConfirm(flight.id)} className="text-red-600 hover:text-red-900 ml-4 focus:outline-none">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
          <Modal onClose={() => setIsModalOpen(false)}>
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Add New Flight</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                          <label htmlFor="flightNo" className="block text-sm font-medium text-gray-700">Flight No</label>
                          <input type="text" name="flightNo" id="flightNo" value={newFlight.flightNo} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="airline" className="block text-sm font-medium text-gray-700">Airline</label>
                          <input type="text" name="airline" id="airline" value={newFlight.airline} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                       <div>
                          <label htmlFor="origin" className="block text-sm font-medium text-gray-700">Origin</label>
                          <input type="text" name="origin" id="origin" value={newFlight.origin} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
                          <input type="text" name="destination" id="destination" value={newFlight.destination} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                       <div>
                          <label htmlFor="departure" className="block text-sm font-medium text-gray-700">Departure</label>
                          <input type="datetime-local" name="departure" id="departure" value={newFlight.departure} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="arrival" className="block text-sm font-medium text-gray-700">Arrival</label>
                          <input type="datetime-local" name="arrival" id="arrival" value={newFlight.arrival} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                  </div>
                   <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                        <select name="status" id="status" value={newFlight.status} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required>
                            <option>Scheduled</option>
                            <option>On Time</option>
                            <option>Delayed</option>
                            <option>Cancelled</option>
                        </select>
                    </div>

                  <div className="flex justify-end pt-4 gap-4">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">Cancel</button>
                      <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200">Save Flight</button>
                  </div>
              </form>
          </Modal>
      )}

      {isConfirmModalOpen && (
          <Modal onClose={handleCloseDeleteConfirm}>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Confirm Deletion</h3>
              <p className="text-gray-600 mb-6">Are you sure you want to delete this flight record? This action cannot be undone.</p>
              <div className="flex justify-end pt-4 gap-4">
                  <button type="button" onClick={handleCloseDeleteConfirm} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">
                      Cancel
                  </button>
                  <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75 transition duration-200">
                      Delete
                  </button>
              </div>
          </Modal>
      )}
    </div>
  );
};

export default Flights;