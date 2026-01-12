import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import appLogo from '../assets/logo.png'; // Logonu buraya koyduğundan emin ol

export default function Login() {
  const navigate = useNavigate();

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      // Bu gradient, alttaki eski dalgalı resmi tamamen kapatır
      background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      color: '#e2e8f0', zIndex: 1000, fontFamily: "'Inter', sans-serif"
    }}>
      
      {/* Dekoratif Işık Efekti */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        width: '600px', height: '600px', background: '#3b82f6', opacity: 0.05,
        borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none'
      }} />

      {/* Ana Kart */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.03)', 
        padding: '60px 80px', borderRadius: '32px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        zIndex: 1, animation: 'fadeIn 0.8s ease-out'
      }}>
        
        {/* Logo */}
        <img 
          src={appLogo} 
          alt="Capybara Builder" 
          style={{ width: '120px', height: '120px', objectFit: 'contain', marginBottom: '20px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' }} 
        />

        {/* Başlık */}
        <h1 style={{ 
          fontSize: '32px', fontWeight: '800', marginBottom: '10px', 
          background: 'linear-gradient(to right, #fff, #94a3b8)', 
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' 
        }}>
          Capybara Builder
        </h1>
        
        <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '40px', letterSpacing: '0.5px' }}>
          Evreninizi inşa etmeye başlayın.
        </p>

        {/* Giriş Butonu */}
        <button 
          onClick={() => navigate('/select-world')}
          style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '16px 40px', borderRadius: '16px', border: 'none',
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            color: 'white', fontSize: '16px', fontWeight: '600', cursor: 'pointer',
            transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(59, 130, 246, 0.4)'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.5)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.4)'; }}
        >
          Uygulamayı Başlat <ArrowRight size={20} />
        </button>

      </div>

      <div style={{ position: 'absolute', bottom: '30px', fontSize: '12px', color: '#475569' }}>
        v1.0.0 Alpha
      </div>
    </div>
  );
}