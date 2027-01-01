import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CameraIcon,
  LoaderIcon,
  MapPinIcon,
  ShipWheelIcon,
  ShuffleIcon,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { LANGUAGES } from '../constants';
import useAuthUser from '../hooks/useAuthUser';
import { completeOnboarding } from '../lib/api';

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();

  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || '',
    bio: authUser?.bio || '',
    nativeLanguage: authUser?.nativeLanguage || '',
    learningLanguage: authUser?.learningLanguage || '',
    location: authUser?.location || '',
    profilePicture: authUser?.profilePicture || '',
  });

  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);

  // onboarding mutation
  const {
    mutate: onboardingMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: completeOnboarding,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['authUser'],
      });

      toast.success('Profile onboarded successfully!');
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        'Failed to complete onboarding. Please try again.';

      toast.error(message);
    },
  });

  // handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // generate random avatar
  const handleRandomAvatar = () => {
    if (isGeneratingAvatar) return;

    try {
      setIsGeneratingAvatar(true);

      const avatarSeed = crypto.randomUUID();

      const profilePicture = `https://api.dicebear.com/10.x/adventurer/svg?seed=${encodeURIComponent(avatarSeed)}&backgroundColor=ffffff`;

      setFormState((prev) => ({
        ...prev,
        profilePicture,
      }));
    } catch {
      toast.error('Failed to generate avatar. Please try again.');
    } finally {
      setIsGeneratingAvatar(false);
    }
  };

  // handle onboarding submission
  const handleSubmit = (e) => {
    e.preventDefault();

    if (isPending) return;

    onboardingMutation({
      ...formState,
      fullName: formState.fullName.trim(),
      bio: formState.bio.trim(),
      location: formState.location.trim(),
    });
  };

  const errorMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    'Something went wrong. Please try again.';

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4">
      <div className="card bg-base-200 w-full max-w-3xl shadow-xl">
        <div className="card-body p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">
            Complete Your Profile
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* profile picture */}
            <div className="flex flex-col items-center justify-center space-y-4">
              {/* image preview */}
              <div className="size-32 rounded-full bg-base-300 overflow-hidden border border-base-content/10">
                {formState.profilePicture ? (
                  <img
                    src={formState.profilePicture}
                    alt="Profile Picture"
                    className="w-full h-full object-cover"
                    onError={() => {
                      setFormState((prev) => ({
                        ...prev,
                        profilePicture: '',
                      }));
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <CameraIcon className="size-12 text-base-content opacity-40" />
                  </div>
                )}
              </div>

              {/* generate random avatar */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomAvatar}
                  disabled={isGeneratingAvatar}
                  className="btn btn-accent"
                >
                  {isGeneratingAvatar ? (
                    <LoaderIcon className="size-4 animate-spin" />
                  ) : (
                    <ShuffleIcon className="size-4" />
                  )}
                  Generate Random Avatar
                </button>
              </div>

              <p className="text-xs text-base-content/60">
                Choose a random avatar for your profile
              </p>
            </div>

            {/* full name */}
            <div className="form-control">
              <label htmlFor="fullName" className="label">
                <span className="label-text">Full Name</span>
              </label>

              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formState.fullName}
                onChange={handleInputChange}
                className="input input-bordered w-full"
                placeholder="Your Full Name"
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

            {/* bio */}
            <div className="form-control">
              <label htmlFor="bio" className="label">
                <span className="label-text">Bio</span>
              </label>

              <input
                id="bio"
                type="text"
                name="bio"
                value={formState.bio}
                onChange={handleInputChange}
                className="input input-bordered w-full"
                placeholder="Tell others about yourself and your language learning goals"
                required
              />
            </div>

            {/* languages and location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* native language */}
              <div className="form-control">
                <label htmlFor="nativeLanguage" className="label">
                  <span className="label-text">Native Language</span>
                </label>

                <select
                  id="nativeLanguage"
                  name="nativeLanguage"
                  value={formState.nativeLanguage}
                  onChange={handleInputChange}
                  className="select select-bordered w-full"
                  required
                >
                  <option value="" disabled>
                    Select your native language
                  </option>

                  {LANGUAGES.map((lang) => (
                    <option key={`native-${lang}`} value={lang.toLowerCase()}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* learning language */}
              <div className="form-control">
                <label htmlFor="learningLanguage" className="label">
                  <span className="label-text">Learning Language</span>
                </label>

                <select
                  id="learningLanguage"
                  name="learningLanguage"
                  value={formState.learningLanguage}
                  onChange={handleInputChange}
                  className="select select-bordered w-full"
                  required
                >
                  <option value="" disabled>
                    Select language you're learning
                  </option>

                  {LANGUAGES.map((lang) => (
                    <option key={`learning-${lang}`} value={lang.toLowerCase()}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {/* location */}
              <div className="form-control md:col-span-2">
                <label htmlFor="location" className="label">
                  <span className="label-text">Location</span>
                </label>

                <div className="relative w-full">
                  <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-base-content/60 pointer-events-none z-10" />

                  <input
                    id="location"
                    type="text"
                    name="location"
                    value={formState.location}
                    onChange={handleInputChange}
                    className="input input-bordered w-full pl-10"
                    placeholder="City, Country"
                    autoComplete="address-level2"
                    maxLength={100}
                    required
                  />
                </div>
              </div>
            </div>

            {/* error message */}
            {error && (
              <div role="alert" className="alert alert-error text-sm">
                <span>{errorMessage}</span>
              </div>
            )}

            {/* submit button */}
            <button
              className="btn btn-primary w-full"
              disabled={isPending}
              type="submit"
            >
              {isPending ? (
                <>
                  <LoaderIcon className="animate-spin size-5 mr-2" />
                  Onboarding...
                </>
              ) : (
                <>
                  <ShipWheelIcon className="size-5 mr-2" />
                  Complete Onboarding
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
