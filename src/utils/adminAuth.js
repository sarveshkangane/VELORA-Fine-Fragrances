import { useUser } from '@clerk/react'

const parseAllowedEmails = () => {
  const raw = import.meta.env.VITE_ADMIN_EMAILS
  if (!raw || typeof raw !== 'string') return []
  return raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export const useIsAdmin = () => {
  const { isLoaded, isSignedIn, user } = useUser()
  const primaryEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase() || ''
  const allowedEmails = parseAllowedEmails()

  const verifiedEmails = (user?.emailAddresses || [])
    .filter((entry) => entry.verification?.status === 'verified' || entry.id === user?.primaryEmailAddressId)
    .map((entry) => entry.emailAddress?.toLowerCase())
    .filter(Boolean)

  const hasRoleMetadata = user?.publicMetadata?.role === 'admin'
  const hasEmailAccess =
    Boolean(primaryEmail && allowedEmails.includes(primaryEmail)) ||
    verifiedEmails.some((email) => allowedEmails.includes(email))

  const isAdmin = Boolean(isSignedIn && (hasRoleMetadata || hasEmailAccess))

  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    isAdmin,
    hasConfiguredAdminEmails: allowedEmails.length > 0,
    user,
    primaryEmail
  }
}
