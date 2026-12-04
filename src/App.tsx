import { useState, useMemo, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Building2,
  Briefcase,
  DollarSign,
  Mail,
  Phone,
} from 'lucide-react';
import { Department, Employee, EmployeeFormData, EmploymentStatus } from './types/employee';
import { initialEmployees } from './data/initialEmployees';
import { EmployeeModal } from './components/EmployeeModal';

const STORAGE_KEY = 'peoplehub_employees_v1';

const DEPARTMENTS: Array<'All' | Department> = [
  'All',
  'Engineering',
  'Design',
  'Product',
  'Marketing',
  'Sales',
  'Human Resources',
  'Finance',
];

const STATUSES: Array<'All' | EmploymentStatus> = ['All', 'Active', 'Remote', 'On Leave'];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Employee[]) : initialEmployees;
    } catch {
      return initialEmployees;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | Department>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EmploymentStatus>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Ignore storage quota errors
    }
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return employees.filter((emp) => {
      const matchesSearch =
        !q ||
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = employees.length;
    const activeCount = employees.filter((e) => e.status === 'Active' || e.status === 'Remote').length;
    const departmentsCount = new Set(employees.map((e) => e.department)).size;
    const avgSalary =
      total > 0 ? Math.round(employees.reduce((sum, e) => sum + e.salary, 0) / total) : 0;
    return { total, activeCount, departmentsCount, avgSalary };
  }, [employees]);

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsModalOpen(true);
  };

  const handleSaveEmployee = (data: EmployeeFormData) => {
    if (editingEmployee) {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === editingEmployee.id ? { ...data, id: emp.id } : emp))
      );
    } else {
      const newEmployee: Employee = {
        ...data,
        id: `emp-${Date.now()}`,
      };
      setEmployees((prev) => [newEmployee, ...prev]);
    }
    setIsModalOpen(false);
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (employee: Employee) => {
    const confirmed = window.confirm(
      `Remove ${employee.firstName} ${employee.lastName} from the directory?`
    );
    if (!confirmed) return;
    setEmployees((prev) => prev.filter((emp) => emp.id !== employee.id));
  };

  const statusBadgeClass = (status: EmploymentStatus) => {
    switch (status) {
      case 'Active':
        return 'badge badge-active';
      case 'Remote':
        return 'badge badge-remote';
      case 'On Leave':
        return 'badge badge-leave';
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Users size={20} />
            </div>
            <div>
              <h1>PeopleHub</h1>
              <p>Employee Directory & Management</p>
            </div>
          </div>

          <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
            <UserPlus size={18} />
            Add Employee
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="stats-grid" aria-label="Organization summary">
          <div className="stat-card">
            <div className="stat-icon stat-icon-blue">
              <Users size={20} />
            </div>
            <div>
              <span className="stat-label">Total Employees</span>
              <strong className="stat-value">{stats.total}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-green">
              <Briefcase size={20} />
            </div>
            <div>
              <span className="stat-label">Active & Remote</span>
              <strong className="stat-value">{stats.activeCount}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-purple">
              <Building2 size={20} />
            </div>
            <div>
              <span className="stat-label">Departments</span>
              <strong className="stat-value">{stats.departmentsCount}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-amber">
              <DollarSign size={20} />
            </div>
            <div>
              <span className="stat-label">Avg. Salary</span>
              <strong className="stat-value">{formatCurrency(stats.avgSalary)}</strong>
            </div>
          </div>
        </section>

        <section className="toolbar" aria-label="Search and filters">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="search"
              placeholder="Search by name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search employees"
            />
          </div>

          <div className="filter-group">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value as 'All' | Department)}
              aria-label="Filter by department"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | EmploymentStatus)}
              aria-label="Filter by status"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="table-card" aria-label="Employee list">
          {filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <Users size={40} />
              <h3>No employees found</h3>
              <p>Try adjusting your search or filter criteria, or add a new employee.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Role & Department</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Hire Date</th>
                    <th>Salary</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="avatar">{getInitials(emp.firstName, emp.lastName)}</div>
                          <div>
                            <div className="employee-name">
                              {emp.firstName} {emp.lastName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="role-title">{emp.role}</div>
                        <div className="dept-sub">{emp.department}</div>
                      </td>
                      <td>
                        <div className="contact-line">
                          <Mail size={14} />
                          <span>{emp.email}</span>
                        </div>
                        {emp.phone && (
                          <div className="contact-line contact-sub">
                            <Phone size={14} />
                            <span>{emp.phone}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={statusBadgeClass(emp.status)}>{emp.status}</span>
                      </td>
                      <td>{emp.hireDate}</td>
                      <td className="salary-cell">{formatCurrency(emp.salary)}</td>
                      <td className="actions-col">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => handleOpenEdit(emp)}
                            aria-label={`Edit ${emp.firstName} ${emp.lastName}`}
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            onClick={() => handleDeleteEmployee(emp)}
                            aria-label={`Delete ${emp.firstName} ${emp.lastName}`}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <EmployeeModal
        isOpen={isModalOpen}
        employee={editingEmployee}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
      />
    </div>
  );
}
