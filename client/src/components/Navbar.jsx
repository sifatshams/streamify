import { BellIcon, LogOutIcon, ShipWheelIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import useAuthUser from '../hooks/useAuthUser';
import useLogout from '../hooks/useLogout';
import ThemeSelector from './ThemeSelector';

const Navbar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const isChatPage = location.pathname?.startsWith('/chat');

  const { logoutMutation } = useLogout();

  return (
    <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
      <div className="container mx-auto px-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-end w-full">
          {/* logo only in the chat page */}
          {isChatPage && (
            <div className="pl-5">
              <Link to="/" className="flex items-center gap-2.5">
                <ShipWheelIcon className="size-9 text-primary" />
                <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
                  Streamify
                </span>
              </Link>
            </div>
          )}

          {/* notifications */}
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="/notifications"
              className="btn btn-ghost btn-circle hover:bg-base-content/15 transition-colors"
              aria-label="Notifications"
            >
              <BellIcon className="size-5 text-base-content opacity-70" />
            </Link>
          </div>

          {/* theme selector section */}
          <ThemeSelector />

          {/* avatar */}
          <div className="avatar">
            <div className="w-9 rounded-full">
              <img src={authUser?.profilePicture || ''} alt="User Avatar" />
            </div>
          </div>

          {/* logout btn */}
          <button
            type="button"
            onClick={logoutMutation}
            aria-label="Logout"
            className="btn btn-ghost btn-circle hover:bg-base-content/15 transition-colors ml-1"
          >
            <LogOutIcon className="size-5 text-base-content opacity-70" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
