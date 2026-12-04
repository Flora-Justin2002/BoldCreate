export type Department =
  | 'Engineering'
  | 'Design'
  | 'Product'
  | 'Marketing'
  | 'Sales'
  | 'Human Resources'
  | 'Finance';

export type EmploymentStatus = 'Active' | 'On Leave' | 'Remote';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  department: Department;
  status: EmploymentStatus;
  hireDate: string;
  salary: number;
}

export type EmployeeFormData = Omit<Employee, 'id'>;
