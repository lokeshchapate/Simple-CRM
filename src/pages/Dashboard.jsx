import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { supabase } from '../utils/supabase'

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    newCustomers: 0,
    interestedCustomers: 0,
    closedCustomers: 0
  })
  const [upcomingFollowUps, setUpcomingFollowUps] = useState([])
  const [recentInteractions, setRecentInteractions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch customer stats
      const { data: customers } = await supabase
        .from('customers')
        .select('status')

      const stats = {
        totalCustomers: customers?.length || 0,
        newCustomers: customers?.filter(c => c.status === 'New').length || 0,
        interestedCustomers: customers?.filter(c => c.status === 'Interested').length || 0,
        closedCustomers: customers?.filter(c => c.status === 'Closed').length || 0
      }
      setStats(stats)

      // Fetch upcoming follow-ups
      const today = new Date().toISOString().split('T')[0]
      const { data: followUps } = await supabase
        .from('customers')
        .select('id, name, company, follow_up_date')
        .gte('follow_up_date', today)
        .order('follow_up_date', { ascending: true })
        .limit(5)

      setUpcomingFollowUps(followUps || [])

      // Fetch recent interactions
      const { data: interactions } = await supabase
        .from('interactions')
        .select(`
          id,
          type,
          description,
          date,
          customers (name, company)
        `)
        .order('date', { ascending: false })
        .limit(5)

      setRecentInteractions(interactions || [])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="container">
          <div className="loading">Loading dashboard...</div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="container">
        <h2>Dashboard</h2>
        
        <div className="stats">
          <div className="stat-card">
            <div className="stat-number">{stats.totalCustomers}</div>
            <div className="stat-label">Total Customers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.newCustomers}</div>
            <div className="stat-label">New Customers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.interestedCustomers}</div>
            <div className="stat-label">Interested</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.closedCustomers}</div>
            <div className="stat-label">Closed</div>
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <h3>Upcoming Follow-ups</h3>
            {upcomingFollowUps.length === 0 ? (
              <p>No upcoming follow-ups</p>
            ) : (
              <div>
                {upcomingFollowUps.map(customer => (
                  <div key={customer.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
                    <div style={{ fontWeight: '500' }}>{customer.name}</div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                      {customer.company} • {new Date(customer.follow_up_date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
                <Link to="/customers" style={{ display: 'inline-block', marginTop: '1rem', color: '#007bff' }}>
                  View all customers →
                </Link>
              </div>
            )}
          </div>

          <div className="card">
            <h3>Recent Interactions</h3>
            {recentInteractions.length === 0 ? (
              <p>No recent interactions</p>
            ) : (
              <div>
                {recentInteractions.map(interaction => (
                  <div key={interaction.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
                    <div style={{ fontWeight: '500' }}>{interaction.type}</div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                      {interaction.customers?.name} • {new Date(interaction.date).toLocaleDateString()}
                    </div>
                    <div style={{ fontSize: '14px', marginTop: '0.25rem' }}>
                      {interaction.description}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Dashboard