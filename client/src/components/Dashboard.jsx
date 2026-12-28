
import { useEffect, useState } from 'react'
import AddExpense from './addExpense'
import ExpenseHistory from './ExpenseHistory'

function Dashboard({ user, onLogout }) {
  const [groupName, setGroupName] = useState('')
  const [groups, setGroups] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyGroupId, setHistoryGroupId] = useState('') 

  const token = localStorage.getItem('token')

  const fetchGroups = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/groups', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not fetch groups.')
      }

      setGroups(data.groups || [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [])

  const handleCreateGroup = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:5001/api/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ group_name: groupName })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not create group.')
      }

      setMessage('Group created successfully!')
      setGroupName('')
      await fetchGroups()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-container">
      <h2>Welcome, {user?.name}!</h2>
      <p>Manage your groups and shared expenses.</p>

      <button onClick={onLogout}>Logout</button>

      <section className="create-group-section">
        <h3>Create a New Group</h3>

        <form onSubmit={handleCreateGroup}>
          <input
            type="text"
            placeholder="Enter group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Group'}
          </button>
        </form>
      </section>

      {message && <p>{message}</p>}
      {error && <p className="error-message">{error}</p>}
      {groups.length > 0 && (
  <AddExpense
    groups={groups}
    onExpenseAdded={fetchGroups}
  />
)}
      <section className="groups-section">
        <h3>Your Groups</h3>

        {groups.length === 0 ? (
          <p>You haven't created any groups yet.</p>
        ) : (
          groups.map((group) => (
            <div key={group.group_id} className="group-card">
              <h4>{group.group_name}</h4>
            </div>
          ))
        )}
      </section>
            <section>
        <h3>View Group Expenses</h3>

        <select
          value={historyGroupId}
          onChange={(e) => setHistoryGroupId(e.target.value)}
        >
          <option value="">Select a group</option>

          {groups.map((group) => (
            <option key={group.group_id} value={group.group_id}>
              {group.group_name}
            </option>
          ))}
        </select>

        {historyGroupId && (
          <ExpenseHistory
            groupId={Number(historyGroupId)}
            onExpenseChanged={fetchGroups}
          />
        )}
      </section>
    </div>
  )
}

export default Dashboard
