import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { supabase } from '../utils/supabase'

const CustomerForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    notes: '',
    follow_up_date: ''
  })
  const [interactions, setInteractions] = useState([])
  const [newInteraction, setNewInteraction] = useState({
    type: 'Call',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEdit) {
      fetchCustomer()
      fetchInteractions()
    }
  }, [id])

  const fetchCustomer = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setCustomer(data)
    } catch (error) {
      console.error('Error fetching customer:', error)
      setError('Failed to load customer')
    }
  }

  const fetchInteractions = async () => {
    try {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('customer_id', id)
        .order('date', { ascending: false })

      if (error) throw error
      setInteractions(data || [])
    } catch (error) {
      console.error('Error fetching interactions:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (isEdit) {
        const { error } = await supabase
          .from('customers')
          .update(customer)
          .eq('id', id)

        if (error) throw error
        setMessage('Customer updated successfully')
      } else {
        const { error } = await supabase
          .from('customers')
          .insert([customer])

        if (error) throw error
        setMessage('Customer created successfully')
        setTimeout(() => navigate('/customers'), 1500)
      }
    } catch (error) {
      console.error('Error saving customer:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAddInteraction = async (e) => {
    e.preventDefault()
    if (!newInteraction.description.trim()) return

    try {
      const { error } = await supabase
        .from('interactions')
        .insert([{
          ...newInteraction,
          customer_id: id
        }])

      if (error) throw error

      setNewInteraction({
        type: 'Call',
        description: '',
        date: new Date().toISOString().split('T')[0]
      })
      fetchInteractions()
      setMessage('Interaction added successfully')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error adding interaction:', error)
      setError('Failed to add interaction')
    }
  }

  const deleteInteraction = async (interactionId) => {
    if (!confirm('Are you sure you want to delete this interaction?')) return

    try {
      const { error } = await supabase
        .from('interactions')
        .delete()
        .eq('id', interactionId)

      if (error) throw error
      fetchInteractions()
      setMessage('Interaction deleted successfully')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error deleting interaction:', error)
    }
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="grid grid-2">
          <div className="card">
            <h3>Customer Information</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  className="form-control"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  type="text"
                  className="form-control"
                  value={customer.company}
                  onChange={(e) => setCustomer({ ...customer, company: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  className="form-control"
                  value={customer.status}
                  onChange={(e) => setCustomer({ ...customer, status: e.target.value })}
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Interested">Interested</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="follow_up_date">Follow-up Date</label>
                <input
                  id="follow_up_date"
                  type="date"
                  className="form-control"
                  value={customer.follow_up_date}
                  onChange={(e) => setCustomer({ ...customer, follow_up_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="notes">Notes</label>
                <textarea
                  id="notes"
                  className="form-control"
                  rows="4"
                  value={customer.notes}
                  onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                />
              </div>

              <div className="actions">
                <button
                  type="button"
                  onClick={() => navigate('/customers')}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : (isEdit ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>

          {isEdit && (
            <div className="card">
              <h3>Interactions</h3>
              
              <form onSubmit={handleAddInteraction} style={{ marginBottom: '1.5rem' }}>
                <div className="form-group">
                  <label htmlFor="interaction-type">Type</label>
                  <select
                    id="interaction-type"
                    className="form-control"
                    value={newInteraction.type}
                    onChange={(e) => setNewInteraction({ ...newInteraction, type: e.target.value })}
                  >
                    <option value="Call">Call</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Note">Note</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="interaction-date">Date</label>
                  <input
                    id="interaction-date"
                    type="date"
                    className="form-control"
                    value={newInteraction.date}
                    onChange={(e) => setNewInteraction({ ...newInteraction, date: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="interaction-description">Description</label>
                  <textarea
                    id="interaction-description"
                    className="form-control"
                    rows="3"
                    value={newInteraction.description}
                    onChange={(e) => setNewInteraction({ ...newInteraction, description: e.target.value })}
                    placeholder="Enter interaction details..."
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  Add Interaction
                </button>
              </form>

              <div>
                <h4>History</h4>
                {interactions.length === 0 ? (
                  <p>No interactions recorded</p>
                ) : (
                  interactions.map(interaction => (
                    <div key={interaction.id} style={{ 
                      padding: '1rem', 
                      border: '1px solid #eee', 
                      borderRadius: '4px', 
                      marginBottom: '0.5rem' 
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <strong>{interaction.type}</strong>
                          <span style={{ marginLeft: '0.5rem', color: '#666', fontSize: '14px' }}>
                            {new Date(interaction.date).toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteInteraction(interaction.id)}
                          className="btn btn-danger"
                          style={{ fontSize: '12px', padding: '0.25rem 0.5rem' }}
                        >
                          Delete
                        </button>
                      </div>
                      <p style={{ margin: '0.5rem 0 0 0', fontSize: '14px' }}>
                        {interaction.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default CustomerForm