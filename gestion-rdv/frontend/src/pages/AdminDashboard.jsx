import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { adminAPI } from '../api';
import toast from 'react-hot-toast';
import { Calendar, Users, LogOut, Check, X } from 'lucide-react';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [appointmentsRes, usersRes, statsRes] = await Promise.all([
        adminAPI.getAllAppointments(),
        adminAPI.getAllUsers(),
        adminAPI.getStats()
      ]);
      setAppointments(appointmentsRes.data.data || appointmentsRes.data);
      setUsers(usersRes.data.data || usersRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const updateStatus = async (id, status) => {
    try {
      await adminAPI.updateAppointmentStatus(id, status);
      toast.success('Statut mis à jour');
      loadData();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
              <span className="ml-2 text-xl font-bold">Admin Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Mon Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 text-red-600 hover:text-red-800"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Statistiques */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-bold text-lg">Utilisateurs</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.total_users}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-bold text-lg">Rendez-vous</h3>
              <p className="text-3xl font-bold text-green-600">{stats.total_appointments}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="font-bold text-lg">En attente</h3>
              <p className="text-3xl font-bold text-yellow-600">{stats.pending_appointments}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Liste des RDV */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Tous les Rendez-vous
              </h2>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto">
              {loading ? (
                <div className="text-center">Chargement...</div>
              ) : appointments.length === 0 ? (
                <div className="text-center text-gray-500">Aucun rendez-vous</div>
              ) : (
                appointments.map((appointment) => (
                  <div key={appointment.id} className="border-b py-3 last:border-b-0">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-bold">{appointment.user?.name}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(appointment.appointment_date).toLocaleString()}
                        </p>
                        <p className="text-sm">{appointment.notes}</p>
                      </div>
                      <div className="flex flex-col space-y-2">
                        <span className={`px-2 py-1 rounded text-sm ${
                          appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {appointment.status}
                        </span>
                        {appointment.status === 'pending' && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => updateStatus(appointment.id, 'confirmed')}
                              className="px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 flex items-center"
                            >
                              <Check className="h-3 w-3 mr-1" /> Confirmer
                            </button>
                            <button
                              onClick={() => updateStatus(appointment.id, 'rejected')}
                              className="px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 flex items-center"
                            >
                              <X className="h-3 w-3 mr-1" /> Rejeter
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Liste des Utilisateurs */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-xl font-bold flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Utilisateurs
              </h2>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto">
              {users.map((user) => (
                <div key={user.id} className="border-b py-3 last:border-b-0">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-sm">RDV: {user.appointments_count || 0}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-sm ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}