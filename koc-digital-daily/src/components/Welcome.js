import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // React Router kullanıyorsanız

function Welcome() {
  const navigate = useNavigate(); // React Router için
  const [isLogin, setIsLogin] = useState(false);
  const [teams, setTeams] = useState([
    { id: 1, name: "Frontend Development Team" },
    { id: 2, name: "Backend Development Team" },
    { id: 3, name: "DevOps Team" },
    { id: 4, name: "UI/UX Design Team" },
    { id: 5, name: "Quality Assurance Team" },
    { id: 6, name: "Product Management Team" }
  ]); // Backend'den gelecek
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    teamId: ''
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Backend'den takımları çek
  React.useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      // Backend'den takım listesini ID'leri ile birlikte çek
      const response = await fetch('http://localhost:8080/api/teams/public/list', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        const apiResponse = await response.json();
        
        // ApiResponse wrapper'ından data'yı çıkar
        if (apiResponse.success && apiResponse.data) {
          // Backend'den gelen format: [{ id: 1, name: "Team Name" }, ...]
          setTeams(apiResponse.data);
          console.log('Teams loaded:', apiResponse.data);
        } else {
          console.error('API returned unsuccessful response:', apiResponse.message);
          // Fallback teams halihazırda var
        }
      } else {
        console.error('Failed to fetch teams, status:', response.status);
        
        // Eğer /public/list endpoint'i yoksa, names endpoint'ini dene
        await fetchTeamsNames();
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      
      // Fallback olarak names endpoint'ini dene
      await fetchTeamsNames();
    }
  };

const fetchTeamsNames = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/teams/public/names', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        const apiResponse = await response.json();
        
        if (apiResponse.success && apiResponse.data) {
          // String array'i obje array'e çevir
          const teamsData = apiResponse.data.map((teamName, index) => ({
            id: index + 1, // UYARI: Bu geçici bir çözüm, backend'den gerçek ID'ler gelmeli
            name: teamName
          }));
          setTeams(teamsData);
          console.log('Teams loaded from names endpoint:', teamsData);
          console.warn('WARNING: Using temporary IDs for teams. Backend should provide real team IDs.');
        }
      }
    } catch (error) {
      console.error('Error fetching team names:', error);
      // Fallback teams halihazırda var
    }
  };

  // Session Storage'a user data kaydetme fonksiyonu
  const saveUserDataToSession = (userData) => {
    try {
      // Token'ı ayrı kaydet
      sessionStorage.setItem('authToken', userData.token);
      sessionStorage.setItem('tokenType', userData.tokenType);
      
      // User bilgilerini kaydet
      const userInfo = {
        userId: userData.userId,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        teamId: userData.teamId,
        teamName: userData.teamName
      };
      
      sessionStorage.setItem('userData', JSON.stringify(userInfo));
      
      console.log('User data saved to session storage:', userInfo);
      return true;
    } catch (error) {
      console.error('Error saving user data to session storage:', error);
      return false;
    }
  };

  // Role'e göre yönlendirme fonksiyonu
  const redirectBasedOnRole = (role) => {
    switch (role) {
      case 'ADMIN':
        navigate('/admin');
        break;
      case 'TEAM_LEADER':
        navigate('/leader');
        break;
      case 'EMPLOYEE':
        navigate('/employee');
        break;
      default:
        navigate('/dashboard');
        break;
    }
  };

  // Session'dan user data çekme fonksiyonu (utility)
  const getUserDataFromSession = () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const userData = sessionStorage.getItem('userData');
      
      if (token && userData) {
        return {
          token,
          user: JSON.parse(userData)
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting user data from session:', error);
      return null;
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!isLogin) {
      // Register validations
      if (!formData.firstName.trim()) {
        newErrors.firstName = "First name is required";
      } else if (formData.firstName.length < 2 || formData.firstName.length > 50) {
        newErrors.firstName = "First name must be between 2-50 characters";
      }
      
      if (!formData.lastName.trim()) {
        newErrors.lastName = "Last name is required";
      } else if (formData.lastName.length < 2 || formData.lastName.length > 50) {
        newErrors.lastName = "Last name must be between 2-50 characters";
      }
      
      if (!formData.teamId) {
        newErrors.teamId = "Please select a team";
      }
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    // Password validation
    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      if (isLogin) {
        // Login API call
        const loginData = {
          email: formData.email,
          password: formData.password
        };
        
        console.log('Login request:', loginData);
        
        const response = await fetch('http://localhost:8080/api/auth/login', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(loginData)
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Login failed');
        }
        
        const apiResponse = await response.json();
        
        // ApiResponse formatını kontrol et
        if (apiResponse.success && apiResponse.data) {
          const userData = apiResponse.data;
          
          console.log('Login successful:', userData);
          
          // Session storage'a kaydet
          const saveSuccess = saveUserDataToSession(userData);
          
          if (saveSuccess) {
            
            
            // Role'e göre yönlendir
            redirectBasedOnRole(userData.role);
          } else {
            throw new Error('Failed to save user data');
          }
          
        } else {
          throw new Error(apiResponse.message || 'Login failed - no data received');
        }
        
      } else {
        // Register API call
        const registerData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          teamId: parseInt(formData.teamId)
        };
        
        console.log('Register request:', registerData);
        
        const response = await fetch('http://localhost:8080/api/auth/register', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(registerData)
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Registration failed');
        }
        
        const apiResponse = await response.json();
        
        // Register sonrası da token varsa kaydet (otomatik login)
        if (apiResponse.success && apiResponse.data && apiResponse.data.token) {
          const userData = apiResponse.data;
          
          console.log('Registration successful with auto-login:', userData);
          
          // Session storage'a kaydet
          const saveSuccess = saveUserDataToSession(userData);
          
          if (saveSuccess) {
            alert('Registration successful! Redirecting to dashboard...');
            redirectBasedOnRole(userData.role);
          } else {
            throw new Error('Failed to save user data');
          }
        } else {
          // Token yoksa sadece başarı mesajı
          console.log('Registration successful:', apiResponse);
          alert('Registration successful! Please login.');
          setIsLogin(true); // Login formuna geçir
          
          // Form'u temizle
          setFormData({
            firstName: '',
            lastName: '',
            email: formData.email, // Email'i koru
            password: '',
            teamId: ''
          });
        }
      }
      
    } catch (error) {
      console.error('API Error:', error);
      
      // Backend'den gelen hata mesajlarını göster
      if (error.message.includes('email') || error.message.includes('Email')) {
        setErrors({ email: 'Email already exists or invalid' });
      } else if (error.message.includes('password') || error.message.includes('Password')) {
        setErrors({ password: 'Invalid password' });
      } else if (error.message.includes('credentials')) {
        setErrors({ 
          email: 'Invalid credentials',
          password: 'Invalid credentials'
        });
      } else {
        alert(`Error: ${error.message}`);
      }
      
    } finally {
      setLoading(false);
    }
  };

  // Component mount olduğunda session'ı kontrol et
  React.useEffect(() => {
    const sessionData = getUserDataFromSession();
    if (sessionData) {
      console.log('User already logged in:', sessionData.user);
      // Eğer kullanıcı zaten giriş yapmışsa, role'üne göre yönlendir
      redirectBasedOnRole(sessionData.user.role);
    }
  }, []);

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
        </div>
        
        <nav style={styles.nav}>
          <a href="#" style={styles.navLink}>Home</a>
          <a href="#" style={styles.navLink}>About</a>
          <a href="#" style={styles.navLink}>Help</a>
          <a href="#" style={styles.navLink}>Blog</a>
          <button 
            style={{...styles.navButton, ...(isLogin ? styles.activeNavButton : {})}}
            onClick={() => setIsLogin(true)}
          >
            Sign in
          </button>
          <button 
            style={{...styles.registerButton, ...(!isLogin ? styles.activeRegisterButton : {})}}
            onClick={() => setIsLogin(false)}
          >
            Register
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        {/* Sol Kısım - Welcome Content */}
        <div style={styles.leftSection}>
          <div style={styles.welcomeContent}>
            <h1 style={styles.welcomeTitle}>
              {isLogin ? 'Welcome back!' : 'Welcome to our community'}
            </h1>
            <p style={styles.welcomeSubtitle}>
              {isLogin 
                ? 'Continue tracking your daily work activities' 
                : 'Track your daily work with our productivity system'}
            </p>

            {/* Feature List */}
            <div style={styles.featuresList}>
              {isLogin ? (
                // Login Features
                <>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>📝</span>
                    <span style={styles.featureText}>Quick daily task logging</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>⏱️</span>
                    <span style={styles.featureText}>Track your work hours</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>📊</span>
                    <span style={styles.featureText}>View weekly progress reports</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>👥</span>
                    <span style={styles.featureText}>See team performance insights</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>🎯</span>
                    <span style={styles.featureText}>Set daily productivity goals</span>
                  </div>
                </>
              ) : (
                // Register Features
                <>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>✨</span>
                    <span style={styles.featureText}>Join your team's daily workflow</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>📋</span>
                    <span style={styles.featureText}>Log tasks and track progress</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>📊</span>
                    <span style={styles.featureText}>Generate detailed work reports</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>🏆</span>
                    <span style={styles.featureText}>Compete with team leaderboards</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>⚡</span>
                    <span style={styles.featureText}>Boost your productivity</span>
                  </div>
                  <div style={styles.featureItem}>
                    <span style={styles.featureIcon}>🎯</span>
                    <span style={styles.featureText}>Achieve your daily goals</span>
                  </div>
                </>
              )}
            </div>
            
            {!isLogin && (
              <button style={styles.exploreButton}>
                Explore our community
              </button>
            )}
          </div>

          {/* Görsel Alanı */}
          <div style={styles.illustrationArea}>
            <img 
              src="/daily-work-illustration.png" 
              alt="Daily Work Illustration" 
              style={styles.illustration}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div style={styles.illustrationFallback}>
              <span style={styles.illustrationEmoji}>🚀</span>
              <span style={styles.illustrationText}>Daily Work Tracking</span>
            </div>
          </div>

          {/* Arka Plan Bulanıklık Efekti */}
          <div style={styles.backgroundBlur}></div>
        </div>

        {/* Sağ Kısım - Form */}
        <div style={styles.rightSection}>
          <div style={styles.formContainer}>
            <form onSubmit={handleSubmit} style={styles.form}>
              {!isLogin && (
                <>
                  <div style={styles.inputGroup}>
                    <select
                      name="teamId"
                      value={formData.teamId}
                      onChange={handleInputChange}
                      style={{
                        ...styles.input,
                        ...(errors.teamId ? styles.inputError : {})
                      }}
                      required
                    >
                      <option value="">Select Your Team</option>
                      {teams.map(team => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                    </select>
                    {errors.teamId && (
                      <span style={styles.errorText}>{errors.teamId}</span>
                    )}
                  </div>

                  <div style={styles.inputRow}>
                    <div style={styles.halfInputGroup}>
                      <input
                        type="text"
                        name="firstName"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        style={{
                          ...styles.input, 
                          ...styles.halfInput,
                          ...(errors.firstName ? styles.inputError : {})
                        }}
                        required
                      />
                      {errors.firstName && (
                        <span style={styles.errorText}>{errors.firstName}</span>
                      )}
                    </div>
                    <div style={styles.halfInputGroup}>
                      <input
                        type="text"
                        name="lastName"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        style={{
                          ...styles.input, 
                          ...styles.halfInput,
                          ...(errors.lastName ? styles.inputError : {})
                        }}
                        required
                      />
                      {errors.lastName && (
                        <span style={styles.errorText}>{errors.lastName}</span>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div style={styles.inputGroup}>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={{
                    ...styles.input,
                    ...(errors.email ? styles.inputError : {})
                  }}
                  required
                />
                {errors.email && (
                  <span style={styles.errorText}>{errors.email}</span>
                )}
              </div>

              <div style={styles.inputGroup}>
                <input
                  type="password"
                  name="password"
                  placeholder="Password (min 6 characters)"
                  value={formData.password}
                  onChange={handleInputChange}
                  style={{
                    ...styles.input,
                    ...(errors.password ? styles.inputError : {})
                  }}
                  required
                />
                {errors.password && (
                  <span style={styles.errorText}>{errors.password}</span>
                )}
              </div>

              {isLogin && (
                <div style={styles.rememberSection}>
                  <label style={styles.rememberLabel}>
                    <input type="checkbox" style={styles.checkbox} />
                    Remember me
                  </label>
                  <a href="#" style={styles.forgotLink}>Forgot Password?</a>
                </div>
              )}

              <button 
                type="submit" 
                style={{
                  ...styles.submitButton,
                  ...(loading ? styles.submitButtonLoading : {})
                }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span style={styles.loadingSpinner}>⏳</span>
                    {isLogin ? 'SIGNING IN...' : 'REGISTERING...'}
                  </>
                ) : (
                  isLogin ? 'SIGN IN' : 'REGISTER'
                )}
              </button>

              <div style={styles.divider}>
                <span>Or connect with</span>
              </div>

              <div style={styles.socialButtons}>
                <button type="button" style={styles.socialButton}>
                  <span style={styles.googleIcon}>G</span>
                </button>
                <button type="button" style={styles.socialButton}>
                  <span style={styles.appleIcon}>🍎</span>
                </button>
                <button type="button" style={styles.socialButton}>
                  <span style={styles.facebookIcon}>f</span>
                </button>
              </div>

              <div style={styles.switchForm}>
                {isLogin ? (
                  <span>
                    Don't have an account? 
                    <button 
                      type="button" 
                      style={styles.switchButton}
                      onClick={() => setIsLogin(false)}
                    >
                      Sign up
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account? 
                    <button 
                      type="button" 
                      style={styles.switchButton}
                      onClick={() => setIsLogin(true)}
                    >
                      Sign in
                    </button>
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

// Styles aynı kalacak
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
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
  },
  logo: {
    height: '60px',
    width: 'auto',
  },
  logoFallback: {
    display: 'none',
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#dc2626',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  navLink: {
    textDecoration: 'none',
    color: '#64748b',
    fontSize: '14px',
    fontWeight: '500',
  },
  navButton: {
    background: 'none',
    border: 'none',
    color: '#1f2937',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: '8px 16px',
    borderRadius: '6px',
    transition: 'all 0.2s',
  },
  activeNavButton: {
    backgroundColor: '#f3f4f6',
  },
  registerButton: {
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  activeRegisterButton: {
    backgroundColor: '#b91c1c',
  },

  // Main Content
  main: {
    display: 'flex',
    minHeight: 'calc(100vh - 72px)',
  },

  // Sol Kısım
  leftSection: {
    flex: 1,
    background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    padding: '100px 60px 60px 60px',
    overflow: 'hidden',
  },
  welcomeContent: {
    maxWidth: '450px',
    zIndex: 2,
    position: 'relative',
    marginBottom: '40px',
  },
  welcomeTitle: {
    fontSize: '42px',
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: '16px',
    lineHeight: '1.1',
  },
  welcomeSubtitle: {
    fontSize: '16px',
    color: '#6b7280',
    marginBottom: '32px',
    lineHeight: '1.6',
  },
  featuresList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '32px',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    opacity: 0,
    animation: 'slideInLeft 0.6s ease-out forwards',
  },
  featureIcon: {
    fontSize: '20px',
  },
  featureText: {
    fontSize: '15px',
    color: '#374151',
    fontWeight: '500',
  },
  exploreButton: {
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '16px 32px',
    borderRadius: '25px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
    alignSelf: 'flex-start',
    marginTop: '20px',
  },
  illustrationArea: {
    position: 'absolute',
    right: '60px',
    bottom: '80px',
    zIndex: 1,
  },
  illustration: {
    width: '320px',
    height: 'auto',
  },
  illustrationFallback: {
    display: 'none',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    padding: '40px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '20px',
    backdropFilter: 'blur(10px)',
  },
  illustrationEmoji: {
    fontSize: '64px',
  },
  illustrationText: {
    fontSize: '16px',
    color: '#dc2626',
    fontWeight: '600',
  },
  backgroundBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(circle at 70% 30%, rgba(220, 38, 38, 0.1) 0%, transparent 50%)',
    pointerEvents: 'none',
  },

  // Sağ Kısım
  rightSection: {
    flex: 1,
    backgroundColor: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px',
  },
  formContainer: {
    width: '100%',
    maxWidth: '450px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  inputRow: {
    display: 'flex',
    gap: '16px',
  },
  halfInputGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    padding: '18px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '16px',
    transition: 'border-color 0.2s',
    backgroundColor: '#f9fafb',
  },
  inputError: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
  },
  halfInput: {
    flex: 1,
  },
  errorText: {
    color: '#dc2626',
    fontSize: '12px',
    marginTop: '4px',
    fontWeight: '500',
  },
  rememberSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rememberLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#6b7280',
  },
  checkbox: {
    width: '16px',
    height: '16px',
  },
  forgotLink: {
    fontSize: '14px',
    color: '#dc2626',
    textDecoration: 'none',
  },
  submitButton: {
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '18px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '10px',
  },
  submitButtonLoading: {
    backgroundColor: '#9ca3af',
    cursor: 'not-allowed',
  },
  loadingSpinner: {
    fontSize: '14px',
    animation: 'spin 1s linear infinite',
  },
  divider: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '14px',
    position: 'relative',
    margin: '30px 0',
  },
  socialButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
  },
  socialButton: {
    width: '52px',
    height: '52px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    backgroundColor: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    transition: 'all 0.2s',
  },
  googleIcon: {
    color: '#ea4335',
    fontWeight: 'bold',
  },
  appleIcon: {
    fontSize: '24px',
  },
  facebookIcon: {
    color: '#1877f2',
    fontWeight: 'bold',
  },
  switchForm: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#6b7280',
    marginTop: '20px',
  },
  switchButton: {
    background: 'none',
    border: 'none',
    color: '#dc2626',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: '4px',
  },
};

// CSS animasyonları ve hover efektleri
const styleElement = document.createElement("style");
styleElement.textContent = `
  input:focus {
    outline: none !important;
    border-color: #dc2626 !important;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1) !important;
  }
  
  select:focus {
    outline: none !important;
    border-color: #dc2626 !important;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1) !important;
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-1px) !important;
  }
  
  .submitButton:hover:not(:disabled) {
    background-color: #b91c1c !important;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes slideInLeft {
    0% {
      opacity: 0;
      transform: translateX(-20px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  /* Feature items staggered animation */
  .featureItem:nth-child(1) { animation-delay: 0.1s; }
  .featureItem:nth-child(2) { animation-delay: 0.2s; }
  .featureItem:nth-child(3) { animation-delay: 0.3s; }
  .featureItem:nth-child(4) { animation-delay: 0.4s; }
  .featureItem:nth-child(5) { animation-delay: 0.5s; }
  .featureItem:nth-child(6) { animation-delay: 0.6s; }
  
  .socialButton:hover {
    border-color: #dc2626 !important;
    transform: translateY(-2px) !important;
  }
  
  .exploreButton:hover {
    background-color: #b91c1c !important;
    box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4) !important;
  }
  
  /* Mobile Responsive */
  @media (max-width: 768px) {
    .main {
      flex-direction: column !important;
    }
    .leftSection {
      padding: 40px 20px !important;
      min-height: 300px !important;
    }
    .welcomeTitle {
      font-size: 36px !important;
    }
    .rightSection {
      padding: 20px !important;
    }
    .nav {
      gap: 12px !important;
    }
  }
`;

if (!document.head.querySelector('[data-welcome-register-styles]')) {
  styleElement.setAttribute('data-welcome-register-styles', 'true');
  document.head.appendChild(styleElement);
}

export default Welcome;