'use client';

import { Threat } from '@/lib/models/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface ThreatAnalyticsProps {
  threats: Threat[];
}

export function ThreatAnalytics({ threats }: ThreatAnalyticsProps) {
  // Prepare data for risk distribution chart
  const riskDistribution = [
    { name: 'High Risk', value: threats.filter(t => t.impact === 'High').length, color: '#dc2626' },
    { name: 'Medium Risk', value: threats.filter(t => t.impact === 'Medium').length, color: '#ea580c' },
    { name: 'Low Risk', value: threats.filter(t => t.impact === 'Low').length, color: '#eab308' },
  ].filter(item => item.value > 0);

  // Prepare data for STRIDE distribution
  const strideDistribution = [
    { name: 'Spoofing', value: threats.filter(t => t.category === 'Spoofing').length },
    { name: 'Tampering', value: threats.filter(t => t.category === 'Tampering').length },
    { name: 'Repudiation', value: threats.filter(t => t.category === 'Repudiation').length },
    { name: 'InfoDisclosure', value: threats.filter(t => t.category === 'InformationDisclosure').length },
    { name: 'DenialOfService', value: threats.filter(t => t.category === 'DenialOfService').length },
    { name: 'ElevationPriv', value: threats.filter(t => t.category === 'ElevationOfPrivilege').length },
  ].filter(item => item.value > 0);

  const avgRiskScore = threats.length > 0
    ? (threats.reduce((sum, t) => sum + t.riskScore, 0) / threats.length).toFixed(1)
    : '0';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Risk Distribution */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Distribution</h3>
        {riskDistribution.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={riskDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">No risk data available</p>
        )}
      </div>

      {/* STRIDE Distribution */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">STRIDE Distribution</h3>
        {strideDistribution.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={strideDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">No STRIDE data available</p>
        )}
      </div>

      {/* Statistics */}
      <div className="md:col-span-2 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{threats.length}</p>
            <p className="text-sm text-gray-600">Total Threats</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-600">
              {threats.filter(t => t.impact === 'High').length}
            </p>
            <p className="text-sm text-gray-600">High Risk</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-orange-600">
              {threats.filter(t => t.impact === 'Medium').length}
            </p>
            <p className="text-sm text-gray-600">Medium Risk</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-600">{avgRiskScore}</p>
            <p className="text-sm text-gray-600">Avg Risk Score</p>
          </div>
        </div>
      </div>
    </div>
  );
}
