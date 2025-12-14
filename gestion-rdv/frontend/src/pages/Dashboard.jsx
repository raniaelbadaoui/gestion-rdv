import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { appointmentAPI } from '../api';
import toast from 'react-hot-toast';
import { Calendar, LogOut, Plus, X } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    appointment_date: '',
    notes: ''
  });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const res = await appointmentAPI.getAll();
      setAppointments(res.data);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentAPI.create(formData);
      toast.success('Rendez-vous créé');
      setShowForm(false);
      setFormData({ appointment_date: '', notes: '' });
      loadAppointments();
    } catch (error) {
      toast.error('Erreur de création');
    }
  };

  const cancelAppointment = async (id) => {
    if (window.confirm('Annuler ce rendez-vous ?')) {
      try {
        await appointmentAPI.update(id, { status: 'cancelled' });
        toast.success('Rendez-vous annulé');
        loadAppointments();
      } catch (error) {
        toast.error('Erreur');
      }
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
              <span className="ml-2 text-xl font-bold">Mes Rendez-vous</span>
            </div>
            <div className="flex items-center space-x-4">
              <span>Bonjour, {user?.name}</span>
              {user?.role === 'admin' && (
                <button
                  onClick={() => navigate('/admin')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Admin
                </button>
              )}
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
        {/* Bouton Nouveau RDV */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nouveau Rendez-vous
          </button>
        </div>

        {/* Formulaire de création */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Nouveau Rendez-vous</h3>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Date et heure</label>
                <input
                  type="datetime-local"
                  required
                  className="w-full p-2 border rounded"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData({...formData, appointment_date: e.target.value})}
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Notes</label>
                <textarea
                  className="w-full p-2 border rounded"
                  rows="3"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Créer
              </button>
            </form>
          </div>
        )}

        {/* Liste des RDV */}
        {loading ? (
          <div className="text-center">Chargement...</div>
        ) : appointments.length === 0 ? (
          <div className="text-center text-gray-500">Aucun rendez-vous</div>
        ) : (
          <div className="grid gap-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="bg-white p-4 rounded-lg shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold">{new Date(appointment.appointment_date).toLocaleString()}</h3>
                    <p className="text-gray-600">{appointment.notes}</p>
                    <span className={`px-2 py-1 rounded text-sm ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                  {appointment.status === 'pending' && (
                    <button
                      onClick={() => cancelAppointment(appointment.id)}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}