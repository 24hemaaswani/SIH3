import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// User roles
export const ROLES = {
  MINISTRY: 'ministry',
  STATE: 'state',
  DISTRICT: 'district',
  GP: 'gp',
  DEPARTMENT: 'department',
  CONTRACTOR: 'contractor',
  PUBLIC: 'public'
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('pm_ajay_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      // If role is NOT state, use mock login for now (or handle as needed)
      // The backend currently only supports 'state_admin'
      if (credentials.role !== ROLES.STATE && credentials.role !== ROLES.DISTRICT) {
        // Fallback to mock for other roles for demo purposes if needed, 
        // OR strictly enforce backend login. 
        // For this task, let's try to hit the backend if it's state admin.
        console.warn("Backend only supports State Admin currently. Using mock for others.");
        const mockUsers = {
          ministry: {
            id: 1,
            name: 'Ministry Admin',
            email: 'admin@mosje.gov.in',
            role: ROLES.MINISTRY,
            department: 'Ministry of Social Justice & Empowerment'
          },
          district: {
            id: 3,
            name: 'District Collector - Pune',
            email: 'collector@pune.gov.in',
            role: ROLES.DISTRICT,
            state: 'Maharashtra',
            district: 'Pune',
            department: 'District Administration'
          },
          gp: {
            id: 4,
            name: 'GP Officer - Shirur',
            email: 'gp@shirur.gov.in',
            role: ROLES.GP,
            state: 'Maharashtra',
            district: 'Pune',
            block: 'Shirur',
            gp: 'Shirur Gram Panchayat'
          },
          department: {
            id: 5,
            name: 'PWD Engineer - Pune',
            email: 'pwd@pune.gov.in',
            role: ROLES.DEPARTMENT,
            state: 'Maharashtra',
            district: 'Pune',
            department: 'Public Works Department'
          },
          contractor: {
            id: 6,
            name: 'ABC Construction Pvt Ltd',
            email: 'contact@abcconstruction.com',
            role: ROLES.CONTRACTOR,
            state: 'Maharashtra',
            district: 'Pune',
            company: 'ABC Construction Pvt Ltd'
          },
          public: {
            id: 7,
            name: 'Public User',
            email: 'public@example.com',
            role: ROLES.PUBLIC
          }
        };
        const mockUser = mockUsers[credentials.role] || mockUsers.public;
        setUser(mockUser);
        localStorage.setItem('pm_ajay_user', JSON.stringify(mockUser));
        return mockUser;
      }

      // Real Backend Login for State Admin
      // We need email/password from credentials. 
      // The Login component currently passes { role: selectedRole } and has separate inputs for email/pass.
      // We need to update Login.jsx to pass email/password to this function.

      // Assuming Login.jsx will be updated to pass { email, password, role }
      const { email, password } = credentials;

      // Dynamic import to avoid circular dependency issues if any, or just import at top.
      // Better to import at top, but I'll use inline require or assume import is added.
      // Let's add import at the top in a separate edit or assume I can add it here.
      // Actually, I should have added the import first. 
      // I will use fetch for now to be safe or I will add the import in a separate step.
      // Let's use the api service we just created. I'll add the import in the next step.

      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const authenticatedUser = {
        ...data.user,
        token: data.token // Store token for future requests
      };

      setUser(authenticatedUser);
      localStorage.setItem('pm_ajay_user', JSON.stringify(authenticatedUser));
      return authenticatedUser;

    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pm_ajay_user');
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    hasRole: (role) => user?.role === role,
    hasAnyRole: (roles) => roles.includes(user?.role)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
