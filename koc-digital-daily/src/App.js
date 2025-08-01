import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Welcome from './components/Welcome';
import Login from './components/Login';
import ManagerDashboard from './components/main';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/employee" element={<Login></Login>}></Route>
        <Route path="/leader" element={<ManagerDashboard></ManagerDashboard>}></Route>
      </Routes>
    </Router>
  );
}

export default App;