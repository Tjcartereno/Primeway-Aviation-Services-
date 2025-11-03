import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import type { Cargo, CargoStatus } from '../types';
import { getCargo, addCargo, deleteCargo } from '../services/api';

const statusColorMap: { [key in CargoStatus]: string } = {
    'In Transit': 'bg-blue-100 text-blue-800',
    'Delivered': 'bg-green-100 text-green-800',
    'Pending': 'bg-gray-100 text-gray-800',
    'On Hold': 'bg-yellow-100 text-yellow-800',
};

const initialCargoState: Omit<Cargo, 'id'> = {
  shipmentId: '',
  origin: '',
  destination: '',
  content: '',
  weightKg: 0,
  status: 'Pending',
};

const Modal: React.FC<{onClose: () => void, children: React.ReactNode}> = ({onClose, children}) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl z-50 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
            {children}
        </div>
    </div>
)

const CargoPage: React.FC = () => {
  const [cargo, setCargo] = useState<Cargo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCargo, setNewCargo] = useState(initialCargoState);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [deletingCargoId, setDeletingCargoId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const cargoData = await getCargo();
        setCargo(cargoData);
      } catch (error) {
        console.error("Failed to fetch cargo:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setNewCargo(prev => ({ 
        ...prev, 
        [name]: type === 'number' ? parseFloat(value) : value 
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCargo.shipmentId || !newCargo.content) {
        alert("Shipment ID and Content are required.");
        return;
    }
    try {
      const addedCargo = await addCargo(newCargo);
      setCargo(prev => [...prev, addedCargo].sort((a,b) => a.id - b.id));
      setIsModalOpen(false);
      setNewCargo(initialCargoState);
    } catch (error) {
      console.error("Failed to add cargo:", error);
    }
  };

  const handleOpenDeleteConfirm = (id: number) => {
      setDeletingCargoId(id);
      setIsConfirmModalOpen(true);
  };
  
  const handleCloseDeleteConfirm = () => {
      setDeletingCargoId(null);
      setIsConfirmModalOpen(false);
  };

  const handleDelete = async () => {
      if (deletingCargoId === null) return;
      try {
          await deleteCargo(deletingCargoId);
          setCargo(cargo.filter(c => c.id !== deletingCargoId));
          handleCloseDeleteConfirm();
      } catch (error) {
          console.error("Failed to delete cargo:", error);
      }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Cargo Management</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200"
        >
          Add New Shipment
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shipment ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Origin</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight (kg)</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10">Loading cargo...</td></tr>
              ) : (
                cargo.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.shipmentId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.origin}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.destination}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.content}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.weightKg}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[item.status]}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => alert("Edit functionality to be added!")} className="text-indigo-600 hover:text-indigo-900 focus:outline-none">
                        Edit
                      </button>
                      <button onClick={() => handleOpenDeleteConfirm(item.id)} className="text-red-600 hover:text-red-900 ml-4 focus:outline-none">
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
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Add New Cargo Shipment</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                          <label htmlFor="shipmentId" className="block text-sm font-medium text-gray-700">Shipment ID</label>
                          <input type="text" name="shipmentId" id="shipmentId" value={newCargo.shipmentId} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                       <div>
                          <label htmlFor="content" className="block text-sm font-medium text-gray-700">Content</label>
                          <input type="text" name="content" id="content" value={newCargo.content} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="origin" className="block text-sm font-medium text-gray-700">Origin</label>
                          <input type="text" name="origin" id="origin" value={newCargo.origin} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
                          <input type="text" name="destination" id="destination" value={newCargo.destination} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                       <div>
                          <label htmlFor="weightKg" className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                          <input type="number" name="weightKg" id="weightKg" value={newCargo.weightKg} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                        <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                        <select name="status" id="status" value={newCargo.status} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required>
                            <option>Pending</option>
                            <option>In Transit</option>
                            <option>On Hold</option>
                            <option>Delivered</option>
                        </select>
                    </div>
                  </div>
                  <div className="flex justify-end pt-4 gap-4">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">Cancel</button>
                      <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200">Save Shipment</button>
                  </div>
              </form>
          </Modal>
      )}

      {isConfirmModalOpen && (
          <Modal onClose={handleCloseDeleteConfirm}>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Confirm Deletion</h3>
              <p className="text-gray-600 mb-6">Are you sure you want to delete this cargo shipment? This action cannot be undone.</p>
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

export default CargoPage;