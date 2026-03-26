import { useState, useRef, useEffect } from 'react';
import { useSession } from '@/context/SessionContext';

export function UserMenu() {
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Get display name: username from metadata, or email prefix
  const displayName = user?.user_metadata?.username
    ?? user?.email?.split('@')[0]
    ?? 'Player';

  const avatarLetter = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
  };

  return (
    <div className="user-menu-wrap" ref={menuRef}>
      <button
        className="user-menu-trigger"
        onClick={() => setOpen(prev => !prev)}
        aria-label="User menu"
      >
        <div className="user-avatar">{avatarLetter}</div>
        <span className="user-name">{displayName}</span>
        <span className={`user-chevron ${open ? 'chevron-open' : ''}`}>▾</span>
      </button>

      {open && (
        <div className="user-dropdown">
          <div className="user-dropdown-header">
            <div className="user-avatar user-avatar-lg">{avatarLetter}</div>
            <div className="user-dropdown-info">
              <span className="user-dropdown-name">{displayName}</span>
              <span className="user-dropdown-email">{user?.email}</span>
            </div>
          </div>
          <div className="user-dropdown-divider" />
          <button className="user-dropdown-item user-dropdown-logout" onClick={handleSignOut}>
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
