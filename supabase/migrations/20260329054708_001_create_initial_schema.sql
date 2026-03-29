/*
  # Create Employee Management System Schema

  1. New Tables
    - `departments` - Store department information
    - `employees` - Store employee details with department assignment
    - `tasks` - Store task assignments from owner to employees
  
  2. Structure
    - Departments: IT, HR, Backoffice, Sales
    - Employees: Each belongs to a department
    - Tasks: Owner assigns tasks to specific employees
  
  3. Features
    - Simple data model without authentication
    - Timestamps for tracking
    - Task status management (pending, in_progress, completed)
*/

CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  department_id uuid NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  assigned_to uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  assigned_by text DEFAULT 'owner',
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

INSERT INTO departments (name) VALUES ('IT'), ('HR'), ('Backoffice'), ('Sales')
ON CONFLICT DO NOTHING;

INSERT INTO employees (name, email, department_id) 
SELECT 'John IT', 'john.it@company.com', id FROM departments WHERE name = 'IT'
ON CONFLICT DO NOTHING;

INSERT INTO employees (name, email, department_id)
SELECT 'Sarah HR', 'sarah.hr@company.com', id FROM departments WHERE name = 'HR'
ON CONFLICT DO NOTHING;

INSERT INTO employees (name, email, department_id)
SELECT 'Mike Backoffice', 'mike.bo@company.com', id FROM departments WHERE name = 'Backoffice'
ON CONFLICT DO NOTHING;

INSERT INTO employees (name, email, department_id)
SELECT 'Alice Sales', 'alice.sales@company.com', id FROM departments WHERE name = 'Sales'
ON CONFLICT DO NOTHING;
