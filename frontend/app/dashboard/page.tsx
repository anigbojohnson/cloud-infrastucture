import Link from "next/link";
import {
  Activity,
  Bell,
  Boxes,
  Cloud,
  CloudCog,
  Database,
  Gauge,
  LayoutDashboard,
  LifeBuoy,
  LockKeyhole,
  LogOut,
  Plus,
  Server,
  Settings,
  ShieldCheck,
  Users,
  ArrowUpRight,
  CircleCheck,
  Clock3,
} from "lucide-react";

const metrics = [
  {
    title: "Cloud resources",
    value: "24",
    change: "Across your environments",
    icon: CloudCog,
  },
  {
    title: "Active services",
    value: "18",
    change: "Services currently running",
    icon: Boxes,
  },
  {
    title: "Team members",
    value: "05",
    change: "In your organisation",
    icon: Users,
  },
  {
    title: "Security status",
    value: "Good",
    change: "No critical alerts",
    icon: ShieldCheck,
  },
];

const resources = [
  { name: "Production API", type: "Application", environment: "Production", status: "Healthy", icon: Server },
  { name: "Primary Database", type: "Database", environment: "Production", status: "Healthy", icon: Database },
  { name: "Development Cluster", type: "Kubernetes", environment: "Development", status: "Healthy", icon: Boxes },
  { name: "Monitoring Service", type: "Monitoring", environment: "Staging", status: "Pending", icon: Activity },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Infrastructure", icon: Cloud },
  { label: "Resources", icon: Boxes },
  { label: "Monitoring", icon: Gauge },
  { label: "Team members", icon: Users },
];

export default function DashboardPage() {
  return (
    <main className="flex min-h-screen bg-slate-50">
      <aside className="dashboard-sidebar sidebar fixed inset-y-0 left-0 z-20 flex w-64 flex-col text-white">
        <div className="flex h-20 items-center gap-3 border-b border-slate-800 px-6">
          <div className="rounded-xl bg-blue-600 p-2">
            <Cloud size={23} />
          </div>
          <span className="text-xl font-bold">
            Cloud<span className="text-blue-400">Ops</span>
          </span>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>
          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800/60 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold">
              JC
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Johnson Cloud Engineering</p>
              <p className="mt-0.5 text-xs text-slate-400">OWNER</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-4">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Platform
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href="/dashboard"
                className={`sidebar-link ${item.active ? "active" : ""}`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}

          <p className="mb-3 mt-8 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Management
          </p>

          <Link href="/dashboard" className="sidebar-link">
            <Settings size={18} />
            Settings
          </Link>
          <Link href="/dashboard" className="sidebar-link">
            <LockKeyhole size={18} />
            Access control
          </Link>
        </nav>

        <div className="border-t border-slate-800 p-4">
          <Link href="/login" className="sidebar-link">
            <LogOut size={18} />
            Sign out
          </Link>
          <div className="mt-3 flex items-center gap-2 px-3 text-xs text-slate-500">
            <LifeBuoy size={15} />
            CloudOps Platform
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 md:ml-64">
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div>
            <p className="text-xs text-slate-400">Workspace / Overview</p>
            <h1 className="mt-1 text-lg font-bold text-slate-900">Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
            </button>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">Johnson</p>
                <p className="text-xs text-slate-400">Owner</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                JA
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Welcome back, Johnson
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Here's what's happening with your infrastructure today.
              </p>
            </div>
            <button className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">
              <Plus size={17} />
              Add resource
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">{metric.title}</p>
                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Icon size={20} />
                    </div>
                  </div>
                  <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
                    {metric.value}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">{metric.change}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">Infrastructure overview</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Resource distribution across environments
                  </p>
                </div>
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                  All environments
                </span>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {[
                  { name: "Production", value: "12", width: "100%" },
                  { name: "Development", value: "08", width: "66%" },
                  { name: "Staging", value: "04", width: "33%" },
                ].map((environment) => (
                  <div key={environment.name}>
                    <p className="text-xs text-slate-500">{environment.name}</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{environment.value}</p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: environment.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-9 rounded-xl bg-blue-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-blue-600">
                    <Activity size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Infrastructure visibility
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Connect your cloud providers to begin monitoring resources.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-slate-900">System status</h3>
              <p className="mt-1 text-xs text-slate-500">Platform service overview</p>

              <div className="mt-7 space-y-5">
                {[
                  { name: "API service", status: "Operational" },
                  { name: "Database", status: "Operational" },
                  { name: "Authentication", status: "Operational" },
                ].map((service) => (
                  <div key={service.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CircleCheck size={18} className="text-emerald-500" />
                      <span className="text-sm text-slate-700">{service.name}</span>
                    </div>
                    <span className="text-xs font-medium text-emerald-600">
                      {service.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock3 size={15} />
                  Sample dashboard information
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h3 className="font-bold text-slate-900">Recent resources</h3>
                <p className="mt-1 text-xs text-slate-500">
                  An overview of your infrastructure resources
                </p>
              </div>
              <button className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                View all <ArrowUpRight size={16} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Resource</th>
                    <th className="px-6 py-4 font-medium">Type</th>
                    <th className="px-6 py-4 font-medium">Environment</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((resource) => {
                    const Icon = resource.icon;
                    return (
                      <tr key={resource.name} className="border-t border-slate-100">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3 font-medium text-slate-800">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                              <Icon size={17} />
                            </div>
                            {resource.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{resource.type}</td>
                        <td className="px-6 py-4 text-slate-500">{resource.environment}</td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            resource.status === "Healthy"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}>
                            {resource.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <p className="pb-4 text-center text-xs text-slate-400">
            CloudOps Infrastructure Management Platform
          </p>
        </div>
      </section>
    </main>
  );
}