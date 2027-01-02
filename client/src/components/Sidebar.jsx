import { BellIcon, HomeIcon, ShipWheelIcon, UsersIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import useAuthUser from '../hooks/useAuthUser';

const Sidebar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside className="w-64 bg-base-200 border-r border-base-300/20 hidden lg:flex flex-col h-screen sticky top-0">
      {/* logo */}
      <div className="p-5 border-b border-base-300">
        <Link to="/" className="flex items-center gap-2.5">
          <ShipWheelIcon className="size-9 text-primary" />

          <span className="text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
            Streamify
          </span>
        </Link>
      </div>

      {/* nav */}
      <nav className="flex-1 p-4 space-y-1">
        <Link
          to="/"
          className={`btn btn-ghost rounded-full justify-start w-full gap-3 px-3 normal-case transition-colors ${
            currentPath === '/'
              ? 'bg-base-content/15 text-base-content hover:bg-base-content/20'
              : 'text-base-content/70 hover:bg-base-content/15 hover:text-base-content'
          }`}
        >
          <HomeIcon className="size-5 text-base-content opacity-70" />
          <span>Home</span>
        </Link>

        <Link
          to="/friends"
          className={`btn btn-ghost rounded-full justify-start w-full gap-3 px-3 normal-case transition-colors ${
            currentPath === '/friends'
              ? 'bg-base-content/15 text-base-content hover:bg-base-content/20'
              : 'text-base-content/70 hover:bg-base-content/15 hover:text-base-content'
          }`}
        >
          <UsersIcon className="size-5 text-current opacity-70" />
          <span>Friends</span>
        </Link>

        <Link
          to="/notifications"
          className={`btn btn-ghost rounded-full justify-start w-full gap-3 px-3 normal-case transition-colors ${
            currentPath === '/notifications'
              ? 'bg-base-content/15 text-base-content hover:bg-base-content/20'
              : 'text-base-content/70 hover:bg-base-content/15 hover:text-base-content'
          }`}
        >
          <BellIcon className="size-5 text-current opacity-70" />
          <span>Notifications</span>
        </Link>
      </nav>

      {/* user profile section */}
      <div className="p-4 border-t border-base-300/50 mt-auto">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-base-content/5 transition-colors">
          {/* avatar */}
          <div className="avatar shrink-0">
            <div className="w-11 rounded-full ring-2 ring-base-300">
              <img
                src={authUser?.profilePicture || '/default-avatar.png'}
                alt={authUser?.fullName || 'User Avatar'}
              />
            </div>
          </div>

          {/* user info */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">
              {authUser?.fullName || 'User'}
            </p>

            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-2 rounded-full bg-success shrink-0" />
              <span className="text-xs text-base-content/60">Online</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
