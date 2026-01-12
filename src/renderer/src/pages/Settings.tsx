import React, { useState, useEffect } from 'react';
import { useTheme, ACCENT_COLORS, DARK_COLORS } from '../context/ThemeContext';
import { useWorld } from '../context/WorldContext';
import { useSystem } from '../context/SystemContext';
import { useModal } from '../context/ModalContext';
import { Palette, Box, Save, RotateCcw, CheckCircle, Upload, Image as ImageIcon, Pipette, Type } from 'lucide-react';

export default function Settings() {
  const { theme, availableThemes, updateColor, resetTheme, setThemeMode, setBgMode } = useTheme();
  const { currentWorld, updateWorld } = useWorld();
  const { isAutosaveEnabled, toggleAutosave } = useSystem();
  const { showConfirm, showAlert } = useModal();

  const [activeTab, setActiveTab] = useState<'appearance' | 'world' | 'editor'>('appearance');

  // Evren ayarları state'i
  const [worldConfig, setWorldConfig] = useState({
    magicTerm: 'Büyü', 
    techTerm: 'Teknoloji', 
    currencyName: 'Altın',
    isMagicEnabled: true
  });

  useEffect(() => {
    if (currentWorld?.config) {
      setWorldConfig(prev => ({ ...prev, ...currentWorld.config }));
    }
  }, [currentWorld]);

  // --- HANDLERS ---

  // 1. TEMA DEĞİŞİMİ (DÜZELTİLDİ: Manuel Renkleri Sıfırla)
  const handleThemeChange = (themeId: string) => {
    // A) Context'i güncelle (Anlık görünüm)
    setThemeMode(themeId); 

    // B) Veritabanını güncelle
    if (currentWorld) {
      updateWorld(currentWorld.id, { 
        themeId,
        themeConfig: {
            ...currentWorld.themeConfig,
            // KRİTİK NOKTA: Hazır tema seçilince manuel renkleri SİLİYORUZ.
            // Böylece App.tsx eski renkleri tekrar yüklemiyor.
            colors: {} 
        }
      }); 
    }
  };

  // 2. Arkaplan Modu Değişimi
  const handleBgModeChange = (bgMode: string) => {
    setBgMode(bgMode as any);
    if (currentWorld) {
      updateWorld(currentWorld.id, { bgMode });
    }
  };

  // 3. Manuel Renk Değişimi
  const handleColorChange = (key: string, value: string) => {
    updateColor(key, value); // Anlık değiştir

    if (currentWorld) {
        const currentThemeConfig = currentWorld.themeConfig || {};
        const currentColors = currentThemeConfig.colors || {};
        
        updateWorld(currentWorld.id, {
            themeConfig: {
                ...currentThemeConfig,
                colors: {
                    ...currentColors,
                    [key]: value // Sadece değişen rengi kaydet/güncelle
                }
            }
        });
    }
  };

  // 4. Varsayılanlara Dön
  const handleResetTheme = () => {
      resetTheme();
      if(currentWorld) {
          updateWorld(currentWorld.id, {
              themeId: 'dark', // Varsayılan tema ID'si
              themeConfig: { colors: {} } // Renkleri temizle
          });
      }
  };

  const handleSaveWorldConfig = () => {
    if (currentWorld) {
      showConfirm(
        'Ayarları Kaydet', 
        `"${currentWorld.name}" evreninin kurallarını güncellemek üzeresin. Onaylıyor musun?`,
        () => {
          updateWorld(currentWorld.id, { config: worldConfig });
          showAlert('Başarılı', 'Evren ayarları başarıyla güncellendi.', 'success');
        }
      );
    }
  };

  return (
    <div style={{ 
      padding: '20px', 
      color: theme.colors.text, 
      maxWidth: '900px', 
      margin: '0 auto', 
      paddingBottom: '100px',
      position: 'relative',
      zIndex: 10
    }}>
      
      <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '30px', borderBottom: `1px solid ${theme.colors.border}`, paddingBottom:'15px' }}>
        Ayarlar
      </h1>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
        <TabButton active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} icon={<Palette size={18} />} label="Görünüm" theme={theme} />
        <TabButton active={activeTab === 'world'} onClick={() => setActiveTab('world')} icon={<Box size={18} />} label="Evren Kuralları" theme={theme} />
        <TabButton active={activeTab === 'editor'} onClick={() => setActiveTab('editor')} icon={<Type size={18} />} label="Editör Ayarları" theme={theme} />
      </div>

      {/* --- GÖRÜNÜM --- */}
      {activeTab === 'appearance' && currentWorld && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          
          <div style={{padding: '12px', background: theme.colors.card, borderRadius: '8px', border: `1px solid ${theme.colors.border}`, fontSize: '13px', opacity: 0.9, display:'flex', alignItems:'center', gap:'10px'}}>
             <div style={{width:'8px', height:'8px', borderRadius:'50%', background: theme.colors.accent}} />
             <span>Bu ayarlar <strong>{currentWorld.name}</strong> evreni için kaydedilir.</span>
          </div>

          <Section title="Hazır Temalar" theme={theme}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '15px' }}>
              {availableThemes.map(t => (
                 <ThemeCard 
                    key={t.id} name={t.name} themeData={t} 
                    onClick={() => handleThemeChange(t.id)} 
                    active={theme.id === t.id} currentTheme={theme} 
                 />
              ))}
            </div>
          </Section>

          <Section title="Uygulama Atmosferi" theme={theme}>
            <div style={{display:'flex', gap:'10px', flexWrap:'wrap'}}>
                <BgModeBtn label="🖼️ Blurlu Resim" active={currentWorld.bgMode === 'image'} onClick={() => handleBgModeChange('image')} theme={theme} />
                <BgModeBtn label="⬛ Düz Renk" active={currentWorld.bgMode === 'solid'} onClick={() => handleBgModeChange('solid')} theme={theme} />
                <BgModeBtn label="🍂 Sonbahar" active={currentWorld.bgMode === 'leaves'} onClick={() => handleBgModeChange('leaves')} theme={theme} />
                <BgModeBtn label="✨ Yıldızlar" active={currentWorld.bgMode === 'stars'} onClick={() => handleBgModeChange('stars')} theme={theme} />
                <BgModeBtn label="❄️ Kar Yağışı" active={currentWorld.bgMode === 'snow'} onClick={() => handleBgModeChange('snow')} theme={theme} />
                <BgModeBtn label="💡 Ateş Böceği" active={currentWorld.bgMode === 'fireflies'} onClick={() => handleBgModeChange('fireflies')} theme={theme} />
                <BgModeBtn label="🌧️ Matrix" active={currentWorld.bgMode === 'rain'} onClick={() => handleBgModeChange('rain')} theme={theme} />
            </div>
          </Section>

          <Section title="Renk Paletini Özelleştir (Manuel)" theme={theme}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
              <PaletteSelector label="Vurgu Rengi" colorKey="accent" theme={theme} updateColor={handleColorChange} colors={ACCENT_COLORS} />
              <PaletteSelector label="Yazı Rengi" colorKey="text" theme={theme} updateColor={handleColorChange} colors={ACCENT_COLORS} />
              <PaletteSelector label="Arkaplan Rengi" colorKey="background" theme={theme} updateColor={handleColorChange} colors={DARK_COLORS} />
              <PaletteSelector label="Kart Rengi" colorKey="card" theme={theme} updateColor={handleColorChange} colors={DARK_COLORS} />
            </div>
            
            <button onClick={handleResetTheme} style={{ marginTop: '30px', display: 'flex', alignItems: 'center', gap: '10px', background: theme.colors.card, border: `1px solid ${theme.colors.border}`, color: theme.colors.text, padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' }}>
              <RotateCcw size={16} /> Varsayılanlara Dön
            </button>
          </Section>
        </div>
      )}

      {/* --- EVREN AYARLARI --- */}
      {activeTab === 'world' && currentWorld && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <Section title="Evren Görünümü" theme={theme}>
            <div style={{display:'flex', gap:'20px', alignItems:'flex-start'}}>
                <div style={{width:'140px', height:'90px', borderRadius:'8px', background: currentWorld.image ? `url(${currentWorld.image}) center/cover` : theme.colors.card, border: `1px solid ${theme.colors.border}`, position:'relative', overflow:'hidden', flexShrink:0}}>
                    {!currentWorld.image && <div style={{width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}><ImageIcon color={theme.colors.subText}/></div>}
                    <label style={{position:'absolute', bottom:0, left:0, width:'100%', padding:'6px', background:'rgba(0,0,0,0.7)', color:'white', fontSize:'11px', fontWeight:'600', textAlign:'center', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px'}}>
                        <Upload size={10}/> Değiştir
                        <input type="file" hidden accept="image/*" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if(file) { const reader = new FileReader(); reader.onloadend = () => updateWorld(currentWorld.id, { image: reader.result as string }); reader.readAsDataURL(file); }
                        }} />
                    </label>
                </div>
                <div style={{flex:1}}>
                    <TextInput label="Evren Adı" desc="Bu evrenin listelerde görünen adı." value={currentWorld.name} onChange={(val) => updateWorld(currentWorld.id, { name: val })} theme={theme} />
                </div>
            </div>
          </Section>

          <Section title="Terminoloji & Kurallar" theme={theme}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding:'10px', border:`1px solid ${theme.colors.border}`, borderRadius:'8px', background: theme.colors.card }}>
                 <div style={{display:'flex', flexDirection:'column'}}><span style={{fontWeight:'600', fontSize:'14px'}}>Büyü Sistemi</span><span style={{fontSize:'12px', opacity:0.7}}>Bu evrende doğaüstü güçler veya büyü var mı?</span></div>
                 <ToggleSwitch checked={worldConfig.isMagicEnabled} onChange={() => setWorldConfig({...worldConfig, isMagicEnabled: !worldConfig.isMagicEnabled})} theme={theme} />
              </div>
              {worldConfig.isMagicEnabled && ( <div style={{animation:'fadeIn 0.3s'}}><TextInput label='Büyü Sisteminin Adı' desc='Örn: Büyü, Psi, Ether, Güç' value={worldConfig.magicTerm} onChange={(v) => setWorldConfig({...worldConfig, magicTerm: v})} theme={theme} /></div> )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <TextInput label='Teknoloji Sisteminin Adı' desc='Örn: Teknoloji, Artifakt' value={worldConfig.techTerm} onChange={(v) => setWorldConfig({...worldConfig, techTerm: v})} theme={theme} />
                <TextInput label='Para Birimi' desc='Örn: Altın, Kredi' value={worldConfig.currencyName} onChange={(v) => setWorldConfig({...worldConfig, currencyName: v})} theme={theme} />
              </div>
            </div>
          </Section>
          <button onClick={handleSaveWorldConfig} style={{ background: theme.colors.accent, color: theme.colors.accentText, border: 'none', padding: '12px 30px', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', width: 'fit-content', boxShadow: `0 4px 15px ${theme.colors.accent}40` }}><Save size={18} /> Ayarları Kaydet</button>
        </div>
      )}

      {/* --- EDİTÖR AYARLARI --- */}
      {activeTab === 'editor' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
           <Section title="Yazım ve Kayıt" theme={theme}>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'15px', background: theme.colors.card, borderRadius:'8px', border:`1px solid ${theme.colors.border}`}}>
                  <div><div style={{fontWeight:'600', fontSize:'14px'}}>Otomatik Kaydetme</div><div style={{fontSize:'12px', opacity:0.7}}>Değişiklikleri yazarken otomatik olarak kaydet (2 saniye gecikmeli).</div></div>
                  <ToggleSwitch checked={isAutosaveEnabled} onChange={toggleAutosave} theme={theme} />
              </div>
           </Section>
        </div>
      )}
    </div>
  );
}

// --- YARDIMCI BİLEŞENLER (Değişiklik Yok) ---
const PaletteSelector = ({ label, colorKey, theme, updateColor, colors }: any) => {
  const currentColor = theme.colors[colorKey];
  return (
    <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
       <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <span style={{ fontSize: '14px', fontWeight:'600', opacity: 0.9 }}>{label}</span>
          <span style={{ fontSize: '11px', opacity: 0.5, fontFamily:'monospace' }}>{currentColor}</span>
       </div>
       <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
         <label style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'conic-gradient(from 180deg at 50% 50%, #FF0000 0deg, #00FF00 120deg, #0000FF 240deg, #FF0000 360deg)', border: `1px solid ${theme.colors.border}`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', flexShrink: 0 }} title="Özel Renk (RGB)">
            <input type="color" value={currentColor} onChange={(e) => updateColor(colorKey, e.target.value)} style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', cursor: 'pointer', opacity: 0 }} />
            <Pipette size={14} color="white" style={{filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))', pointerEvents:'none'}} />
         </label>
         <div style={{width:'1px', height:'32px', background: theme.colors.border, margin:'0 4px'}} />
         {colors && colors.map((color: string) => (
            <button key={color} onClick={() => updateColor(colorKey, color)} title={color} style={{ width: '32px', height: '32px', borderRadius: '6px', background: color, border: currentColor === color ? `2px solid ${theme.colors.text}` : `1px solid ${theme.colors.border}`, cursor: 'pointer', transform: currentColor === color ? 'scale(1.1)' : 'scale(1)', boxShadow: currentColor === color ? '0 0 10px rgba(0,0,0,0.3)' : 'none', borderRadius: currentColor === color ? '50%' : '6px' }}/>
         ))}
       </div>
    </div>
  );
};

const ToggleSwitch = ({ checked, onChange, theme }: any) => ( <button onClick={onChange} style={{ width:'44px', height:'24px', borderRadius:'12px', background: checked ? theme.colors.accent : theme.colors.border, position:'relative', cursor:'pointer', border:'none', transition:'background 0.2s' }}> <div style={{ width:'18px', height:'18px', borderRadius:'50%', background:'white', position:'absolute', top:'3px', left: checked ? '23px' : '3px', transition:'left 0.2s', boxShadow:'0 2px 4px rgba(0,0,0,0.2)' }}/> </button> );
const BgModeBtn = ({ label, active, onClick, theme }: any) => ( <button onClick={onClick} style={{ padding: '10px 15px', borderRadius:'8px', cursor:'pointer', background: active ? theme.colors.accent : theme.colors.card, color: active ? theme.colors.accentText : theme.colors.text, border: `1px solid ${active ? theme.colors.accent : theme.colors.border}`, fontWeight: '600', fontSize:'13px', transition: 'all 0.2s', boxShadow: active ? `0 4px 12px ${theme.colors.accent}40` : 'none' }}>{label}</button> );
const TabButton = ({ active, onClick, icon, label, theme }: any) => ( <button onClick={onClick} style={{ background: active ? theme.colors.card : 'transparent', border: `1px solid ${active ? theme.colors.accent : 'transparent'}`, padding: '10px 20px', borderRadius:'8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', color: active ? theme.colors.accent : theme.colors.text, opacity: active ? 1 : 0.6, transition: 'all 0.2s', fontSize: '14px', fontWeight: '600' }}>{icon} {label}</button> );
const Section = ({ title, children, theme }: any) => ( <div style={{paddingBottom: '20px', borderBottom: `1px solid ${theme.colors.border}40`}}> <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', opacity: 0.9, display:'flex', alignItems:'center', gap:'10px' }}> <span style={{width:'4px', height:'18px', background: theme.colors.accent, borderRadius:'2px'}}/>{title} </h3> {children} </div> );
const ThemeCard = ({ name, themeData, onClick, active, currentTheme }: any) => ( <div onClick={onClick} style={{ height: '100px', background: themeData.colors.background, borderRadius: '12px', border: active ? `2px solid ${currentTheme.colors.accent}` : `1px solid ${currentTheme.colors.border}`, cursor: 'pointer', display: 'flex', flexDirection:'column', overflow:'hidden', position:'relative', transition:'transform 0.2s', transform: active ? 'translateY(-2px)' : 'none' }}> <div style={{flex:1, background: themeData.colors.card, display:'flex', alignItems:'center', justifyContent:'center'}}> <div style={{width:'20px', height:'20px', borderRadius:'50%', background: themeData.colors.accent}}/> </div> <div style={{ padding:'8px', background: themeData.colors.background, color: themeData.colors.text, fontWeight: '600', fontSize: '12px', textAlign:'center', borderTop: `1px solid ${themeData.colors.border}` }}>{name}</div> {active && <div style={{position:'absolute', top:'5px', right:'5px', background: currentTheme.colors.accent, borderRadius:'50%', padding:'2px'}}><CheckCircle size={14} color={currentTheme.colors.accentText}/></div>} </div> );
const TextInput = ({ label, desc, value, onChange, theme }: any) => ( <label style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}> <span style={{ fontSize: '14px', fontWeight: '500' }}>{label}</span> <input type="text" value={value} onChange={(e) => onChange(e.target.value)} style={{ padding: '12px', borderRadius: '8px', border: `1px solid ${theme.colors.border}`, background: theme.colors.card, color: theme.colors.text, outline: 'none', transition: 'border 0.2s' }} onFocus={(e) => e.target.style.borderColor = theme.colors.accent} onBlur={(e) => e.target.style.borderColor = theme.colors.border} /> <span style={{ fontSize: '11px', opacity: 0.6 }}>{desc}</span> </label> );