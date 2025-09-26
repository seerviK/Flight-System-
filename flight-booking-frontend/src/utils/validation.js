// Comprehensive validation utility functions

export const ValidationRules = {
  // Email validation
  email: (value) => {
    if (!value?.trim()) return 'Email is required';
    if (value.length > 150) return 'Email must not exceed 150 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
    return '';
  },

  // Password validation
  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    if (value.length > 255) return 'Password must not exceed 255 characters';
    return '';
  },

  // Name validation (for first name, last name, full name)
  name: (value, fieldName = 'Name', minLength = 1, maxLength = 50) => {
    if (!value?.trim()) return `${fieldName} is required`;
    if (value.trim().length < minLength) return `${fieldName} must be at least ${minLength} character${minLength > 1 ? 's' : ''}`;
    if (value.trim().length > maxLength) return `${fieldName} must not exceed ${maxLength} characters`;
    if (!/^[a-zA-Z\s]+$/.test(value.trim())) return `${fieldName} can only contain letters and spaces`;
    return '';
  },

  // Full name validation (for registration)
  fullName: (value) => ValidationRules.name(value, 'Full name', 2, 100),

  // First name validation
  firstName: (value) => ValidationRules.name(value, 'First name', 1, 50),

  // Last name validation
  lastName: (value) => ValidationRules.name(value, 'Last name', 1, 50),

  // Mobile/Phone number validation
  mobileNumber: (value) => {
    if (!value?.trim()) return 'Mobile number is required';
    const cleanNumber = value.replace(/\s+/g, '');
    if (!/^\+?\d{10,15}$/.test(cleanNumber)) return 'Mobile number must be 10-15 digits';
    return '';
  },

  // Phone number validation (for contact)
  phoneNumber: (value) => {
    if (!value?.trim()) return 'Phone number is required';
    if (value.length > 20) return 'Phone number must not exceed 20 characters';
    if (!/^[+]?[\d\s\-()]+$/.test(value)) return 'Please enter a valid phone number';
    return '';
  },

  // Age validation
  age: (value) => {
    if (!value) return 'Age is required';
    const ageNum = parseInt(value);
    if (isNaN(ageNum)) return 'Age must be a valid number';
    if (ageNum < 1) return 'Age must be at least 1';
    if (ageNum > 120) return 'Age must not exceed 120';
    return '';
  },

  // Password confirmation validation
  confirmPassword: (value, originalPassword) => {
    if (!value) return 'Password confirmation is required';
    if (value !== originalPassword) return 'Passwords do not match';
    return '';
  },

  // Required field validation
  required: (value, fieldName = 'Field') => {
    if (!value?.toString().trim()) return `${fieldName} is required`;
    return '';
  },

  // Positive number validation
  positiveNumber: (value, fieldName = 'Value') => {
    if (!value) return `${fieldName} is required`;
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return `${fieldName} must be a positive number`;
    return '';
  }
};

// Form validation utilities
export const FormValidator = {
  // Validate multiple fields at once
  validateFields: (formData, rules) => {
    const errors = {};
    let hasErrors = false;

    Object.keys(rules).forEach(field => {
      const rule = rules[field];
      const value = formData[field];
      let error = '';

      if (typeof rule === 'function') {
        error = rule(value);
      } else if (Array.isArray(rule)) {
        // Multiple validation rules for one field
        for (const r of rule) {
          error = r(value);
          if (error) break;
        }
      }

      if (error) {
        errors[field] = error;
        hasErrors = true;
      }
    });

    return { errors, hasErrors };
  },

  // Validate a single field
  validateField: (value, rule) => {
    if (typeof rule === 'function') {
      return rule(value);
    } else if (Array.isArray(rule)) {
      for (const r of rule) {
        const error = r(value);
        if (error) return error;
      }
    }
    return '';
  }
};

// Common validation rule sets for different forms
export const ValidationRuleSets = {
  // User registration form
  registration: {
    userName: ValidationRules.fullName,
    userEmail: ValidationRules.email,
    userMobileNumber: ValidationRules.mobileNumber,
    userPassword: ValidationRules.password,
    confirmPassword: (value, formData) => ValidationRules.confirmPassword(value, formData?.userPassword)
  },

  // User login form
  login: {
    userEmail: ValidationRules.email,
    userPassword: ValidationRules.password
  },

  // Passenger details
  passenger: {
    firstName: ValidationRules.firstName,
    lastName: ValidationRules.lastName,
    age: ValidationRules.age
  },

  // Contact details
  contact: {
    contactEmail: ValidationRules.email,
    contactPhone: ValidationRules.phoneNumber
  }
};

// Real-time validation hook helper
export const useFieldValidation = () => {
  const validateField = (fieldName, value, ruleset, formData = null) => {
    const rule = ruleset[fieldName];
    if (!rule) return '';

    if (typeof rule === 'function') {
      // Handle special cases where validation depends on other form data
      if (rule.length > 1 && formData) {
        return rule(value, formData);
      }
      return rule(value);
    }

    return '';
  };

  return { validateField };
};

export default {
  ValidationRules,
  FormValidator,
  ValidationRuleSets,
  useFieldValidation
};