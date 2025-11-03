import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import type { Employee, EmployeeStatus } from '../types';
import { getEmployees, addEmployee, updateEmployee, deleteEmployee } from '../services/api';

const statusColorMap: { [key in EmployeeStatus]: string } = {
    'Active': 'bg-green-100 text-green-800',
    'On Leave': 'bg-yellow-100 text-yellow-800',
};

const initialEmployeeState: Omit<Employee, 'id'> = {
  employeeId: '',
  name: '',
  role: '',
  department: '',
  status: 'Active',
};

const Modal: React.FC<{onClose: () => void, children: React.ReactNode}> = ({onClose, children}) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
        <div className="bg-white p-6 md:p-8 rounded-lg shadow-xl z-50 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
            {children}
        </div>
    </div>
)

const Employees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<Omit<Employee, 'id'> | Employee>(initialEmployeeState);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [deletingEmployeeId, setDeletingEmployeeId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const employeeData = await getEmployees();
        setEmployees(employeeData);
      } catch (error) {
        console.error("Failed to fetch employees:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleOpenAddModal = () => {
      setEditingEmployee(null);
      setFormData(initialEmployeeState);
      setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (employee: Employee) => {
      setEditingEmployee(employee);
      setFormData(employee);
      setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
      setIsModalOpen(false);
      setEditingEmployee(null);
      setFormData(initialEmployeeState);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.name || !formData.role) {
        alert("Employee ID, Name, and Role are required.");
        return;
    }
    try {
      if (editingEmployee) {
        const updatedEmployee = await updateEmployee(formData as Employee);
        setEmployees(employees.map(emp => emp.id === updatedEmployee.id ? updatedEmployee : emp));
      } else {
        const addedEmployee = await addEmployee(formData as Omit<Employee, 'id'>);
        setEmployees(prev => [...prev, addedEmployee].sort((a,b) => a.id - b.id));
      }
      handleCloseModal();
    } catch (error) {
      console.error("Failed to save employee:", error);
    }
  };
  
  const handleOpenDeleteConfirm = (id: number) => {
      setDeletingEmployeeId(id);
      setIsConfirmModalOpen(true);
  };
  
  const handleCloseDeleteConfirm = () => {
      setDeletingEmployeeId(null);
      setIsConfirmModalOpen(false);
  };

  const handleDelete = async () => {
      if (deletingEmployeeId === null) return;
      try {
          await deleteEmployee(deletingEmployeeId);
          setEmployees(employees.filter(emp => emp.id !== deletingEmployeeId));
          handleCloseDeleteConfirm();
      } catch (error) {
          console.error("Failed to delete employee:", error);
      }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Employee Management</h2>
         <button
          onClick={handleOpenAddModal}
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200"
        >
          Add New Employee
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee ID</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10">Loading employees...</td></tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{employee.employeeId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.role}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{employee.department}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[employee.status]}`}>
                        {employee.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleOpenEditModal(employee)} className="text-indigo-600 hover:text-indigo-900 focus:outline-none">
                        Edit
                      </button>
                       <button onClick={() => handleOpenDeleteConfirm(employee.id)} className="text-red-600 hover:text-red-900 ml-4 focus:outline-none">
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
          <Modal onClose={handleCloseModal}>
              <h3 className="text-2xl font-bold text-gray-800 mb-6">{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                          <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700">Employee ID</label>
                          <input type="text" name="employeeId" id="employeeId" value={formData.employeeId} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                       <div>
                          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                          <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                          <input type="text" name="role" id="role" value={formData.role} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                      <div>
                          <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                          <input type="text" name="department" id="department" value={formData.department} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                      </div>
                  </div>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                        <select name="status" id="status" value={formData.status} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required>
                            <option>Active</option>
                            <option>On Leave</option>
                        </select>
                    </div>
                  <div className="flex justify-end pt-4 gap-4">
                      <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">Cancel</button>
                      <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200">
                          {editingEmployee ? 'Save Changes' : 'Save Employee'}
                      </button>
                  </div>
              </form>
          </Modal>
      )}

      {isConfirmModalOpen && (
          <Modal onClose={handleCloseDeleteConfirm}>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Confirm Deletion</h3>
              <p className="text-gray-600 mb-6">Are you sure you want to delete this employee record? This action cannot be undone.</p>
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

export default Employees;