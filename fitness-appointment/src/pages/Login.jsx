import { useNavigate } from 'react-router-dom';
import { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import PasswordInput from '../components/PasswordInput';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const [state, setState] = useState('Sign Up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { backendUrl, token, setToken, userData } = useContext(AppContext);

  const validate = () => {
    const newErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (state === 'Sign Up') {
      if (!trimmedName) newErrors.name = 'Full name is required.';
      else if (trimmedName.length < 2) newErrors.name = 'Name must be at least 2 characters.';
    }

    if (!trimmedEmail) newErrors.email = 'Email is required.';
    else if (!EMAIL_REGEX.test(trimmedEmail)) newErrors.email = 'Enter a valid email address.';

    if (!password) newErrors.password = 'Password is required.';
    else if (state === 'Sign Up' && password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (state === 'Sign Up') {
        const { data } = await axios.post(backendUrl + '/api/user/register', {
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (data.success) {
          localStorage.setItem('token', data.token);
          setToken(data.token);
          toast.success(data.message || 'Account created successfully');
          navigate('/');
        } else {
          toast.error(data.message || 'Registration failed');
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/user/login', {
          email: email.trim(),
          password,
        });
        if (data.success) {
          localStorage.setItem('token', data.token);
          setToken(data.token);
          toast.success(data.message || 'Logged in successfully');
          navigate('/');
        } else {
          toast.error(data.message || 'Login failed');
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (token && userData) {
      navigate('/');
    }
  }, [token, userData, navigate]);

  const switchMode = (nextState) => {
    setState(nextState);
    setErrors({});
  };

  return (
    <form onSubmit={onSubmitHandler} noValidate className='min-h-[80vh] flex items-center'>
      <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
        <p className='text-2xl font-semibold'>
          {state === 'Sign Up' ? 'Create Account' : 'Login'}
        </p>
        <p>Please {state === 'Sign Up' ? 'sign up' : 'log in'} to book appointment</p>

        {state === 'Sign Up' && (
          <div className='w-full'>
            <label className='block'>
              Full Name <span className='text-red-500 text-xs'>*</span>
            </label>
            <input
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              value={name}
              className={`border rounded w-full p-2 mt-1 focus:outline-primary ${
                errors.name ? 'border-red-400' : 'border-[#DADADA]'
              }`}
              type='text'
              placeholder='Enter your full name'
            />
            {errors.name && <p className='text-xs text-red-500 mt-1'>{errors.name}</p>}
          </div>
        )}

        <div className='w-full'>
          <label className='block'>
            Email <span className='text-red-500 text-xs'>*</span>
          </label>
          <input
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            value={email}
            className={`border rounded w-full p-2 mt-1 focus:outline-primary ${
              errors.email ? 'border-red-400' : 'border-[#DADADA]'
            }`}
            type='email'
            placeholder='you@example.com'
          />
          {errors.email && <p className='text-xs text-red-500 mt-1'>{errors.email}</p>}
        </div>

        <div className='w-full'>
          <label className='block'>
            Password <span className='text-red-500 text-xs'>*</span>
          </label>
          <PasswordInput
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            value={password}
            placeholder={state === 'Sign Up' ? 'Minimum 8 characters' : 'Enter your password'}
            className={`border rounded w-full p-2 mt-1 focus:outline-primary ${
              errors.password ? 'border-red-400' : 'border-[#DADADA]'
            }`}
          />
          {errors.password && <p className='text-xs text-red-500 mt-1'>{errors.password}</p>}
        </div>

        <button
          type='submit'
          disabled={isSubmitting}
          className='bg-primary text-white w-full py-2 my-2 rounded-md text-base disabled:opacity-60'
        >
          {isSubmitting ? 'Please wait...' : state === 'Sign Up' ? 'Create account' : 'Login'}
        </button>

        {state === 'Sign Up' ? (
          <p>
            Already have an account?{' '}
            <span onClick={() => switchMode('Login')} className='text-primary underline cursor-pointer'>
              Login here
            </span>
          </p>
        ) : (
          <p>
            Create a new account?{' '}
            <span onClick={() => switchMode('Sign Up')} className='text-primary underline cursor-pointer'>
              Click here
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
