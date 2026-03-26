import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import DashboardLayout from "@/components/DashboardLayout";
import { Pill, AlertTriangle, Package } from "lucide-react";

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  frequency: string;
  stock: number;
}

const LOW_STOCK_THRESHOLD = 5;

const UserDashboard = () => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchMedicines = async () => {
      try {
        const res = await api.get<Medicine[]>("/medicines");
        if (isMounted) {
          setMedicines(res.data);
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load medicines");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMedicines();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalMeds = useMemo(() => medicines.length, [medicines]);

  const lowStock = useMemo(
    () => medicines.filter((m) => m.stock <= LOW_STOCK_THRESHOLD).length,
    [medicines]
  );

  const totalStock = useMemo(
    () => medicines.reduce((sum, m) => sum + m.stock, 0),
    [medicines]
  );

  const displayName =
    user?.name ||
    user?.email?.split("@")[0] ||
    "User";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {displayName} 👋
          </h1>
          <p className="text-muted-foreground">
            Here's your medicine overview
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Pill className="h-5 w-5" />}
            label="Total Medicines"
            value={totalMeds}
            color="primary"
          />
          <StatCard
            icon={<Package className="h-5 w-5" />}
            label="Total Stock"
            value={totalStock}
            color="success"
          />
          <StatCard
            icon={<AlertTriangle className="h-5 w-5" />}
            label="Low Stock"
            value={lowStock}
            color="warning"
          />
        </div>

        {/* Medicines List */}
        <div className="rounded-xl border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-semibold text-card-foreground">
            Your Medicines
          </h2>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : error ? (
            <p className="text-destructive">{error}</p>
          ) : medicines.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              No medicines added yet. Go to My Medicines to add some.
            </p>
          ) : (
            <div className="space-y-3">
              {medicines.slice(0, 5).map((med) => {
                const isLow = med.stock <= LOW_STOCK_THRESHOLD;

                return (
                  <div
                    key={med.id}
                    className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${
                      isLow
                        ? "border-warning/50 bg-warning/5"
                        : "bg-background"
                    }`}
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {med.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {med.dosage} — {med.frequency}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isLow
                          ? "bg-warning/10 text-warning"
                          : "bg-success/10 text-success"
                      }`}
                    >
                      Stock: {med.stock}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

const StatCard = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: "primary" | "success" | "warning";
}) => {
  const colorMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
  };

  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorMap[color]}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-card-foreground">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;