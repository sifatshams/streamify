import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ShipWheelIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { login } from '../lib/api';

const LoginPage = () => {
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const queryClient = useQueryClient();

  const {
    mutate: loginMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: login,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['authUser'],
        exact: true,
      });
    },
  });

  // handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle login submission
  const handleLogin = (e) => {
    e.preventDefault();

    if (isPending) return;

    loginMutation({
      email: loginData.email.trim(),
      password: loginData.password,
    });
  };

  const errorMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Unable to sign in. Please try again.';

  return (
    <div
      className="h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
      data-theme="forest"
    >
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">
        {/* login form section */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">
          {/* logo */}
          <div className="mb-4 flex items-center justify-start gap-2">
            <ShipWheelIcon className="text-primary size-9" />

            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Streamify
            </span>
          </div>

          {/* error message */}
          {error && (
            <div role="alert" className="alert alert-error mb-4">
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="w-full">
            <form onSubmit={handleLogin}>
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold">Welcome Back</h2>

                  <p className="text-sm opacity-70">
                    Sign in to your account to continue your language journey
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {/* email */}
                  <div className="form-control w-full space-y-2">
                    <label htmlFor="email" className="label">
                      <span className="label-text">Email</span>
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="example@gmail.com"
                      className="input input-bordered w-full"
                      value={loginData.email}
                      onChange={handleInputChange}
                      autoComplete="email"
                      inputMode="email"
                      maxLength={254}
                      required
                    />
                  </div>

                  {/* password */}
                  <div className="form-control w-full space-y-2">
                    <label htmlFor="password" className="label">
                      <span className="label-text">Password</span>
                    </label>

                    <input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="********"
                      className="input input-bordered w-full"
                      value={loginData.password}
                      onChange={handleInputChange}
                      autoComplete="current-password"
                      maxLength={128}
                      required
                    />

                    <p className="text-xs opacity-60 mt-1">
                      Enter your account password
                    </p>
                  </div>

                  {/* submit button */}
                  <button
                    className="btn btn-primary w-full"
                    type="submit"
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <span className="loading loading-spinner loading-sm" />
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </button>

                  <div className="text-center mt-4">
                    <p className="text-sm">
                      Don't have an account?{' '}
                      <Link
                        to="/signup"
                        className="text-primary hover:underline"
                      >
                        Create one
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* login form right side */}
        <div className="w-full lg:w-1/2 hidden lg:flex bg-primary/10 items-center justify-center">
          <div className="max-w-md p-8">
            {/* illustration */}
            <div className="relative aspect-square max-w-sm mx-auto">
              <img
                src="/i.png"
                alt="Language connection illustration"
                className="w-full h-full"
              />
            </div>

            <div className="text-center space-y-3 mt-6">
              <h2 className="text-xl font-semibold">
                Connect with language partners worldwide
              </h2>

              <p className="opacity-70">
                Practice conversations, make friends, and improve your language
                skills together
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
