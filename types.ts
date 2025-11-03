
export interface DashboardStats {
  flights: number;
  cargo: number;
  employees: number;
}

export type FlightStatus = 'Scheduled' | 'On Time' | 'Delayed' | 'Cancelled';

export interface Flight {
  id: number;
  flightNo: string;
  airline: string;
  origin: string;
  destination: string;
  departure: string;
  arrival: string;
  status: FlightStatus;
}

export type CargoStatus = 'In Transit' | 'Delivered' | 'Pending' | 'On Hold';

export interface Cargo {
    id: number;
    shipmentId: string;
    origin: string;
    destination: string;
    content: string;
    weightKg: number;
    status: CargoStatus;
}

export type EmployeeStatus = 'Active' | 'On Leave';

export interface Employee {
    id: number;
    employeeId: string;
    name: string;
    role: string;
    department: string;
    status: EmployeeStatus;
}

export type ModuleId = 'flights' | 'cargo' | 'employees' | 'safety' | 'roles';

export interface Permission {
    id: number;
    roleId: number;
    moduleId: ModuleId;
    canView: boolean;
    canEdit: boolean; // Corresponds to create/update
    canDelete: boolean;
}

export interface Role {
    id: number;
    name: string;
    description: string;
}
