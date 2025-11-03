import React, { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import type { Role, Permission, ModuleId } from '../types';
import { getRoles, addRole, updateRole, getPermissionsForRole, updatePermissionsForRole } from '../services/api';

type PermissionsState = Record<ModuleId, Omit<Permission, 'id' | 'roleId' | 'moduleId'>>;

const initialRoleState: Omit<Role, 'id'> = {
  name: '',
  description: '',
};

const modules: { id: ModuleId, name: string }[] = [
    { id: 'flights', name: 'Flights' },
    { id: 'cargo', name: 'Cargo' },
    { id: 'employees', name: 'Employees' },
    { id: 'roles', name: 'Roles & Permissions' },
    { id: 'safety', name: 'Safety AI' },
];

const Modal: React.FC<{onClose: () => void, children: React.ReactNode, size?: 'lg' | 'xl'}> = ({onClose, children, size = 'lg'}) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
        <div className={`bg-white p-6 md:p-8 rounded-lg shadow-xl z-50 w-full max-w-${size} mx-4`} onClick={e => e.stopPropagation()}>
            {children}
        </div>
    </div>
)

const Roles: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<Role | null>(null);
    const [formData, setFormData] = useState<Omit<Role, 'id'> | Role>(initialRoleState);
    const [permissions, setPermissions] = useState<PermissionsState | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const rolesData = await getRoles();
            setRoles(rolesData);
        } catch (error) {
            console.error("Failed to fetch roles:", error);
        } finally {
            setLoading(false);
        }
    };
    
    // Role Modal Handlers
    const handleOpenAddModal = () => {
        setEditingRole(null);
        setFormData(initialRoleState);
        setIsRoleModalOpen(true);
    };

    const handleOpenEditModal = (role: Role) => {
        setEditingRole(role);
        setFormData(role);
        setIsRoleModalOpen(true);
    };

    const handleCloseRoleModal = () => {
        setIsRoleModalOpen(false);
        setEditingRole(null);
        setFormData(initialRoleState);
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRoleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            alert("Role Name is required.");
            return;
        }
        try {
            if (editingRole) {
                const updated = await updateRole(formData as Role);
                setRoles(roles.map(r => r.id === updated.id ? updated : r));
            } else {
                const added = await addRole(formData as Omit<Role, 'id'>);
                setRoles(prev => [...prev, added].sort((a,b) => a.id - b.id));
            }
            handleCloseRoleModal();
        } catch (error) {
            console.error("Failed to save role:", error);
        }
    };

    // Permissions Modal Handlers
    const handleOpenPermissionsModal = async (role: Role) => {
        setEditingRole(role);
        const permsData = await getPermissionsForRole(role.id);
        const permsState: Partial<PermissionsState> = {};
        permsData.forEach(p => {
            permsState[p.moduleId] = { canView: p.canView, canEdit: p.canEdit, canDelete: p.canDelete };
        });
        setPermissions(permsState as PermissionsState);
        setIsPermissionsModalOpen(true);
    };

    const handleClosePermissionsModal = () => {
        setIsPermissionsModalOpen(false);
        setEditingRole(null);
        setPermissions(null);
    };

    const handlePermissionChange = (moduleId: ModuleId, action: 'canView' | 'canEdit' | 'canDelete', value: boolean) => {
        if (!permissions) return;
        setPermissions(prev => ({
            ...prev!,
            [moduleId]: {
                ...prev![moduleId],
                [action]: value,
            },
        }));
    };

    const handleSavePermissions = async () => {
        if (!editingRole || !permissions) return;
        
        const updatedPermissionsPayload = Object.entries(permissions).map(([moduleId, actions]) => ({
            moduleId: moduleId as ModuleId,
            ...actions
        }));

        try {
            await updatePermissionsForRole(editingRole.id, updatedPermissionsPayload);
            handleClosePermissionsModal();
        } catch (error) {
            console.error("Failed to save permissions:", error);
        }
    };


    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                <h2 className="text-3xl font-bold text-gray-800">Roles & Permissions</h2>
                <button
                    onClick={handleOpenAddModal}
                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200"
                >
                    Add New Role
                </button>
            </div>
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                             {loading ? (
                                <tr><td colSpan={3} className="text-center py-10">Loading roles...</td></tr>
                            ) : (
                                roles.map((role) => (
                                    <tr key={role.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{role.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{role.description}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                            <button onClick={() => handleOpenPermissionsModal(role)} className="text-gray-600 hover:text-gray-900 focus:outline-none">Manage Permissions</button>
                                            <button onClick={() => handleOpenEditModal(role)} className="text-indigo-600 hover:text-indigo-900 focus:outline-none">Edit</button>
                                        </td>
                                    </tr>
                                ))
                             )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Role Modal */}
            {isRoleModalOpen && (
                <Modal onClose={handleCloseRoleModal}>
                    <h3 className="text-2xl font-bold text-gray-800 mb-6">{editingRole ? 'Edit Role' : 'Add New Role'}</h3>
                    <form onSubmit={handleRoleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Role Name</label>
                            <input type="text" name="name" id="name" value={formData.name} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" required />
                        </div>
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <input type="text" name="description" id="description" value={formData.description} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                        </div>
                        <div className="flex justify-end pt-4 gap-4">
                            <button type="button" onClick={handleCloseRoleModal} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">Cancel</button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200">
                                {editingRole ? 'Save Changes' : 'Save Role'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Permissions Modal */}
            {isPermissionsModalOpen && editingRole && permissions && (
                <Modal onClose={handleClosePermissionsModal} size="xl">
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">Manage Permissions</h3>
                    <p className="text-gray-600 mb-6">Role: <span className="font-semibold">{editingRole.name}</span></p>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                           <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Module</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">View</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Edit</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Delete</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {modules.map(module => (
                                    <tr key={module.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{module.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <input type="checkbox" className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                checked={permissions[module.id]?.canView || false}
                                                onChange={e => handlePermissionChange(module.id, 'canView', e.target.checked)} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                             <input type="checkbox" className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                checked={permissions[module.id]?.canEdit || false}
                                                onChange={e => handlePermissionChange(module.id, 'canEdit', e.target.checked)} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                             <input type="checkbox" className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                checked={permissions[module.id]?.canDelete || false}
                                                onChange={e => handlePermissionChange(module.id, 'canDelete', e.target.checked)} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex justify-end pt-6 gap-4">
                        <button type="button" onClick={handleClosePermissionsModal} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200">Cancel</button>
                        <button type="button" onClick={handleSavePermissions} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition duration-200">
                           Save Permissions
                        </button>
                    </div>
                </Modal>
            )}

        </div>
    );
};

export default Roles;
