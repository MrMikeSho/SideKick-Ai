import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ScrollToTop from '@/components/ScrollToTop';
import Home from '@/pages/Home';
import Practice from '@/pages/Practice';
import Live from '@/pages/Live';
import MicTest from '@/pages/MicTest';
import PageNotFound from '@/lib/PageNotFound';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/live" element={<Live />} />
        <Route path="/mictest" element={<MicTest />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Router>
  )
}

export default App
