import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, ArrowLeft, AlertTriangle } from 'lucide-react'
import { ClerkFailed, SignInButton } from '@clerk/react'
import { useIsAdmin } from '../utils/adminAuth'

const AdminRoute = ({ children }) => {
  const { isLoaded, isSignedIn, isAdmin, hasConfiguredAdminEmails, primaryEmail } = useIsAdmin()
  const [loadTimedOut, setLoadTimedOut] = useState(false)

  useEffect(() => {
    if (isLoaded) {
      setLoadTimedOut(false)
      return undefined
    }
    const timer = setTimeout(() => setLoadTimedOut(true), 5000)
    return () => clearTimeout(timer)
  }, [isLoaded])

  if (!isLoaded) {
    return (
      <main className="page-section">
        <div className="container py-4 text-center">
          <ClerkFailed>
            <div className="card p-4 mx-auto" style={{ maxWidth: 540 }}>
              <div className="empty-state-icon mx-auto mb-3">
                <AlertTriangle size={24} />
              </div>
              <h1 className="editorial-heading h4 fw-bold mb-2">Authentication Service Unavailable</h1>
              <p className="text-secondary small mb-3">
                Clerk failed to initialize. Check your internet connection, disable ad-blockers for localhost, or verify <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>.env</code>.
              </p>
              <Link to="/" className="btn btn-outline-secondary btn-sm mx-auto">
                Return to Storefront
              </Link>
            </div>
          </ClerkFailed>

          <div className="spinner-border text-dark my-3" role="status" aria-label="Checking admin access" />
          <p className="text-secondary small mb-0">Verifying admin session…</p>

          {loadTimedOut && (
            <div className="alert alert-warning small mx-auto mt-3 text-start" style={{ maxWidth: 520 }}>
              <strong>Taking longer than expected:</strong> Clerk has not finished loading yet. Check your browser console (`F12`) for network or key errors, or ensure cookies/scripts from Clerk are not blocked.
            </div>
          )}
        </div>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="page-section">
        <div className="container">
          <div className="card p-4 p-md-5 mx-auto text-center" style={{ maxWidth: 560 }}>
            <div className="empty-state-icon mx-auto mb-3">
              <ShieldAlert size={24} />
            </div>
            <span className="eyebrow-label mb-1">Protected Area</span>
            <h1 className="editorial-heading h3 fw-bold mb-2">Admin Access Required</h1>

            {!isSignedIn ? (
              <>
                <p className="text-secondary small mb-4">
                  Sign in with your authorized Velora administrator account to manage fragrances, orders, and promo codes.
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2">
                  <SignInButton mode="modal">
                    <button type="button" className="btn btn-primary">
                      Sign In
                    </button>
                  </SignInButton>
                  <Link to="/" className="btn btn-outline-secondary d-inline-flex align-items-center gap-1">
                    <ArrowLeft size={14} /> Back to Storefront
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-secondary small mb-3">
                  You are signed in as <strong className="text-dark">{primaryEmail || 'a Clerk user'}</strong>, which does not currently have admin permissions.
                </p>

                {!hasConfiguredAdminEmails && (
                  <div className="alert alert-warning text-start small mb-3">
                    <strong>Note:</strong> <code>VITE_ADMIN_EMAILS</code> is not loaded in this server session. If you recently edited <code>.env</code>, restart <code>npm run dev</code> and refresh the page.
                  </div>
                )}

                <div className="p-3 bg-light border text-start small mb-4">
                  <strong className="d-block mb-1">How to grant admin access:</strong>
                  <ol className="mb-2 ps-3 text-secondary">
                    <li>Open Clerk Dashboard → <strong>Users</strong> → select your account.</li>
                    <li>Under <strong>Public metadata</strong>, add:</li>
                  </ol>
                  <pre className="bg-white border p-2 mb-0 mono" style={{ fontSize: 12 }}>
                    {`{ "role": "admin" }`}
                  </pre>
                </div>
                <Link to="/" className="btn btn-primary d-inline-flex align-items-center gap-1 mx-auto">
                  <ArrowLeft size={14} /> Return to Storefront
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    )
  }

  return children
}

export default AdminRoute
