import React, { useState, useEffect } from 'react';

function Dashboard() {
  // Session storage'dan user bilgilerini al
  const [userData, setUserData] = useState(null);
  
  const [formData, setFormData] = useState({
    taskName: '',
    taskDetails: '',
    duration: ''
  });
  
  const [todaysEntries, setTodaysEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [dailyTaskCount, setDailyTaskCount] = useState(0);
  const [weeklyTasks, setWeeklyTasks] = useState([]);
const [weeklyTaskCount, setWeeklyTaskCount] = useState(0);
const [weeklyTaskHours, setWeeklyTaskHours] = useState(0);



  // Component mount olduğunda session storage'dan user bilgilerini al ve bugünkü görevleri fetch et
  useEffect(() => {
    const getUserDataFromSession = () => {
      try {
        const token = sessionStorage.getItem('authToken');
        const userDataStr = sessionStorage.getItem('userData');
        
        if (token && userDataStr) {
          const user = JSON.parse(userDataStr);
          setUserData(user);
          console.log('User data loaded from session:', user);
          
          // User data yüklendikten sonra bugünkü görevleri al
          fetchTodaysTasks(token);
        } else {
          console.log('No user data found in session, redirecting to login...');
          // Eğer session yoksa login sayfasına yönlendir
          window.location.replace('/');
        }
      } catch (error) {
        console.error('Error reading user data from session:', error);
        window.location.replace('/');
      }
    };

    getUserDataFromSession();
  }, []);

  // Bugünkü görevleri backend'den al
  const fetchTodaysTasks = async (token) => {
    setLoading(true);
    setApiError(null);
    
    try {
      const response = await fetch('http://localhost:8080/api/tasks/my-tasks/today', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        const apiResponse = await response.json();
        
        if (apiResponse.success && apiResponse.data) {
          // Backend'den gelen task'ları frontend formatına çevir
          const formattedTasks = apiResponse.data.map(task => ({
            id: task.id,
            taskName: task.taskTitle,
            details: task.taskDescription,
            duration: task.hoursWorked,
            timestamp: new Date(task.createdAt).toLocaleTimeString('tr-TR', { 
              hour: '2-digit', 
              minute: '2-digit' 
            }),
            status: task.status,
            workDate: task.workDate
          }));
          
          setTodaysEntries(formattedTasks);
          setDailyTaskCount(apiResponse.data.length);
          console.log('Today\'s tasks loaded:', formattedTasks);
        } else {
          console.error('API returned unsuccessful response:', apiResponse.message);
          setApiError('Failed to load today\'s tasks');
        }
      } else if (response.status === 401) {
        // Token geçersiz, logout yap
        console.log('Token expired, logging out...');
        handleLogout();
      } else {
        console.error('Failed to fetch today\'s tasks, status:', response.status);
        setApiError('Failed to load today\'s tasks');
      }
    } catch (error) {
      console.error('Error fetching today\'s tasks:', error);
      setApiError('Error loading today\'s tasks');
    } finally {
      setLoading(false);
    }
  };

  // Yeni task ekledikten sonra listeyi yenile
  const refreshTodaysTasks = () => {
    const token = sessionStorage.getItem('authToken');
    if (token) {
      fetchTodaysTasks(token);
      fetchWeeklyTasks(token);
    }
  };

  // Logout fonksiyonu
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

  // User name ve initials oluşturma
  const getUserDisplayName = () => {
    if (!userData) return 'Loading...';
    return `${userData.firstName} ${userData.lastName}`;
  };

  const getUserInitials = () => {
    if (!userData) return 'U';
    const firstInitial = userData.firstName?.charAt(0)?.toUpperCase() || '';
    const lastInitial = userData.lastName?.charAt(0)?.toUpperCase() || '';
    return `${firstInitial}${lastInitial}`;
  };

  // Team bilgisini gösterme
  const getTeamInfo = () => {
    if (!userData) return 'Loading team...';
    return userData.teamName || `Team ID: ${userData.teamId}`;
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    if (formData.taskName && formData.taskDetails && formData.duration) {
      setLoading(true);
      
      try {
        const token = sessionStorage.getItem('authToken');
        
        // Backend'e task gönder
        const taskData = {
          taskTitle: formData.taskName,
          taskDescription: formData.taskDetails,
          hoursWorked: parseFloat(formData.duration),
          notes: '', // İsteğe bağlı
          status: 'IN_PROGRESS', // Default status
          workDate: new Date().toISOString().split('T')[0] // Bugünün tarihi YYYY-MM-DD formatında
        };

        const response = await fetch('http://localhost:8080/api/tasks', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(taskData)
        });

        if (response.ok) {
          const apiResponse = await response.json();
          
          if (apiResponse.success) {
            // Form'u temizle
            setFormData({ taskName: '', taskDetails: '', duration: '' });
            
            // Bugünkü görevleri yenile
            refreshTodaysTasks();
            
            alert('Task successfully saved! ✅');
            console.log('Task saved:', apiResponse.data);
          } else {
            alert(`Error: ${apiResponse.message}`);
          }
        } else if (response.status === 401) {
          // Token geçersiz
          alert('Session expired. Please login again.');
          handleLogout();
        } else {
          const errorData = await response.json();
          alert(`Error saving task: ${errorData.message || 'Unknown error'}`);
        }
      } catch (error) {
        console.error('Error saving task:', error);
        alert('Error saving task. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      alert('Please fill all fields! ⚠️');
    }
  };

  

const fetchWeeklyTasks = async () => {
  try {
    const token = sessionStorage.getItem('authToken');
    const today = new Date();
    
    // Haftanın başı (Pazartesi)
    const startOfWeek = new Date(today);
    const dayOfWeek = today.getDay();
    const daysFromMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    startOfWeek.setDate(today.getDate() + daysFromMonday);
    
    // Haftanın sonu (Pazar)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const startDate = startOfWeek.toISOString().split('T')[0];
    const endDate = endOfWeek.toISOString().split('T')[0];
    
    const response = await fetch(`http://localhost:8080/api/tasks/my-tasks/range?startDate=${startDate}&endDate=${endDate}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.ok) {
      const apiResponse = await response.json();
      if (apiResponse.success && apiResponse.data) {
        setWeeklyTasks(apiResponse.data);
        setWeeklyTaskCount(apiResponse.data.length);

        // Backend'den gelen veri formatına göre saatleri hesapla
        const totalHours = apiResponse.data.reduce((total, task) => {
          return total + (task.hoursWorked || 0); // hoursWorked field'ını kullan
        }, 0);
        setWeeklyTaskHours(totalHours);
        
        console.log('Weekly tasks loaded:', apiResponse.data);
        console.log('Total weekly hours:', totalHours);
      }
    }
  } catch (error) {
    console.error('Error fetching weekly tasks:', error);
  }
};

useEffect(() => {
  fetchTodaysTasks();
  fetchWeeklyTasks(); // Bu satırı ekleyin
}, []);

  // Status helper functions
  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLETED':
        return '✅';
      case 'IN_PROGRESS':
        return '🔄';
      case 'NOT_STARTED':
        return '⏸️';
      case 'BLOCKED':
        return '🚫';
      default:
        return '📝';
    }
  };

  const formatStatus = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'Completed';
      case 'IN_PROGRESS':
        return 'In Progress';
      case 'NOT_STARTED':
        return 'Not Started';
      case 'BLOCKED':
        return 'Blocked';
      default:
        return 'Unknown';
    }
  };

  const getTotalHoursToday = () => {
    return todaysEntries.reduce((total, entry) => total + entry.duration, 0);
  };

  const getTotalHoursWeek = () => 42; // Sample data
  const getTotalTasksWeek = () => 18; // Sample data  
  const getTotalHoursMonth = () => 156; // Sample data

  // Loading state
  if (!userData) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner}>⏳</div>
        <p>Loading your dashboard...</p>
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
        </div>
        
        <div style={styles.userSection}>
          <div style={styles.userInfo}>
            <span style={styles.welcomeText}>
              Welcome back, <strong>{getUserDisplayName()}</strong>
            </span>
            <span style={styles.teamText}>
              {getTeamInfo()} • {userData.role}
            </span>
          </div>
          <div style={styles.userAvatar}>{getUserInitials()}</div>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div style={styles.mainContent}>
        {/* Sol Taraf - İstatistikler ve Bugünkü İşler */}
        <div style={styles.leftSection}>
          <h2 style={styles.sectionTitle}>📊 Statistics & Today's Work</h2>
          
          {/* İstatistik Kartları */}
          <div style={styles.statsContainer}>
            <div style={styles.statsRow}>
              {/* Bugün Kartı */}
              <div style={{...styles.statCard, ...styles.greenCard}}>
                <div style={styles.cardImageArea}>
                  <img 
                    src="/today-stats.jpg" 
                    alt="Today Stats" 
                    style={styles.cardImage}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div style={styles.imageFallback}>📅</div>
                </div>
                <div style={styles.cardContent}>
                  <h3 style={styles.cardTitle}>Today</h3>
                  <p style={styles.cardSubtitle}>Your daily progress</p>
                  <div style={styles.cardValue}>{getTotalHoursToday()}h</div>
                </div>
                <div style={styles.cardButton}>+</div>
              </div>

              {/* Bu Hafta Kartı */}
              <div style={{...styles.statCard, ...styles.blueCard}}>
                <div style={styles.cardImageArea}>
                  <img 
                    src="/week-stats.jpg" 
                    alt="Week Stats" 
                    style={styles.cardImage}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div style={styles.imageFallback}>📊</div>
                </div>
                <div style={styles.cardContent}>
                  <h3 style={styles.cardTitle}>This Week</h3>
                  <p style={styles.cardSubtitle}>Weekly performance</p>
                  <div style={styles.cardValue}>{weeklyTaskHours}h</div>
                </div>
                <div style={styles.cardButton}>+</div>
              </div>
            </div>

            <div style={styles.statsRow}>
              {/* Görevler Kartı */}
              <div style={{...styles.statCard, ...styles.purpleCard}}>
                <div style={styles.cardImageArea}>
                  <img 
                    src="/tasks-stats.jpg" 
                    alt="Tasks Stats" 
                    style={styles.cardImage}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div style={styles.imageFallback}>✅</div>
                </div>
                <div style={styles.cardContent}>
                  <h3 style={styles.cardTitle}>Tasks</h3>
                  <p style={styles.cardSubtitle}>Completed Today</p>
                  <div style={styles.cardValue}>{dailyTaskCount}</div>
                </div>
                <div style={styles.cardButton}>+</div>
              </div>

              {/* Bu Ay Kartı */}
              <div style={{...styles.statCard, ...styles.orangeCard}}>
                <div style={styles.cardImageArea}>
                  <img 
                    src="/month-stats.jpg" 
                    alt="Month Stats" 
                    style={styles.cardImage}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div style={styles.imageFallback}>📈</div>
                </div>
                <div style={styles.cardContent}>
                  <h3 style={styles.cardTitle}>This Week</h3>
                  <p style={styles.cardSubtitle}>Completed Tasks In This Week</p>
                  <div style={styles.cardValue}>{weeklyTaskCount}</div>
                </div>
                <div style={styles.cardButton}>+</div>
              </div>
            </div>
          </div>

          {/* Bugünkü İşler Listesi */}
          <div style={styles.todayWorkSection}>
            <div style={styles.todayWorkHeader}>
              <h3 style={styles.todayWorkTitle}>📋 Today's Work List</h3>
              <button 
                onClick={refreshTodaysTasks} 
                style={styles.refreshButton}
                disabled={loading}
              >
                {loading ? '⏳' : '🔄'}
              </button>
            </div>
            
            {apiError && (
              <div style={styles.errorMessage}>
                ⚠️ {apiError}
                <button onClick={refreshTodaysTasks} style={styles.retryButton}>
                  Retry
                </button>
              </div>
            )}
            
            <div style={styles.todayWorkList}>
              {loading && todaysEntries.length === 0 ? (
                <div style={styles.loadingTasks}>
                  <span style={styles.loadingSpinner}>⏳</span>
                  <p>Loading today's tasks...</p>
                </div>
              ) : (
                <>
                  {todaysEntries.map((entry) => (
                    <div key={entry.id} style={styles.workItem}>
                      <div style={styles.workInfo}>
                        <h4 style={styles.workTaskName}>{entry.taskName}</h4>
                        <p style={styles.workDetails}>{entry.details}</p>
                        <p style={styles.workDuration}>
                          {entry.duration}h - {entry.timestamp}
                          {entry.status && (
                            <span style={styles.statusBadge}>
                              {getStatusIcon(entry.status)} {formatStatus(entry.status)}
                            </span>
                          )}
                        </p>
                      </div>
                      <div style={styles.workStatus}>
                        {getStatusIcon(entry.status || 'IN_PROGRESS')}
                      </div>
                    </div>
                  ))}
                  
                  {todaysEntries.length === 0 && !loading && (
                    <div style={styles.noWork}>
                      <span style={styles.noWorkIcon}>📝</span>
                      <p>No tasks added yet today</p>
                      <p style={styles.noWorkSubtext}>Add your first task using the form on the right!</p>
                    </div>
                  )}
                </>
              )}
            </div>
            
            <div style={styles.dailyTotal}>
              <strong>Total: {getTotalHoursToday()} hours today</strong>
            </div>
          </div>
        </div>

        {/* Sağ Taraf - Task Ekleme Formu */}
        <div style={styles.rightSection}>
          <h2 style={styles.sectionTitle}>📝 Add Today's Task</h2>
          
          <div style={styles.formCard}>
            <div style={styles.formHeader}>
              <h3 style={styles.formTitle}>What did you work on today?</h3>
              <p style={styles.formSubtitle}>Tell us about your daily accomplishments</p>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>🎯 Task Name</label>
              <input
                type="text"
                name="taskName"
                value={formData.taskName}
                onChange={handleInputChange}
                placeholder="e.g., E-commerce cart page development"
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>📝 What did you accomplish? (Details)</label>
              <textarea
                name="taskDetails"
                value={formData.taskDetails}
                onChange={handleInputChange}
                placeholder="Describe in detail what you worked on, which technologies you used, what problems you solved, what you learned..."
                style={styles.textarea}
                rows="8"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>⏰ How many hours did it take?</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                placeholder="e.g., 3.5"
                min="0.5"
                max="12"
                step="0.5"
                style={styles.durationInput}
              />
            </div>

            <button 
              onClick={handleSubmit} 
              style={{
                ...styles.submitBtn,
                ...(loading ? styles.submitBtnDisabled : {})
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span style={styles.loadingSpinner}>⏳</span>
                  Saving...
                </>
              ) : (
                '💾 Save Today\'s Work'
              )}
            </button>

            <div style={styles.formFooter}>
              <p style={styles.footerText}>
                💡 <strong>Tip:</strong> Be specific about your accomplishments to track your progress better!
              </p>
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
    backgroundColor: '#f5f7fa',
    fontFamily: "'Inter', -apple-system, sans-serif",
  },

  // Loading state
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
    fontFamily: "'Inter', -apple-system, sans-serif",
  },
  loadingSpinner: {
    fontSize: '48px',
    marginBottom: '16px',
    animation: 'spin 1s linear infinite',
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
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  welcomeText: {
    color: '#374151',
    fontSize: '16px',
    marginBottom: '2px',
  },
  teamText: {
    color: '#6b7280',
    fontSize: '12px',
    fontWeight: '500',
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
    transition: 'all 0.2s',
  },

  // Main Content
  mainContent: {
    display: 'flex',
    height: 'calc(100vh - 84px)',
  },

  // Sol Taraf
  leftSection: {
    flex: '1',
    padding: '32px',
    borderRight: '1px solid #e5e7eb',
    backgroundColor: '#fafbfc',
    overflow: 'auto',
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '24px',
  },
  
  // İstatistik Kartları
  statsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '32px',
  },
  statsRow: {
    display: 'flex',
    gap: '16px',
  },
  statCard: {
    flex: 1,
    borderRadius: '20px',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minHeight: '140px',
    display: 'flex',
    alignItems: 'flex-end',
  },
  greenCard: {
    background: 'linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 50%, #34d399 100%)',
    color: '#065f46',
  },
  blueCard: {
    background: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 50%, #60a5fa 100%)',
    color: '#1e3a8a',
  },
  purpleCard: {
    background: 'linear-gradient(135deg, #e9d5ff 0%, #c4b5fd 50%, #a78bfa 100%)',
    color: '#581c87',
  },
  orangeCard: {
    background: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 50%, #fb923c 100%)',
    color: '#9a3412',
  },
  cardImageArea: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    width: '60px',
    height: '60px',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imageFallback: {
    display: 'none',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    fontSize: '28px',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    margin: '0 0 4px 0',
  },
  cardSubtitle: {
    fontSize: '14px',
    opacity: 0.8,
    margin: '0 0 8px 0',
  },
  cardValue: {
    fontSize: '32px',
    fontWeight: '800',
    margin: 0,
  },
  cardButton: {
    position: 'absolute',
    bottom: '16px',
    right: '16px',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#374151',
  },

  // Bugünkü İşler
  todayWorkSection: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  },
  todayWorkHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  todayWorkTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    margin: 0,
  },
  refreshButton: {
    background: 'none',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'all 0.2s',
  },
  errorMessage: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '16px',
    color: '#dc2626',
    fontSize: '14px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  retryButton: {
    background: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '12px',
    cursor: 'pointer',
  },
  loadingTasks: {
    textAlign: 'center',
    padding: '32px',
    color: '#6b7280',
  },
  todayWorkList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '16px',
  },
  workItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '10px',
    border: '1px solid #e5e7eb',
    transition: 'all 0.2s',
  },
  workInfo: {
    flex: 1,
  },
  workTaskName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 8px 0',
  },
  workDetails: {
    fontSize: '13px',
    color: '#6b7280',
    margin: '0 0 8px 0',
    lineHeight: '1.4',
  },
  workDuration: {
    fontSize: '12px',
    color: '#6b7280',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusBadge: {
    fontSize: '11px',
    backgroundColor: '#f3f4f6',
    padding: '2px 6px',
    borderRadius: '4px',
    color: '#374151',
    fontWeight: '500',
  },
  workStatus: {
    fontSize: '20px',
    marginLeft: '12px',
  },
  noWork: {
    textAlign: 'center',
    padding: '32px',
    color: '#6b7280',
  },
  noWorkIcon: {
    fontSize: '32px',
    display: 'block',
    marginBottom: '8px',
  },
  noWorkSubtext: {
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '4px',
  },
  dailyTotal: {
    padding: '12px 16px',
    backgroundColor: '#dcfce7',
    borderRadius: '10px',
    textAlign: 'center',
    color: '#166534',
    fontSize: '14px',
  },

  // Sağ Taraf
  rightSection: {
    flex: '1',
    padding: '32px',
    backgroundColor: 'white',
    overflow: 'auto',
  },
  formCard: {
    backgroundColor: '#fafbfc',
    borderRadius: '20px',
    padding: '32px',
    border: '1px solid #e5e7eb',
  },
  formHeader: {
    marginBottom: '32px',
    textAlign: 'center',
  },
  formTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '8px',
  },
  formSubtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
  },
  inputGroup: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '16px',
    transition: 'border-color 0.2s',
    backgroundColor: 'white',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '16px',
    resize: 'vertical',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
    backgroundColor: 'white',
    boxSizing: 'border-box',
  },
  durationInput: {
    width: '150px',
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '16px',
    transition: 'border-color 0.2s',
    backgroundColor: 'white',
    boxSizing: 'border-box',
  },
  submitBtn: {
    width: '100%',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '16px 32px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: '24px',
  },
  formFooter: {
    textAlign: 'center',
    padding: '16px',
    backgroundColor: '#eff6ff',
    borderRadius: '12px',
  },
  footerText: {
    fontSize: '14px',
    color: '#1d4ed8',
    margin: 0,
  },
};

// CSS hover effects
const styleElement = document.createElement("style");
styleElement.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  input:focus, textarea:focus {
    outline: none !important;
    border-color: #dc2626 !important;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1) !important;
  }
  
  .submitBtn:hover {
    background-color: #b91c1c !important;
    transform: translateY(-2px) !important;
    box-shadow: 0 8px 25px rgba(220, 38, 38, 0.3) !important;
  }
  
  .statCard:hover {
    transform: translateY(-4px) !important;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15) !important;
  }
  
  .workItem:hover {
    border-color: #dc2626 !important;
    background-color: #fef2f2 !important;
  }
  
  .logoutBtn:hover {
    background-color: #e5e7eb !important;
    border-color: #9ca3af !important;
  }
`;

if (!document.head.querySelector('[data-dashboard-v2-styles]')) {
  styleElement.setAttribute('data-dashboard-v2-styles', 'true');
  document.head.appendChild(styleElement);
}

export default Dashboard;