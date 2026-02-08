import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { fetchUserInfo, updateUserProfile } from '../lib/eventService'
import type { UserInfo } from '../lib/eventService'

interface ProfileProps {
  onBack: () => void
}

export function Profile({ onBack }: ProfileProps) {
  const navigate = useNavigate()
  const { session } = useAuth()

  const handleBack = () => {
    navigate('/events')
  }
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Form state
  const [firstName, setFirstName] = useState('')
  const [middleName, setMiddleName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')

  useEffect(() => {
    const loadUserInfo = async () => {
      if (!session?.user.id) return

      try {
        setLoading(true)
        const info = await fetchUserInfo(session.user.id)
        if (info) {
          setUserInfo(info)
          setFirstName(info.first_nm)
          setMiddleName(info.middle_nm || '')
          setLastName(info.last_nm)
          setPhoneNumber(info.phone_nbr || '')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    loadUserInfo()
  }, [session?.user.id])

  const handleSave = async () => {
    if (!session?.user.id) return

    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name are required')
      return
    }

    try {
      setIsSaving(true)
      setError('')
      await updateUserProfile(session.user.id, {
        first_nm: firstName.trim(),
        middle_nm: middleName?.trim() || '',
        last_nm: lastName.trim(),
        phone_nbr: phoneNumber?.trim() || '',
      })
      setIsEditing(false)
      // Reload user info
      const info = await fetchUserInfo(session.user.id)
      if (info) setUserInfo(info)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (userInfo) {
      setFirstName(userInfo.first_nm)
      setMiddleName(userInfo.middle_nm || '')
      setLastName(userInfo.last_nm)
      setPhoneNumber(userInfo.phone_nbr || '')
    }
    setIsEditing(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-800 flex items-center justify-center">
        <div className="text-white text-3xl font-bold">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-800 relative overflow-hidden p-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={handleBack}
          className="mb-6 text-white hover:text-cyan-300 transition flex items-center gap-2"
        >
          <span>←</span>
          <span>Back to Events</span>
        </button>

        <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl shadow-2xl p-8 border border-blue-100">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-8">
            👤 My Profile
          </h1>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {userInfo && (
            <div className="space-y-6">
              {!isEditing ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-2 text-sm">First Name</label>
                      <p className="text-gray-700">{userInfo.first_nm}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-2 text-sm">Last Name</label>
                      <p className="text-gray-700">{userInfo.last_nm}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-2 text-sm">Middle Name</label>
                      <p className="text-gray-700">{userInfo.middle_nm || 'N/A'}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-2 text-sm">Phone Number</label>
                      <p className="text-gray-700">{userInfo.phone_nbr || 'N/A'}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsEditing(true)}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition shadow-lg hover:shadow-xl"
                  >
                    ✏️ Edit Profile
                  </button>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-3 text-sm">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-3 text-sm">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-3 text-sm">Middle Name</label>
                      <input
                        type="text"
                        value={middleName}
                        onChange={(e) => setMiddleName(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-100">
                      <label className="block text-blue-900 font-semibold mb-3 text-sm">Phone Number</label>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full px-4 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-6 rounded-lg transition shadow-lg hover:shadow-xl"
                    >
                      {isSaving ? '💾 Saving...' : '💾 Save Changes'}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isSaving}
                      className="flex-1 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 disabled:from-gray-300 disabled:to-gray-400 text-white font-bold py-3 px-6 rounded-lg transition shadow-lg hover:shadow-xl"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

