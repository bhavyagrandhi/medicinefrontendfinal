import { useEffect, useState } from 'react';
import api from '@/services/api';
import DashboardLayout from '@/components/DashboardLayout';
import { Plus, Pencil, Trash2, Loader2, X } from 'lucide-react';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  frequency: string;
  stock: number;
  description?: string;
}

interface MedicineForm {
  name: string;
  dosage: string;
  frequency: string;
  stock: number;
  description: string;
}

const emptyForm: MedicineForm = { name: '', dosage: '', frequency: '', stock: 0, description: '' };

const MedicinesPage = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Medicine | null>(null);
  const [form, setForm] = useState<MedicineForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchMedicines = async () => {
    try {
      const res = await api.get('/medicines');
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

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (med: Medicine) => {
    setEditing(med);
    setForm({ name: med.name, dosage: med.dosage, frequency: med.frequency, stock: med.stock, description: med.description || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/medicines/${editing.id}`, form);
      } else {
        await api.post('/medicines', form);
      }
      setShowModal(false);
      await fetchMedicines();
    } catch {
      setError('Failed to save medicine');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this medicine?')) return;
    try {
      await api.delete(`/medicines/${id}`);
      setMedicines((prev) => prev.filter((m) => m.id !== id));
    } catch {
      setError('Failed to delete medicine');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Medicines</h1>
            <p className="text-muted-foreground">Manage your medicine inventory</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Add Medicine
          </button>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : medicines.length === 0 ? (
          <div className="rounded-xl border bg-card p-12 text-center shadow-card">
            <p className="text-muted-foreground">No medicines yet. Click "Add Medicine" to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {medicines.map((med) => (
              <div
                key={med.id}
                className={`rounded-xl border bg-card p-5 shadow-card transition-shadow hover:shadow-elevated ${
                  med.stock <= 5 ? 'border-warning/50' : ''
                }`}
              >
                <div className="mb-3 flex items-start justify-between">
                  <h3 className="font-semibold text-card-foreground">{med.name}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      med.stock <= 5 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                    }`}
                  >
                    {med.stock} left
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Dosage: {med.dosage}</p>
                <p className="text-sm text-muted-foreground">Frequency: {med.frequency}</p>
                {med.description && (
                  <p className="mt-2 text-sm text-muted-foreground">{med.description}</p>
                )}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => openEdit(med)}
                    className="flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(med.id)}
                    className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-elevated">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-card-foreground">
                  {editing ? 'Edit Medicine' : 'Add Medicine'}
                </h2>
                <button onClick={() => setShowModal(false)} className="rounded-lg p-1 text-muted-foreground hover:bg-muted">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <InputField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
                <InputField label="Dosage" value={form.dosage} onChange={(v) => setForm({ ...form, dosage: v })} placeholder="e.g., 500mg" required />
                <InputField label="Frequency" value={form.frequency} onChange={(v) => setForm({ ...form, frequency: v })} placeholder="e.g., Twice daily" required />
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-foreground">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                    required
                  />
                </div>
                <InputField label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? 'Update' : 'Add'} Medicine
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

const InputField = ({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) => (
  <div>
    <label className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
      placeholder={placeholder}
      required={required}
    />
  </div>
);

export default MedicinesPage;
