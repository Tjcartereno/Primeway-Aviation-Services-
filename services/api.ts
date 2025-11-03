import type { DashboardStats, Flight, Cargo, Employee, Role, Permission, ModuleId } from '../types';

// Mock data
let mockFlights: Flight[] = [
  { id: 1, flightNo: 'UA456', airline: 'United Airlines', origin: 'SFO', destination: 'JFK', departure: '2023-10-27T08:00', arrival: '2023-10-27T16:30', status: 'On Time' },
  { id: 2, flightNo: 'DL123', airline: 'Delta', origin: 'ATL', destination: 'LAX', departure: '2023-10-27T09:15', arrival: '2023-10-27T11:00', status: 'Delayed' },
  { id: 3, flightNo: 'AA789', airline: 'American', origin: 'DFW', destination: 'ORD', departure: '2023-10-27T10:00', arrival: '2023-10-27T12:30', status: 'Scheduled' },
  { id: 4, flightNo: 'SW234', airline: 'Southwest', origin: 'MDW', destination: 'DEN', departure: '2023-10-27T11:30', arrival: '2023-10-27T13:00', status: 'Cancelled' },
  { id: 5, flightNo: 'BA001', airline: 'British Airways', origin: 'LHR', destination: 'JFK', departure: '2023-10-27T12:00', arrival: '2023-10-27T15:00', status: 'On Time' },
];

let mockCargo: Cargo[] = [
    { id: 1, shipmentId: 'CGO-001', origin: 'HKG', destination: 'LAX', content: 'Electronics', weightKg: 5000, status: 'In Transit' },
    { id: 2, shipmentId: 'CGO-002', origin: 'FRA', destination: 'JFK', content: 'Pharmaceuticals', weightKg: 2500, status: 'Delivered' },
    { id: 3, shipmentId: 'CGO-003', origin: 'PVG', destination: 'ORD', content: 'Apparel', weightKg: 10000, status: 'Pending' },
    { id: 4, shipmentId: 'CGO-004', origin: 'SFO', destination: 'SYD', content: 'Machine Parts', weightKg: 7500, status: 'On Hold' },
];

let mockEmployees: Employee[] = [
    { id: 1, employeeId: 'E1001', name: 'John Doe', role: 'Pilot', department: 'Flight Operations', status: 'Active' },
    { id: 2, employeeId: 'E1002', name: 'Jane Smith', role: 'Flight Attendant', department: 'In-Flight Services', status: 'Active' },
    { id: 3, employeeId: 'E1003', name: 'Peter Jones', role: 'Ground Staff', department: 'Airport Operations', status: 'On Leave' },
    { id: 4, employeeId: 'E1004', name: 'Mary Johnson', role: 'Cargo Manager', department: 'Cargo', status: 'Active' },
];

const mockRoles: Role[] = [
    { id: 1, name: 'Super Admin', description: 'Has all permissions.' },
    { id: 2, name: 'Flight Operations', description: 'Manages flights and schedules.' },
    { id: 3, name: 'Cargo Manager', description: 'Manages cargo shipments.' },
    { id: 4, name: 'HR Specialist', description: 'Manages employee records.' },
];

const mockPermissions: Permission[] = [
    // Super Admin (all true)
    { id: 1, roleId: 1, moduleId: 'flights', canView: true, canEdit: true, canDelete: true },
    { id: 2, roleId: 1, moduleId: 'cargo', canView: true, canEdit: true, canDelete: true },
    { id: 3, roleId: 1, moduleId: 'employees', canView: true, canEdit: true, canDelete: true },
    { id: 4, roleId: 1, moduleId: 'safety', canView: true, canEdit: true, canDelete: true },
    { id: 5, roleId: 1, moduleId: 'roles', canView: true, canEdit: true, canDelete: true },

    // Flight Ops
    { id: 6, roleId: 2, moduleId: 'flights', canView: true, canEdit: true, canDelete: false },
    { id: 7, roleId: 2, moduleId: 'cargo', canView: true, canEdit: false, canDelete: false },
    { id: 8, roleId: 2, moduleId: 'employees', canView: false, canEdit: false, canDelete: false },
    { id: 9, roleId: 2, moduleId: 'safety', canView: true, canEdit: false, canDelete: false },
    { id: 10, roleId: 2, moduleId: 'roles', canView: false, canEdit: false, canDelete: false },

    // Cargo Manager
    { id: 11, roleId: 3, moduleId: 'flights', canView: true, canEdit: false, canDelete: false },
    { id: 12, roleId: 3, moduleId: 'cargo', canView: true, canEdit: true, canDelete: true },
    { id: 13, roleId: 3, moduleId: 'employees', canView: false, canEdit: false, canDelete: false },
    { id: 14, roleId: 3, moduleId: 'safety', canView: true, canEdit: false, canDelete: false },
    { id: 15, roleId: 3, moduleId: 'roles', canView: false, canEdit: false, canDelete: false },

    // HR Specialist
    { id: 16, roleId: 4, moduleId: 'flights', canView: false, canEdit: false, canDelete: false },
    { id: 17, roleId: 4, moduleId: 'cargo', canView: false, canEdit: false, canDelete: false },
    { id: 18, roleId: 4, moduleId: 'employees', canView: true, canEdit: true, canDelete: false },
    { id: 19, roleId: 4, moduleId: 'safety', canView: false, canEdit: false, canDelete: false },
    { id: 20, roleId: 4, moduleId: 'roles', canView: false, canEdit: false, canDelete: false },
];

const mockApi = <T,>(data: T): Promise<T> => 
  new Promise(resolve => setTimeout(() => resolve(data), 500));

export const getDashboardStats = (): Promise<DashboardStats> => {
  return mockApi({
    flights: mockFlights.length,
    cargo: mockCargo.length,
    employees: mockEmployees.length,
  });
};

export const getRecentFlightUpdates = (): Promise<Flight[]> => {
  return mockApi(mockFlights.slice(0, 3));
};

export const getFlights = (): Promise<Flight[]> => {
    return mockApi(mockFlights);
};

export const getCargo = (): Promise<Cargo[]> => {
    return mockApi(mockCargo);
};

export const getEmployees = (): Promise<Employee[]> => {
    return mockApi(mockEmployees);
};

export const addFlight = (flight: Omit<Flight, 'id'>): Promise<Flight> => {
  const newFlight: Flight = {
    id: mockFlights.length > 0 ? Math.max(...mockFlights.map(f => f.id)) + 1 : 1,
    ...flight,
  };
  mockFlights.push(newFlight);
  return mockApi(newFlight);
};

export const addCargo = (cargo: Omit<Cargo, 'id'>): Promise<Cargo> => {
  const newCargo: Cargo = {
    id: mockCargo.length > 0 ? Math.max(...mockCargo.map(c => c.id)) + 1 : 1,
    ...cargo,
  };
  mockCargo.push(newCargo);
  return mockApi(newCargo);
};

export const addEmployee = (employee: Omit<Employee, 'id'>): Promise<Employee> => {
  const newEmployee: Employee = {
    id: mockEmployees.length > 0 ? Math.max(...mockEmployees.map(e => e.id)) + 1 : 1,
    ...employee,
  };
  mockEmployees.push(newEmployee);
  return mockApi(newEmployee);
};

export const updateEmployee = (employee: Employee): Promise<Employee> => {
  const index = mockEmployees.findIndex(e => e.id === employee.id);
  if (index !== -1) {
    mockEmployees[index] = employee;
    return mockApi(employee);
  }
  return Promise.reject(new Error(`Employee with id ${employee.id} not found.`));
};

export const deleteFlight = (id: number): Promise<{ id: number }> => {
  const index = mockFlights.findIndex(f => f.id === id);
  if (index !== -1) {
    mockFlights.splice(index, 1);
    return mockApi({ id });
  }
  return Promise.reject(new Error(`Flight with id ${id} not found.`));
};

export const deleteCargo = (id: number): Promise<{ id: number }> => {
  const index = mockCargo.findIndex(c => c.id === id);
  if (index !== -1) {
    mockCargo.splice(index, 1);
    return mockApi({ id });
  }
  return Promise.reject(new Error(`Cargo with id ${id} not found.`));
};

export const deleteEmployee = (id: number): Promise<{ id: number }> => {
  const index = mockEmployees.findIndex(e => e.id === id);
  if (index !== -1) {
    mockEmployees.splice(index, 1);
    return mockApi({ id });
  }
  return Promise.reject(new Error(`Employee with id ${id} not found.`));
};

export const getRoles = (): Promise<Role[]> => {
    return mockApi(mockRoles);
};

export const addRole = (role: Omit<Role, 'id'>): Promise<Role> => {
    const newRole: Role = {
        id: mockRoles.length > 0 ? Math.max(...mockRoles.map(r => r.id)) + 1 : 1,
        ...role,
    };
    mockRoles.push(newRole);
    const modules: ModuleId[] = ['flights', 'cargo', 'employees', 'safety', 'roles'];
    modules.forEach(moduleId => {
        const newPerm: Permission = {
            id: mockPermissions.length > 0 ? Math.max(...mockPermissions.map(p => p.id)) + 1 : 1,
            roleId: newRole.id,
            moduleId,
            canView: false,
            canEdit: false,
            canDelete: false,
        };
        mockPermissions.push(newPerm);
    });
    return mockApi(newRole);
};

export const updateRole = (role: Role): Promise<Role> => {
    const index = mockRoles.findIndex(r => r.id === role.id);
    if (index !== -1) {
        mockRoles[index] = role;
        return mockApi(role);
    }
    return Promise.reject(new Error(`Role with id ${role.id} not found.`));
};

export const getPermissionsForRole = (roleId: number): Promise<Permission[]> => {
    return mockApi(mockPermissions.filter(p => p.roleId === roleId));
};

export const updatePermissionsForRole = (roleId: number, updatedPermissions: Omit<Permission, 'id' | 'roleId'>[]): Promise<Permission[]> => {
    updatedPermissions.forEach(updatedPerm => {
        const index = mockPermissions.findIndex(p => p.roleId === roleId && p.moduleId === updatedPerm.moduleId);
        if (index !== -1) {
            mockPermissions[index] = { ...mockPermissions[index], ...updatedPerm };
        }
    });
    return mockApi(mockPermissions.filter(p => p.roleId === roleId));
};