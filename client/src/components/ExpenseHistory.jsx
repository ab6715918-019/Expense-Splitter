
import { useEffect, useState } from 'react'

function ExpenseHistory({ groupId, onExpenseChanged }) {
  const [expenses, setExpenses] = useState([])
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)

  const token = localStorage.getItem('token')

  const fetchExpenses = async () => {
    if (!groupId) return

    setError('')

    try {
      const response = await fetch(
        `http://localhost:5001/api/expenses?group_id=${groupId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not fetch expenses.')
      }

      setExpenses(data.expenses || [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchExpenses()
  }, [groupId])

  const handleDelete = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5001/api/expenses/${expenseId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete expense.')
      }

      await fetchExpenses()
      onExpenseChanged?.()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleUpdate = async (expense) => {
    const description = window.prompt(
      'Enter updated description:',
      expense.description
    )

    if (description === null) return

    const amount = window.prompt(
      'Enter updated amount in rupees:',
      (expense.amount_paise / 100).toFixed(2)
    )

    if (amount === null) return

    const parsedAmount = Number(amount)

    if (!description.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid description and amount.')
      return
    }

    const amountPaise = Math.round(parsedAmount * 100) 

    try {
      const response = await fetch(
        `http://localhost:5001/api/expenses/${expense.expense_id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            description: description.trim(),
            amount_paise: amountPaise,
            split_type: 'equal',
            splits: expense.splits.map(split => ({
              user_id: split.user_id
            }))
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update expense.')
      }

      setEditingId(null)
      await fetchExpenses()
      onExpenseChanged?.()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!groupId) {
    return <p>Select a group to view its expenses.</p>
  }

  return (
    <section className="expense-history">
      <h2>Expense History</h2>

      {error && <p className="error-message">{error}</p>}

      {expenses.length === 0 ? (
        <p>No expenses recorded in this group yet.</p>
      ) : (
        expenses.map(expense => (
          <div key={expense.expense_id} className="expense-card">
            <h3>{expense.description}</h3>

            <p>
              Amount: ₹{(expense.amount_paise / 100).toFixed(2)}
            </p>

            <p>Paid by: {expense.paid_by_name}</p>

            <p>
              Date: {new Date(expense.created_at).toLocaleDateString()}
            </p>

            <h4>Split Details</h4>

            {expense.splits.map(split => (
              <p key={split.user_id}>
                {split.user_name}: ₹
                {(split.amount_owed_paise / 100).toFixed(2)}
              </p>
            ))}

            <button
              onClick={() => {
                setEditingId(expense.expense_id)
                handleUpdate(expense)
              }}
            >
              Edit
            </button>

            <button
              onClick={() => handleDelete(expense.expense_id)}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </section>
  )
}

export default ExpenseHistory
