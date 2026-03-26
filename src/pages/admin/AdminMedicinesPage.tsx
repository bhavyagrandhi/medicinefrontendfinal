import { useEffect, useState } from 'react';
import api from '@/services/api';
import DashboardLayout from '@/components/DashboardLayout';
import { Pencil, Trash2, Loader2, X } from 'lucide-react';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  frequency: string;
  stock: number;
  userName?: string;
}

const AdminMedicinesPage = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newStock, setNewStock] = useState(0);
  const [updating, setUpdating] = useState(false);

  const fetchMedicines = async () => {
    try {
      const res = await api.get('/admin/medicines');
      setMedicines(res.data);
    } catch {
      setError('Failed to load medicines');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleUpdateStock = async (id: number) => {
    setUpdating(true);
    try {
      await api.put(`/admin/medicines/${id}`, { stock: newStock });
      setEditingId(null);
      await fetchMedicines();
    } catch {
      setError('Failed to update stock');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this medicine?')) return;
    try {
      await api.delete(`/admin/medicines/${id}`);
      setMedicines((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setError('Failed to delete');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">All Medicines</h1>
          <p className="text-muted-foreground">Manage medicine inventory across all users</p>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-card shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Medicine</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Dosage</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Frequency</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-muted-foreground">Stock</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med) => (
                    <tr key={med.id} className="border-b last:border-0 transition-colors hover:bg-muted/30">
                      <td className="px-6 py-4 font-medium text-foreground">{med.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{med.dosage}</td>
                      <td className="px-6 py-4 text-muted-foreground">{med.frequency}</td>
                      <td className="px-6 py-4">
                        {editingId === med.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              value={newStock}
                              onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                              className="w-20 rounded-lg border border-input bg-background px-2 py-1 text-foreground focus:border-primary focus:outline-none"
                            />
                            <button
                              onClick={() => handleUpdateStock(med.id)}
                              disabled={updating}
                              className="rounded-lg bg-primary px-2 py-1 text-xs font-medium text-primary-foreground"
                            >
                              {updating ? '...' : 'Save'}
                            </button>
                            <button onClick={() => setEditingId(null)} className="text-muted-foreground">
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              med.stock <= 5 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                            }`}
                          >
                            {med.stock}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setEditingId(med.id);
                              setNewStock(med.stock);
                            }}
                            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(med.id)}
                            className="rounded-lg p-2 text-destructive transition-colors hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {medicines.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        No medicines found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminMedicinesPage;
