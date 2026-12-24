import axios from 'axios';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrainerContext } from '../context/TrainerContext';
import { AdminContext } from '../context/AdminContext';
import { toast } from 'react-toastify';
import PasswordInput from '../components/PasswordInput';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const [state, setState] = useState('Admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const { setDToken } = useContext(TrainerContext);
  const { setAToken } = useContext(AdminContext);

  const validate = () => {
    const newErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) newErrors.email = 'Email is required.';
    else if (!EMAIL_REGEX.test(trimmedEmail)) newErrors.email = 'Enter a valid email address.';

    if (!password) newErrors.password = 'Password is required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (state === 'Admin') {
        const { data } = await axios.post(backendUrl + '/api/admin/login', {
          email: email.trim(),
          password,
        });
        if (data.success) {
          localStorage.removeItem('dToken');
          setDToken('');
          setAToken(data.token);
          localStorage.setItem('aToken', data.token);
          navigate('/admin-dashboard');
        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/trainer/login', {
          email: email.trim(),
          password,
        });
        if (data.success) {
          localStorage.removeItem('aToken');
          setAToken('');
          setDToken(data.token);
          localStorage.setItem('dToken', data.token);
          navigate('/trainer-dashboard');
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchRole = (nextRole) => {
    setState(nextRole);
    setErrors({});
  };

  return (
    <form onSubmit={onSubmitHandler} noValidate className='min-h-screen flex items-center'>
      <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border bg-white rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
        <p className='text-2xl font-semibold m-auto'>
          <span className='text-primary'>{state}</span> Login
        </p>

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
            placeholder='Enter your email'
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
            placeholder='Enter your password'
            className={`border rounded w-full p-2 mt-1 focus:outline-primary ${
              errors.password ? 'border-red-400' : 'border-[#DADADA]'
            }`}
          />
          {errors.password && <p className='text-xs text-red-500 mt-1'>{errors.password}</p>}
        </div>

        <button
          disabled={isSubmitting}
          className='bg-primary text-white w-full py-2 rounded-md text-base disabled:opacity-60'
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>

        {state === 'Admin' ? (
          <p>
            Trainer Login?{' '}
            <span onClick={() => switchRole('Trainer')} className='text-primary underline cursor-pointer'>
              Click here
            </span>
          </p>
        ) : (
          <p>
            Admin Login?{' '}
            <span onClick={() => switchRole('Admin')} className='text-primary underline cursor-pointer'>
              Click here
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
