import React, { useState } from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Flights from './components/Flights';
import Cargo from './components/Cargo';
import Employees from './components/Employees';
import Roles from './components/Roles';
import Safety from './components/Safety';
import { DashboardIcon } from './components/icons/DashboardIcon';
import { PlaneIcon } from './components/icons/PlaneIcon';
import { BoxIcon } from './components/icons/BoxIcon';
import { UsersIcon } from './components/icons/UsersIcon';
import { ShieldIcon } from './components/icons/ShieldIcon';
import { KeyIcon } from './components/icons/KeyIcon';


const App: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: '/', name: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/flights', name: 'Flights', icon: <PlaneIcon /> },
    { path: '/cargo', name: 'Cargo', icon: <BoxIcon /> },
    { path: '/employees', name: 'Employees', icon: <UsersIcon /> },
    { path: '/roles', name: 'Roles & Permissions', icon: <KeyIcon /> },
    { path: '/safety', name: 'Safety AI', icon: <ShieldIcon /> },
  ];

  const NavLinks = () => (
    <nav className="mt-10">
      {navItems.map((item) => (
        <NavLink
          key={item.name}
          to={item.path}
          className={({ isActive }) =>
            `flex items-center px-4 py-3 my-2 transition-colors duration-200 transform rounded-lg ${
              isActive
                ? 'bg-gray-700 text-gray-200'
                : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'
            }`
          }
          onClick={() => isSidebarOpen && setSidebarOpen(false)}
        >
          {item.icon}
          <span className="mx-4 font-medium">{item.name}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <HashRouter>
      <div className="flex h-screen bg-gray-100 font-sans">
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-30 w-64 px-4 py-5 overflow-y-auto bg-gray-800 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                    <span className="ml-3 text-2xl font-semibold text-white">Primeway</span>
                </div>
                <button className="md:hidden text-gray-400" onClick={() => setSidebarOpen(false)}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <NavLinks />
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="flex items-center justify-between p-4 bg-white border-b">
             <button className="md:hidden text-gray-600" onClick={() => setSidebarOpen(!isSidebarOpen)}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
            </button>
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-gray-700">Primeway Aviation Services Panel</h1>
            </div>
            <div className="flex items-center space-x-4">
              <img className="object-cover w-10 h-10 rounded-full" src="https://picsum.photos/100" alt="Admin"/>
              <span className="hidden md:block font-medium">Admin User</span>
            </div>
          </header>
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/flights" element={<Flights />} />
              <Route path="/cargo" element={<Cargo />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/roles" element={<Roles />} />
              <Route path="/safety" element={<Safety />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;