
import React, { useEffect, useState } from 'react';
import type { DashboardStats, Flight } from '../types';
import { getDashboardStats, getRecentFlightUpdates } from '../services/api';
import { PlaneIcon } from './icons/PlaneIcon';
import { BoxIcon } from './icons/BoxIcon';
import { UsersIcon } from './icons/UsersIcon';

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number; color: string }> = ({ icon, title, value, color }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
    <div className={`p-3 rounded-full ${color}`}>
      {icon}
    </div>
    <div className="ml-4">
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value.toLocaleString()}</p>
    </div>
  </div>
);

const statusColorMap: { [key in Flight['status']]: string } = {
    'On Time': 'bg-green-100 text-green-800',
    'Delayed': 'bg-yellow-100 text-yellow-800',
    'Scheduled': 'bg-blue-100 text-blue-800',
    'Cancelled': 'bg-red-100 text-red-800',
};

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentFlights, setRecentFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, flightsData] = await Promise.all([
          getDashboardStats(),
          getRecentFlightUpdates(),
        ]);
        setStats(statsData);
        setRecentFlights(flightsData);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center p-10">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard icon={<PlaneIcon className="text-blue-500" />} title="Total Flights" value={stats?.flights ?? 0} color="bg-blue-100" />
        <StatCard icon={<BoxIcon className="text-yellow-500" />} title="Cargo Shipments" value={stats?.cargo ?? 0} color="bg-yellow-100" />
        <StatCard icon={<UsersIcon className="text-green-500" />} title="Total Employees" value={stats?.employees ?? 0} color="bg-green-100" />
      </div>

      <div>
        <h3 className="text-2xl font-bold text-gray-800 mb-4">Recent Flight Updates</h3>
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Flight No</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Airline</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentFlights.map((flight) => (
                  <tr key={flight.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{flight.flightNo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{flight.airline}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{flight.origin} to {flight.destination}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[flight.status]}`}>
                            {flight.status}
                        </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
