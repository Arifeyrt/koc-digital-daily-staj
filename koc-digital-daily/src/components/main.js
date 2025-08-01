import React, { useState, useEffect } from 'react';

function ManagerDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [expandedMember, setExpandedMember] = useState(null);
  
  // Sample team data
  const [teamStats, setTeamStats] = useState({
    totalHours: 0,
    activeMembers: 0,
    totalTasks: 0,
    avgDaily: 0,
    completionRate: 0
  });

  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTeamData = async () => {
  try {
    setLoading(true);
    setError(null);
    
    // sessionStorage'dan team leader ID'sini al
    const userData = JSON.parse(sessionStorage.getItem('userData') || '{}');
    const teamLeaderId = userData.userId; // veya userData.teamLeaderId
    
    console.log('UserData:', userData);
    console.log('Team Leader ID:', teamLeaderId);
    
    if (!teamLeaderId) {
      throw new Error('Team leader ID bulunamadı');
    }
    
    const authToken = sessionStorage.getItem('authToken');
    const tokenType = sessionStorage.getItem('tokenType') || 'Bearer';
    
    console.log('Auth Token:', authToken);
    console.log('Token Type:', tokenType);
    
    const apiUrl = `http://localhost:8080/api/tasks/team/weekly-summary/${teamLeaderId}`;
    console.log('API URL:', apiUrl);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `${tokenType} ${authToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    console.log('Response Status:', response.status);
    console.log('Response Headers:', response.headers);
    
    // Response'u text olarak al ve kontrol et
    const responseText = await response.text();
    console.log('Response Text:', responseText);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}, response: ${responseText}`);
    }
    
    // Response text'i JSON olarak parse etmeye çalış
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      throw new Error(`Invalid JSON response: ${responseText.substring(0, 200)}...`);
    }
    
    console.log('Parsed Data:', data);
    
    // API response'ını kontrol et
    if (!data.success) {
      throw new Error(data.message || 'API call failed');
    }
    
    const teamMembers = data.data || [];
    
    // Team istatistiklerini hesapla
    const totalHours = teamMembers.reduce((sum, member) => sum + (member.weeklyHours || 0), 0);
    const activeMembers = teamMembers.filter(member => member.status === 'active').length;
    const totalTasks = teamMembers.reduce((sum, member) => sum + (member.todayTasks || 0), 0);
    const avgDaily = totalHours > 0 ? (totalHours / 7).toFixed(1) : 0; // Haftalık ortalamayı günlüğe çevir
    const completionRate = 89; // Bu değer API'den gelmiyorsa sabit değer
    
    // Team stats'ı güncelle
    setTeamStats({
      totalHours: totalHours,
      activeMembers: activeMembers,
      totalTasks: totalTasks,
      avgDaily: Number(avgDaily),
      completionRate: completionRate
    });
    
    // Team members verisini dönüştür
    const formattedMembers = teamMembers.map(member => ({
      id: member.id,
      name: member.name,
      avatar: member.avatar || member.name?.split(' ').map(n => n[0]).join('').toUpperCase(),
      weeklyHours: member.weeklyHours || 0,
      todayHours: member.todayHours || 0,
      todayTasks: member.todayTasks || 0,
      lastActive: member.lastActive || 'Unknown',
      status: member.status || 'inactive',
      color: member.color || '#6b7280',
      tasks: member.tasks || []
    }));
    
    setTeamMembers(formattedMembers);
    
  } catch (error) {
    console.error('Team verisi çekilirken hata:', error);
    setError(error.message);
    
    // Hata durumunda boş veri göster
    setTeamStats({
      totalHours: 0,
      activeMembers: 0,
      totalTasks: 0,
      avgDaily: 0,
      completionRate: 0
    });
    setTeamMembers([]);
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    fetchTeamData();
  }, []);
  
  // Period değiştiğinde yeniden çağır (opsiyonel)
  useEffect(() => {
    fetchTeamData();
  }, [selectedPeriod]);

  const handleMemberDetail = (member) => {
    if (expandedMember && expandedMember.id === member.id) {
      setExpandedMember(null); // Collapse if already expanded
    } else {
      setExpandedMember(member); // Expand selected member
    }
  };

  const handleLogout = () => {
    try {
      // Session storage'ı temizle
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('tokenType');
      sessionStorage.removeItem('userData');
      
      console.log('User logged out, session cleared');
      
      // Login sayfasına yönlendir
      window.location.replace('/');
    } catch (error) {
      console.error('Error during logout:', error);
      window.location.replace('/');
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.logoSection}>
            <img 
              src="/koclogo.jpg" 
              alt="KoçDigital" 
              style={styles.logo}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'inline-block';
              }}
            />
            <span style={styles.logoFallback}>KoçDigital</span>
            <span style={styles.dailyText}>Daily</span>
            <span style={styles.managerBadge}>Manager</span>
          </div>
          
          <div style={styles.userSection}>
            <span style={styles.welcomeText}>Manager Dashboard - <strong>Team Lead Ahmet</strong></span>
            <div style={styles.userAvatar}>TL</div>
            <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </div>
        </header>
        <div style={{...styles.mainContent, textAlign: 'center', paddingTop: '100px'}}>
          <div style={{fontSize: '18px', color: '#6b7280'}}>
            📊 Team verileri yükleniyor...
          </div>
        </div>
      </div>
    );
  }
  
  // *** BURAYA EKLE - Error durumu ***
  if (error) {
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.logoSection}>
            <img 
              src="/koclogo.jpg" 
              alt="KoçDigital" 
              style={styles.logo}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'inline-block';
              }}
            />
            <span style={styles.logoFallback}>KoçDigital</span>
            <span style={styles.dailyText}>Daily</span>
            <span style={styles.managerBadge}>Manager</span>
          </div>
          
          <div style={styles.userSection}>
            <span style={styles.welcomeText}>Manager Dashboard - <strong>Team Lead Ahmet</strong></span>
            <div style={styles.userAvatar}>TL</div>
            <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </div>
        </header>
        <div style={{...styles.mainContent, textAlign: 'center', paddingTop: '100px'}}>
          <div style={{fontSize: '18px', color: '#ef4444', marginBottom: '16px'}}>
            ❌ Veri yüklenirken hata oluştu: {error}
          </div>
          <button 
            onClick={fetchTeamData}
            style={{
              padding: '10px 20px',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            🔄 Tekrar Dene
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoSection}>
          <img 
            src="/koclogo.jpg" 
            alt="KoçDigital" 
            style={styles.logo}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'inline-block';
            }}
          />
          <span style={styles.logoFallback}>KoçDigital</span>
          <span style={styles.dailyText}>Daily</span>
          <span style={styles.managerBadge}>Manager</span>
        </div>
        
        <div style={styles.userSection}>
  <button 
    onClick={fetchTeamData}
    style={{
      ...styles.logoutBtn,
      marginRight: '8px',
      backgroundColor: loading ? '#d1d5db' : '#f3f4f6'
    }}
    disabled={loading}
  >
    {loading ? '🔄' : '↻'} Refresh
  </button>
  <span style={styles.welcomeText}>Manager Dashboard - <strong>Team Lead Ahmet</strong></span>
  <div style={styles.userAvatar}>TL</div>
  <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
</div>
      </header>

      <div style={styles.mainContent}>
        {/* Top Section - Team Overview */}
        <div style={styles.overviewSection}>
          <div style={styles.overviewHeader}>
            <h2 style={styles.pageTitle}>👥 Team Performance Overview</h2>
            <div style={styles.periodSelector}>
              <button 
                style={{...styles.periodBtn, ...(selectedPeriod === 'week' ? styles.activePeriod : {})}}
                onClick={() => setSelectedPeriod('week')}
              >
                This Week
              </button>
              <button 
                style={{...styles.periodBtn, ...(selectedPeriod === 'month' ? styles.activePeriod : {})}}
                onClick={() => setSelectedPeriod('month')}
              >
                This Month
              </button>
            </div>
          </div>

          <div style={styles.statsGrid}>
            <div style={{...styles.statCard, ...styles.totalHoursCard}}>
              <div style={styles.statIcon}>⏰</div>
              <div style={styles.statContent}>
                <div style={styles.statValue}>{teamStats.totalHours}h</div>
                <div style={styles.statLabel}>Total Hours</div>

              </div>
            </div>

            <div style={{...styles.statCard, ...styles.activeMembersCard}}>
              <div style={styles.statIcon}>👤</div>
              <div style={styles.statContent}>
                <div style={styles.statValue}>{teamStats.activeMembers}</div>
                <div style={styles.statLabel}>Active Members</div>
              </div>
            </div>

            <div style={{...styles.statCard, ...styles.tasksCard}}>
              <div style={styles.statIcon}>✅</div>
              <div style={styles.statContent}>
                <div style={styles.statValue}>{teamStats.totalTasks}</div>
                <div style={styles.statLabel}>Tasks Completed</div>
              </div>
            </div>

            <div style={{...styles.statCard, ...styles.avgCard}}>
              <div style={styles.statIcon}>📊</div>
              <div style={styles.statContent}>
                <div style={styles.statValue}>{teamStats.avgDaily}h</div>
                <div style={styles.statLabel}>Daily Average</div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Section - Team Members */}
        <div style={styles.teamSection}>
          <h3 style={styles.sectionTitle}>👥 Team Members</h3>
          <div style={styles.membersGrid}>
            {teamMembers.map((member) => {
              const isExpanded = expandedMember && expandedMember.id === member.id;
              return (
                <div key={member.id} style={{
                  ...styles.memberCard, 
                  borderColor: member.color,
                  ...(isExpanded ? styles.expandedCard : {})
                }}>
                  <div style={styles.memberHeader}>
                    <div style={{...styles.memberAvatar, backgroundColor: member.color}}>
                      {member.avatar}
                    </div>
                    <div style={styles.memberStatus}>
                      <div style={{
                        ...styles.statusDot, 
                        backgroundColor: member.status === 'active' ? '#10b981' : '#ef4444'
                      }}></div>
                    </div>
                  </div>

                  <div style={styles.memberInfo}>
                    <h4 style={styles.memberName}>{member.name}</h4>
                    
                    {!isExpanded ? (
                      // Normal view
                      <>
                        <div style={styles.memberStats}>
                          <div style={styles.statRow}>
                            <span style={styles.statIcon2}>📅</span>
                            <span style={styles.statText}>This Week: <strong>{member.weeklyHours}h</strong></span>
                          </div>
                          <div style={styles.statRow}>
                            <span style={styles.statIcon2}>🕐</span>
                            <span style={styles.statText}>Today: <strong>{member.todayHours}h</strong></span>
                          </div>
                          <div style={styles.statRow}>
                            <span style={styles.statIcon2}>✅</span>
                            <span style={styles.statText}>Today's Tasks: <strong>{member.todayTasks}</strong></span>
                          </div>
                        </div>

                        <div style={styles.memberFooter}>
                          <span style={styles.lastActive}>🕐 {member.lastActive}</span>
                          <button 
                            style={styles.detailBtn}
                            onClick={() => handleMemberDetail(member)}
                          >
                            View Details
                          </button>
                        </div>
                      </>
                    ) : (
                      // Expanded view - Task details
                      <>
                        <div style={styles.taskDetailsSection}>
                          <h5 style={styles.taskDetailsTitle}>📋 Today's Work Details:</h5>
                          
                          {member.tasks.length === 0 ? (
                            <div style={styles.noTasks}>
                              <span style={styles.noTasksIcon}>📝</span>
                              <p>No tasks completed today</p>
                            </div>
                          ) : (
                            <div style={styles.tasksList}>
                              {member.tasks.map((task, index) => (
                                <div key={index} style={styles.taskItem}>
                                  <div style={styles.taskHeader}>
                                    <span style={styles.taskNumber}>{index + 1}.</span>
                                    <h6 style={styles.taskName}>{task.name}</h6>
                                  </div>
                                  <div style={styles.taskDetails}>
                                    <span style={styles.taskDuration}>⏰ {task.hours}h</span>
                                    <span style={styles.taskTime}>🕐 {task.time}</span>
                                  </div>
                                </div>
                              ))}
                              
                              <div style={styles.tasksSummary}>
                                <strong>📊 Total: {member.todayHours}h | {member.todayTasks} tasks</strong>
                              </div>
                            </div>
                          )}
                        </div>

                        <div style={styles.expandedFooter}>
                          <button 
                            style={styles.collapseBtn}
                            onClick={() => handleMemberDetail(member)}
                          >
                            ← Back to Summary
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Section - Analytics */}
        <div style={styles.analyticsSection}>
          <div style={styles.analyticsLeft}>
            <h3 style={styles.sectionTitle}>📈 Weekly Performance</h3>
            <div style={styles.chartContainer}>
              <div style={styles.chartPlaceholder}>
                <div style={styles.chartBars}>
                  <div style={{...styles.chartBar, height: '60%', backgroundColor: '#10b981'}}>
                    <span style={styles.barLabel}>Mon<br/>32h</span>
                  </div>
                  <div style={{...styles.chartBar, height: '80%', backgroundColor: '#3b82f6'}}>
                    <span style={styles.barLabel}>Tue<br/>42h</span>
                  </div>
                  <div style={{...styles.chartBar, height: '95%', backgroundColor: '#8b5cf6'}}>
                    <span style={styles.barLabel}>Wed<br/>48h</span>
                  </div>
                  <div style={{...styles.chartBar, height: '70%', backgroundColor: '#f59e0b'}}>
                    <span style={styles.barLabel}>Thu<br/>35h</span>
                  </div>
                  <div style={{...styles.chartBar, height: '50%', backgroundColor: '#ef4444'}}>
                    <span style={styles.barLabel}>Fri<br/>25h</span>
                  </div>
                </div>
                <p style={styles.chartNote}>📊 Team daily hours distribution</p>
              </div>
            </div>
          </div>

          <div style={styles.analyticsRight}>
            <h3 style={styles.sectionTitle}>🏆 Team Leaderboard</h3>
            <div style={styles.leaderboard}>
              {teamMembers
                .sort((a, b) => b.weeklyHours - a.weeklyHours)
                .map((member, index) => (
                  <div key={member.id} style={styles.leaderItem}>
                    <div style={styles.leaderRank}>
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                    </div>
                    <div style={{...styles.leaderAvatar, backgroundColor: member.color}}>
                      {member.avatar}
                    </div>
                    <div style={styles.leaderInfo}>
                      <span style={styles.leaderName}>{member.name}</span>
                      <span style={styles.leaderHours}>{member.weeklyHours}h this week</span>
                    </div>
                    <div style={styles.leaderBadge}>
                      {member.todayTasks} tasks
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', -apple-system, sans-serif",
  },

  // Header
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 32px',
    backgroundColor: 'white',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    borderBottom: '1px solid #e5e7eb',
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logo: {
    height: '50px',
    width: 'auto',
  },
  logoFallback: {
    display: 'none',
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#dc2626',
  },
  dailyText: {
    fontSize: '20px',
    color: '#6b7280',
    fontWeight: '300',
  },
  managerBadge: {
    backgroundColor: '#dc2626',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    marginLeft: '8px',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  welcomeText: {
    color: '#374151',
    fontSize: '16px',
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(45deg, #dc2626, #b91c1c)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '14px',
  },
  logoutBtn: {
    padding: '8px 16px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    color: '#374151',
    cursor: 'pointer',
    fontSize: '14px',
  },

  // Main Content
  mainContent: {
    padding: '32px',
    maxWidth: '1400px',
    margin: '0 auto',
  },

  // Overview Section
  overviewSection: {
    marginBottom: '40px',
  },
  overviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
    margin: 0,
  },
  periodSelector: {
    display: 'flex',
    gap: '8px',
  },
  periodBtn: {
    padding: '8px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: 'white',
    color: '#6b7280',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  activePeriod: {
    borderColor: '#dc2626',
    backgroundColor: '#dc2626',
    color: 'white',
  },

  // Stats Grid
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
  },
  statCard: {
    padding: '24px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s',
  },
  totalHoursCard: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
  },
  activeMembersCard: {
    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
    color: 'white',
  },
  tasksCard: {
    background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
    color: 'white',
  },
  avgCard: {
    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
    color: 'white',
  },
  statIcon: {
    fontSize: '32px',
    width: '60px',
    textAlign: 'center',
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '700',
    lineHeight: '1',
    marginBottom: '4px',
  },
  statLabel: {
    fontSize: '14px',
    opacity: 0.9,
    marginBottom: '4px',
  },
  statTrend: {
    fontSize: '12px',
    opacity: 0.8,
  },

  // Team Section
  teamSection: {
    marginBottom: '40px',
  },
  sectionTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '20px',
  },
  membersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
  },
  memberCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    border: '2px solid #e5e7eb',
    borderLeft: '4px solid',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
  },
  expandedCard: {
    gridColumn: 'span 2', // Takes full width when expanded
    maxWidth: '600px',
    margin: '0 auto',
  },
  memberHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },
  memberAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '16px',
  },
  memberStatus: {
    position: 'relative',
  },
  statusDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid white',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 4px 0',
  },
  memberPosition: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 16px 0',
    display: 'none', // Position bilgisi kaldırıldı
  },
  memberStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '16px',
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statIcon2: {
    fontSize: '14px',
    width: '20px',
  },
  statText: {
    fontSize: '14px',
    color: '#4b5563',
  },
  memberFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
  },
  lastActive: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  detailBtn: {
    padding: '6px 12px',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  // Analytics Section
  analyticsSection: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '32px',
  },
  analyticsLeft: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
  },
  analyticsRight: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
  },
  chartContainer: {
    marginTop: '20px',
  },
  chartPlaceholder: {
    textAlign: 'center',
  },
  chartBars: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: '200px',
    padding: '20px 0',
    borderBottom: '2px solid #e5e7eb',
    marginBottom: '12px',
  },
  chartBar: {
    width: '40px',
    backgroundColor: '#3b82f6',
    borderRadius: '4px 4px 0 0',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: '8px',
    transition: 'all 0.3s',
  },
  barLabel: {
    fontSize: '10px',
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: '1.2',
  },
  chartNote: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  leaderboard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '20px',
  },
  leaderItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderRadius: '12px',
    border: '1px solid #e5e7eb',
  },
  leaderRank: {
    fontSize: '18px',
    width: '30px',
    textAlign: 'center',
  },
  leaderAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '12px',
  },
  leaderInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  leaderName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
  },
  leaderHours: {
    fontSize: '12px',
    color: '#6b7280',
  },
  leaderBadge: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
  },

  // Expanded Card Styles
  taskDetailsSection: {
    marginTop: '16px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    border: '1px solid #e9ecef',
  },
  taskDetailsTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '16px',
    margin: 0,
  },
  noTasks: {
    textAlign: 'center',
    padding: '24px',
    color: '#6b7280',
  },
  noTasksIcon: {
    fontSize: '32px',
    display: 'block',
    marginBottom: '8px',
  },
  tasksList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  taskItem: {
    backgroundColor: 'white',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
  },
  taskHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    marginBottom: '8px',
  },
  taskNumber: {
    color: '#6b7280',
    fontWeight: '600',
    fontSize: '14px',
    minWidth: '20px',
  },
  taskName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0,
    lineHeight: '1.3',
  },
  taskDetails: {
    display: 'flex',
    gap: '16px',
    marginLeft: '28px',
  },
  taskDuration: {
    fontSize: '12px',
    color: '#dc2626',
    fontWeight: '500',
  },
  taskTime: {
    fontSize: '12px',
    color: '#6b7280',
  },
  tasksSummary: {
    textAlign: 'center',
    padding: '12px',
    backgroundColor: '#eff6ff',
    borderRadius: '8px',
    color: '#1e40af',
    fontSize: '14px',
    marginTop: '8px',
  },
  expandedFooter: {
    marginTop: '20px',
    textAlign: 'center',
  },
  collapseBtn: {
    padding: '10px 20px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

// CSS hover effects
const styleElement = document.createElement("style");
styleElement.textContent = `
  .statCard:hover {
    transform: translateY(-4px) !important;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15) !important;
  }
  
  .memberCard:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
  }
  
  .detailBtn:hover {
    background-color: #b91c1c !important;
  }
  
  .periodBtn:hover:not(.activePeriod) {
    border-color: #dc2626 !important;
    color: #dc2626 !important;
  }
  
  .logoutBtn:hover {
    background-color: #e5e7eb !important;
  }
  
  .chartBar:hover {
    opacity: 0.8 !important;
  }
  
  .collapseBtn:hover {
    background-color: #4b5563 !important;
  }
  
  .expandedCard {
    transform: scale(1.02) !important;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15) !important;
  }
  
  @media (max-width: 768px) {
    .expandedCard {
      grid-column: span 1 !important;
    }
    
    .membersGrid {
      grid-template-columns: 1fr !important;
    }
  }
`;

if (!document.head.querySelector('[data-manager-dashboard-styles]')) {
  styleElement.setAttribute('data-manager-dashboard-styles', 'true');
  document.head.appendChild(styleElement);
}

export default ManagerDashboard;