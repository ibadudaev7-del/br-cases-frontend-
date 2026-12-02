const { useState, useEffect } = React;

function App() {
    const [user, setUser] = useState(null);
    const [balance, setBalance] = useState(0);
    const [cases, setCases] = useState({});
    const [selectedCase, setSelectedCase] = useState(null);
    const [isSpinning, setIsSpinning] = useState(false);

    useEffect(() => {
        const tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();
        
        // Авторизация
        fetch('https://br-cases-db.onrender.com/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ initData: tg.initData })
        }).then(res => res.json()).then(data => {
            if (data.success) { setUser(data.user); setBalance(data.user.balance); }
        });

        // Загрузка кейсов
        fetch('https://br-cases-db.onrender.com/api/cases')
            .then(res => res.json())
            .then(data => setCases(data));
    }, []);

    const openCase = async (caseId) => {
        if (isSpinning) return;
        setIsSpinning(true);
        const tg = window.Telegram.WebApp;

        try {
            const res = await fetch('https://br-cases-db.onrender.com/api/open', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ caseId, initData: tg.initData })
            });
            const data = await res.json();
            
            if (data.error) {
                tg.showAlert(data.error);
            } else {
                setTimeout(() => {
                    setBalance(data.newBalance);
                    tg.showPopup({
                        title: 'Вы выиграли!',
                        message: data.item.name,
                        buttons: [{type: 'ok'}]
                    });
                    setSelectedCase(null);
                }, 2000); // Имитация анимации 2 сек
            }
        } catch (e) {
            tg.showAlert("Ошибка сети");
        } finally {
            setTimeout(() => setIsSpinning(false), 2000);
        }
    };

    return (
        <div style={{ padding: '15px', paddingBottom: '80px', background: '#0a0a0f', minHeight: '100vh', color: 'white', fontFamily: 'Montserrat, sans-serif' }}>
            
            {/* Хедер */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: '#1c1c24', padding: '15px', borderRadius: '15px' }}>
                <div style={{ fontWeight: 'bold', fontSize: '18px', color: '#4ade80' }}>BR CASES</div>
                <div style={{ background: '#2a2a35', padding: '8px 15px', borderRadius: '20px', border: '1px solid #4ade80', color: '#4ade80', fontWeight: 'bold' }}>
                    {balance} ₽
                </div>
            </div>

            {/* Сетка кейсов */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {Object.keys(cases).map(key => (
                    <div 
                        key={key} 
                        onClick={() => setSelectedCase(key)}
                        style={{ 
                            background: 'linear-gradient(180deg, #1c1c24 0%, #121217 100%)', 
                            borderRadius: '15px', padding: '15px', cursor: 'pointer',
                            border: selectedCase === key ? '2px solid #8a2be2' : '2px solid transparent',
                            display: 'flex', flexDirection: 'column', alignItems: 'center'
                        }}
                    >
                        <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '15px', textAlign: 'center' }}>
                            {cases[key].name}
                        </div>
                        {/* Заглушка вместо картинки кейса */}
                        <div style={{ 
                            width: '100px', height: '100px', 
                            background: 'radial-gradient(circle, #8a2be2 0%, transparent 70%)',
                            borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '40px', marginBottom: '15px'
                        }}>
                            🎁
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: 'auto', fontSize: '14px', color: '#888' }}>
                            <span>{cases[key].items.length} предм.</span>
                            <span style={{ color: '#fbbf24', fontWeight: 'bold' }}>{cases[key].price} ₽</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Модальное окно кейса */}
            {selectedCase && cases[selectedCase] && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 100, padding: '20px' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>{cases[selectedCase].name}</div>
                    
                    <div style={{ 
                        width: '250px', height: '250px', background: '#1c1c24', borderRadius: '20px', border: '2px solid #8a2be2',
                        display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '80px', marginBottom: '30px',
                        boxShadow: '0 0 40px rgba(138,43,226,0.4)'
                    }}>
                        🎁
                    </div>

                    <button 
                        onClick={() => openCase(selectedCase)}
                        disabled={isSpinning}
                        style={{ 
                            width: '100%', padding: '18px', background: isSpinning ? '#333' : 'linear-gradient(90deg, #8a2be2, #4b0082)', 
                            color: 'white', border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold', marginBottom: '10px'
                        }}
                    >
                        {isSpinning ? 'Крутим...' : `Открыть за ${cases[selectedCase].price} ₽`}
                    </button>
                    
                    <button 
                        onClick={() => setSelectedCase(null)}
                        style={{ width: '100%', padding: '15px', background: 'transparent', color: '#888', border: '1px solid #333', borderRadius: '15px', fontSize: '16px' }}
                    >
                        Закрыть
                    </button>
                </div>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
