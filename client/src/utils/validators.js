import * as yup from 'yup';

export const loginSchema = yup.object({
  email:    yup.string().email('Invalid email').required('Email required'),
  password: yup.string().min(8, 'Min 8 characters').required('Password required'),
});

export const registerSchema = yup.object({
  firstName: yup.string().trim().min(2).required('First name required'),
  lastName:  yup.string().trim().min(2).required('Last name required'),
  email:     yup.string().email('Invalid email').required('Email required'),
  password:  yup.string().min(8, 'Min 8 characters').required('Password required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm password'),
  company:  yup.string().trim().required('Company name required'),
  country:  yup.string().required('Country required'),
  role:     yup.string().oneOf(['buyer','supplier']).required(),
});

export const rfqSchema = yup.object({
  title:       yup.string().trim().min(5).required('Product name required'),
  description: yup.string().trim().min(20).required('Description required'),
  quantity:    yup.number().positive().integer().required('Quantity required'),
  targetPrice: yup.number().positive().nullable(),
  destCountry: yup.string().required('Destination country required'),
});

export const productSchema = yup.object({
  'title.en':          yup.string().trim().min(5).required('Product title required'),
  'pricing.basePrice': yup.number().positive().required('Price required'),
  'pricing.moq':       yup.number().integer().min(1).required('MOQ required'),
  hsCode:              yup.string().matches(/^\d{6}$/, 'HS Code must be 6 digits').required(),
});

export const forgotPasswordSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email required'),
});

export const resetPasswordSchema = yup.object({
  password:        yup.string().min(8).required('Password required'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match').required(),
});
