import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ShipWheelIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { axiosInstance } from '../lib/axios';

const SignupPage = () => {
  const [signupData, setSignupData] = useState({
    fullName: '',
    email: '',
    password: '',
  });

  const queryClient = useQueryClient();

  const { isPending, error, mutate } = useMutation({
    mutationFn: async (userData) => {
      const res = await axiosInstance.post('/auth/signup', userData);
      return res.data;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['authUser'],
      });
    },
  });

  const handleSignup = (e) => {
    e.preventDefault();

    if (isPending) return;

    mutate({
      fullName: signupData.fullName.trim(),
      email: signupData.email.trim(),
      password: signupData.password,
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setSignupData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const errorMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    'Something went wrong. Please try again.';

  return (
    <div
      className="h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
      data-theme="forest"
    >
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">
        {/* signup form left side */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">
          {/* logo */}
          <div className="mb-4 flex items-center justify-start gap-2">
            <ShipWheelIcon className="size-9 text-primary" />

            <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Streamify
            </span>
          </div>

          <div className="w-full">
            <form onSubmit={handleSignup}>
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold">Create an account</h2>

                  <p className="text-sm opacity-70">
                    Join Streamify to start your language learning adventure!
                  </p>
                </div>

                <div className="space-y-3">
                  {/* full name */}
                  <div className="form-control w-full">
                    <label htmlFor="fullName" className="label">
                      <span className="label-text">Full Name</span>
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="John Doe"
                      className="input input-bordered w-full"
                      value={signupData.fullName}
                      onChange={handleInputChange}
                      autoComplete="name"
                      maxLength={100}
                      required
                    />
                  </div>

                  {/* email */}
                  <div className="form-control w-full">
                    <label htmlFor="email" className="label">
                      <span className="label-text">Email</span>
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="example@gmail.com"
                      className="input input-bordered w-full"
                      value={signupData.email}
                      onChange={handleInputChange}
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </div>

                  {/* password */}
                  <div className="form-control w-full">
                    <label htmlFor="password" className="label">
                      <span className="label-text">Password</span>
                    </label>

                    <input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="********"
                      className="input input-bordered w-full"
                      value={signupData.password}
                      onChange={handleInputChange}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                    />

                    <p className="text-xs opacity-60 mt-1">
                      Password must be at least 8 characters long
                    </p>
                  </div>

                  {/* privacy policy */}
                  <div className="form-control">
                    <label className="label cursor-pointer justify-start gap-2">
                      <input
                        type="checkbox"
                        className="checkbox checkbox-sm"
                        required
                      />

                      <span className="text-xs leading-tight">
                        I agree to the{' '}
                        <span className="text-primary hover:underline">
                          terms and conditions
                        </span>{' '}
                        and{' '}
                        <span className="text-primary hover:underline">
                          privacy policy
                        </span>
                      </span>
                    </label>
                  </div>
                </div>

                {/* error message */}
                {error && (
                  <div role="alert" className="alert alert-error text-sm py-2">
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  className="btn btn-primary w-full"
                  type="submit"
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <span className="loading loading-spinner loading-sm" />
                      Signing up...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary hover:underline">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* signup form right side */}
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

export default SignupPage;
