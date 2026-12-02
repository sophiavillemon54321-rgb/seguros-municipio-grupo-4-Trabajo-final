import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  LogOut, Car, Users, AlertTriangle, FileWarning,
  Plus, Pencil, Trash2, Search, Shield
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('multas');
  const [stats, setStats] = useState({ totalPersonas: 0, totalVehiculos: 0, totalAccidentes: 0, totalMultas: 0, sumaImportes: 0 });
  const [multas, setMultas] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [accidentes, setAccidentes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const itemsPorPagina = 5;

  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formMulta, setFormMulta] = useState({
    fecha: '', hora: '', lugar: '', importe: '', dni_conductor: '', matricula_vehiculo: ''
  });

  const cargarTodo = async () => {
    try {
      const [resStats, resMultas, resPersonas, resVehiculos, resAccidentes] = await Promise.all([
        api.get('/stats'),
        api.get('/multas'),
        api.get('/personas'),
        api.get('/vehiculos'),
        api.get('/accidentes')
      ]);
      setStats(resStats.data.data);
      setMultas(resMultas.data.data);
      setPersonas(resPersonas.data.data);
      setVehiculos(resVehiculos.data.data);
      setAccidentes(resAccidentes.data.data);

      if (user?.rol === 'admin') {
        const resUsers = await api.get('/usuarios');
        setUsuarios(resUsers.data.data);
      }
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        logoutUser();
        navigate('/');
      }
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const abrirModalCrear = () => {
    setEditId(null);
    setFormMulta({
      fecha: new Date().toISOString().split('T')[0],
      hora: '12:00',
      lugar: '',
      importe: '',
      dni_conductor: personas[0]?.dni || '',
      matricula_vehiculo: vehiculos[0]?.matricula || ''
    });
    setModalOpen(true);
  };

  const abrirModalEditar = (multa) => {
    setEditId(multa.num_referencia);
    setFormMulta({
      fecha: multa.fecha.split('T')[0],
      hora: multa.hora,
      lugar: multa.lugar,
      importe: multa.importe,
      dni_conductor: multa.dni_conductor,
      matricula_vehiculo: multa.matricula_vehiculo
    });
    setModalOpen(true);
  };

  const guardarMulta = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/multas/${editId}`, formMulta);
        Swal.fire('Actualizada', 'La multa fue modificada correctamente.', 'success');
      } else {
        await api.post('/multas', formMulta);
        Swal.fire('Registrada', 'La multa fue creada correctamente.', 'success');
      }
      setModalOpen(false);
      cargarTodo();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.message || 'No se pudo guardar la multa.', 'error');
    }
  };

  const eliminarMulta = async (id) => {
    const resultado = await Swal.fire({
      title: '¿Eliminar multa?',
      text: `¿Estás seguro de eliminar la multa #${id}? Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        await api.delete(`/multas/${id}`);
        Swal.fire('Eliminada', 'El registro de multa ha sido eliminado.', 'success');
        cargarTodo();
      } catch (error) {
        Swal.fire('Acceso Denegado', error.response?.data?.message || 'No se pudo eliminar.', 'error');
      }
    }
  };

  const multasFiltradas = multas.filter((m) =>
    `${m.num_referencia} ${m.nombre} ${m.apellidos} ${m.matricula_vehiculo} ${m.lugar}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );
  const totalPaginas = Math.ceil(multasFiltradas.length / itemsPorPagina) || 1;
  const multasPaginadas = multasFiltradas.slice((pagina - 1) * itemsPorPagina, pagina * itemsPorPagina);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-pink-100 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-pink-600 text-white p-2 rounded-lg">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Agencia de Seguros Municipal</h1>
            <p className="text-xs text-gray-500">Grupo 4 · Sistema de Control Vial</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-pink-50 px-3 py-1.5 rounded-full border border-pink-200">
            <img
              src={user?.imagen || `https://ui-avatars.com/api/?name=${user?.usuario}&background=db2777&color=fff`}
              alt="Perfil"
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="text-sm">
              <p className="font-semibold text-gray-800 leading-none">{user?.usuario}</p>
              <span className="text-[11px] font-bold uppercase text-pink-600">{user?.rol}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition"
          >
            <LogOut size={16} /> Salir
          </button>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto p-6 space-y-6 flex-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-pink-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Multas Registradas</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalMultas}</p>
              <p className="text-xs text-pink-600 font-medium mt-1">
                Total: ${Number(stats.sumaImportes).toLocaleString('es-CO')}
              </p>
            </div>
            <div className="bg-pink-100 text-pink-600 p-3 rounded-xl"><FileWarning size={26} /></div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-pink-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Accidentes Reportados</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalAccidentes}</p>
            </div>
            <div className="bg-amber-100 text-amber-600 p-3 rounded-xl"><AlertTriangle size={26} /></div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-pink-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Vehículos Asegurados</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalVehiculos}</p>
            </div>
            <div className="bg-sky-100 text-sky-600 p-3 rounded-xl"><Car size={26} /></div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-pink-100 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Ciudadanos / Conductores</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalPersonas}</p>
            </div>
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl"><Users size={26} /></div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
          {[
            { id: 'multas', label: 'Gestión de Multas (CRUD)' },
            { id: 'accidentes', label: 'Accidentes' },
            { id: 'vehiculos', label: 'Vehículos y Propietarios' },
            { id: 'personas', label: 'Personas' },
            ...(user?.rol === 'admin' ? [{ id: 'usuarios', label: 'Usuarios del Sistema (Admin)' }] : [])
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id
                  ? 'bg-pink-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-pink-50 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'multas' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Buscar por ref, conductor, placa o lugar..."
                  value={busqueda}
                  onChange={(e) => { setBusqueda(e.target.value); setPagina(1); }}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none"
                />
              </div>

              <button
                onClick={abrirModalCrear}
                className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-sm transition"
              >
                <Plus size={18} /> Nueva Multa
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-pink-50 text-pink-900 border-b border-pink-100">
                    <th className="p-3">Ref #</th>
                    <th className="p-3">Fecha / Hora</th>
                    <th className="p-3">Conductor (DNI)</th>
                    <th className="p-3">Vehículo</th>
                    <th className="p-3">Lugar</th>
                    <th className="p-3">Importe</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {multasPaginadas.map((m) => (
                    <tr key={m.num_referencia} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-pink-600">#{m.num_referencia}</td>
                      <td className="p-3">{m.fecha.split('T')[0]} · {m.hora}</td>
                      <td className="p-3">{m.nombre} {m.apellidos} <span className="text-xs text-gray-400">({m.dni_conductor})</span></td>
                      <td className="p-3 font-mono font-semibold">{m.matricula_vehiculo} <span className="font-sans font-normal text-xs text-gray-500">{m.marca}</span></td>
                      <td className="p-3">{m.lugar}</td>
                      <td className="p-3 font-semibold text-gray-800">${Number(m.importe).toLocaleString('es-CO')}</td>
                      <td className="p-3 flex justify-center gap-2">
                        <button
                          onClick={() => abrirModalEditar(m)}
                          className="p-1.5 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                        {(user?.rol === 'admin' || user?.rol === 'moderador') && (
                          <button
                            onClick={() => eliminarMulta(m.num_referencia)}
                            className="p-1.5 bg-rose-100 text-rose-700 rounded-lg hover:bg-rose-200"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
              <span>Mostrando {multasPaginadas.length} de {multasFiltradas.length} registros</span>
              <div className="flex gap-1">
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setPagina(num)}
                    className={`px-3 py-1 rounded ${pagina === num ? 'bg-pink-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'accidentes' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-x-auto">
            <h2 className="font-bold text-gray-800 mb-4">Registro de Accidentes Municipales</h2>
            <table className="w-full text-left text-sm">
              <thead className="bg-pink-50 text-pink-900">
                <tr>
                  <th className="p-3">Ref #</th>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Hora</th>
                  <th className="p-3">Lugar</th>
                  <th className="p-3">Personas y Vehículos Involucrados</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {accidentes.map((a) => (
                  <tr key={a.num_referencia}>
                    <td className="p-3 font-bold text-pink-600">#{a.num_referencia}</td>
                    <td className="p-3">{a.fecha.split('T')[0]}</td>
                    <td className="p-3">{a.hora}</td>
                    <td className="p-3">{a.lugar}</td>
                    <td className="p-3 text-gray-600">{a.involucrados || 'Sin registros asociados'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'vehiculos' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-x-auto">
            <h2 className="font-bold text-gray-800 mb-4">Vehículos y Copropietarios</h2>
            <table className="w-full text-left text-sm">
              <thead className="bg-pink-50 text-pink-900">
                <tr>
                  <th className="p-3">Matrícula</th>
                  <th className="p-3">Marca</th>
                  <th className="p-3">Modelo</th>
                  <th className="p-3">Propietario(s)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vehiculos.map((v) => (
                  <tr key={v.matricula}>
                    <td className="p-3 font-mono font-bold text-pink-600">{v.matricula}</td>
                    <td className="p-3">{v.marca}</td>
                    <td className="p-3">{v.modelo}</td>
                    <td className="p-3">{v.propietarios}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'personas' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-x-auto">
            <h2 className="font-bold text-gray-800 mb-4">Padrón de Personas</h2>
            <table className="w-full text-left text-sm">
              <thead className="bg-pink-50 text-pink-900">
                <tr>
                  <th className="p-3">DNI</th>
                  <th className="p-3">Nombre Completo</th>
                  <th className="p-3">Dirección</th>
                  <th className="p-3">Población</th>
                  <th className="p-3">Teléfono</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {personas.map((p) => (
                  <tr key={p.dni}>
                    <td className="p-3 font-semibold">{p.dni}</td>
                    <td className="p-3">{p.nombre} {p.apellidos}</td>
                    <td className="p-3">{p.direccion}</td>
                    <td className="p-3">{p.poblacion}</td>
                    <td className="p-3">{p.telefono}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'usuarios' && user?.rol === 'admin' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-x-auto">
            <h2 className="font-bold text-gray-800 mb-4">Gestión de Usuarios (Acceso Exclusivo Admin)</h2>
            <table className="w-full text-left text-sm">
              <thead className="bg-pink-50 text-pink-900">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Usuario</th>
                  <th className="p-3">Rol</th>
                  <th className="p-3">Fecha Creación</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3">{u.id}</td>
                    <td className="p-3 font-semibold">{u.usuario}</td>
                    <td className="p-3 uppercase text-xs font-bold text-pink-600">{u.rol}</td>
                    <td className="p-3">{new Date(u.creado_en).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-800">
              {editId ? `Editar Multa #${editId}` : 'Registrar Nueva Multa'}
            </h3>
            <form onSubmit={guardarMulta} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={formMulta.fecha}
                    onChange={(e) => setFormMulta({ ...formMulta, fecha: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Hora</label>
                  <input
                    type="time"
                    required
                    value={formMulta.hora}
                    onChange={(e) => setFormMulta({ ...formMulta, hora: e.target.value })}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Conductor (DNI)</label>
                <select
                  required
                  value={formMulta.dni_conductor}
                  onChange={(e) => setFormMulta({ ...formMulta, dni_conductor: e.target.value })}
                  className="w-full border rounded-lg p-2"
                >
                  {personas.map((p) => (
                    <option key={p.dni} value={p.dni}>{p.dni} - {p.nombre} {p.apellidos}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Vehículo (Matrícula)</label>
                <select
                  required
                  value={formMulta.matricula_vehiculo}
                  onChange={(e) => setFormMulta({ ...formMulta, matricula_vehiculo: e.target.value })}
                  className="w-full border rounded-lg p-2"
                >
                  {vehiculos.map((v) => (
                    <option key={v.matricula} value={v.matricula}>{v.matricula} - {v.marca} {v.modelo}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1">Lugar de Infracción</label>
                <input
                  type="text"
                  required
                  value={formMulta.lugar}
                  onChange={(e) => setFormMulta({ ...formMulta, lugar: e.target.value })}
                  placeholder="Ej: Av. 30 de Agosto # 25"
                  className="w-full border rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Importe ($ COP)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formMulta.importe}
                  onChange={(e) => setFormMulta({ ...formMulta, importe: e.target.value })}
                  placeholder="580000"
                  className="w-full border rounded-lg p-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
