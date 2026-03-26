import { useEffect, useState } from "react";
import api from "@/services/api";
import DashboardLayout from "@/components/DashboardLayout";
import { Users, Pill, AlertTriangle, TrendingUp } from "lucide-react";

const AdminDashboard = () => {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalMedicines, setTotalMedicines] = useState(0);
  const [totalReminders, setTotalReminders] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [todayReminders, setTodayReminders] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/admin/analytics");
        const data = res.data;

        setTotalUsers(data.totalUsers);
        setTotalMedicines(data.totalMedicines);
        setTotalReminders(data.totalRemindersSent);
        setLowStock(data.totalOutOfStock);
        setTodayReminders(data.todayReminders);
      } catch (err) {
        setError("Failed to load admin data");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const stockHealth =
    totalMedicines === 0
      ? 100
      : Math.round(
          ((totalMedicines - lowStock) / totalMedicines) * 100
        );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            System overview and analytics
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Users className="h-5 w-5" />}
            label="Total Users"
            value={totalUsers}
            color="primary"
          />

          <StatCard
            icon={<Pill className="h-5 w-5" />}
            label="Total Medicines"
            value={totalMedicines}
            color="success"
          />

          <StatCard
            icon={<AlertTriangle className="h-5 w-5" />}
            label="Out Of Stock"
            value={lowStock}
            color="warning"
          />

          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Stock Health"
            value={stockHealth}
            suffix="%"
            color="primary"
          />
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">
            Today Reminders Sent
          </p>
          <p className="text-2xl font-bold text-card-foreground">
            {todayReminders}
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-card">
          <p className="text-sm text-muted-foreground">
            Total Reminders Sent
          </p>
          <p className="text-2xl font-bold text-card-foreground">
            {totalReminders}
          </p>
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
  suffix = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: "primary" | "success" | "warning";
  suffix?: string;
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
            {suffix}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;