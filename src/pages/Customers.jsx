import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { supabase } from '../utils/supabase'

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    filterCustomers()
  }, [customers, searchTerm, statusFilter])

  const fetchCustomers = async () => {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterCustomers = () => {
    let filtered = customers

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter) {
      filtered = filtered.filter(customer => customer.status === statusFilter)
    }

    setFilteredCustomers(filtered)
  }

  const deleteCustomer = async (id) => {
    if (!confirm('Are you sure you want to delete this customer?')) return

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id)

      if (error) throw error

      setMessage('Customer deleted successfully')
      fetchCustomers()
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error deleting customer:', error)
    }
  }

  const getStatusClass = (status) => {
    return `status status-${status.toLowerCase()}`
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="container">
          <div className="loading">Loading customers...</div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>Customers</h2>
          <Link to="/customers/new" className="btn btn-primary">
            Add Customer
          </Link>
        </div>

        {message && <div className="alert alert-success">{message}</div>}

        <div className="search-filter">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ flex: 1, maxWidth: '300px' }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Interested">Interested</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="card">
            <p>No customers found. <Link to="/customers/new">Add your first customer</Link></p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Status</th>
                <th>Follow-up</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.company}</td>
                  <td>
                    <span className={getStatusClass(customer.status)}>
                      {customer.status}
                    </span>
                  </td>
                  <td>
                    {customer.follow_up_date 
                      ? new Date(customer.follow_up_date).toLocaleDateString()
                      : '-'
                    }
                  </td>
                  <td>
                    <div className="actions">
                      <Link 
                        to={`/customers/edit/${customer.id}`} 
                        className="btn btn-primary"
                        style={{ fontSize: '12px', padding: '0.25rem 0.5rem' }}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => deleteCustomer(customer.id)}
                        className="btn btn-danger"
                        style={{ fontSize: '12px', padding: '0.25rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

export default Customers