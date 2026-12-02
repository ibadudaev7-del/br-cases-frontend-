const { useState, useEffect } = React;

function App() {
    const [user, setUser] = useState(null);
    const [balance, setBalance] = useState(0.00);
    const [isSpinning, setIsSpinning] = useState(false);

    // Подключаемся к Телеграм
    useEffect(() => {
        const tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();

        // Отправляем данные на наш сервер для проверки и создания юзера
        fetch('https://br-cases-db.onrender.com/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ initData: tg.initData })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                setUser(data.user);
                setBalance(data.user.balance);
            }
        })
        .catch(err => console.error("Ошибка авторизации", err));
    }, []);

    const handleSpin = () => {
        if (isSpinning) return;
        setIsSpinning(true);
        // Имитация крутки (потом заменим на реальный запрос к серверу)
        setTimeout(() => {
            setIsSpinning(false);
            // Просто для теста добавим 10 монет
            setBalance(prev => prev + 10);
        }, 2000);
    };

    return (
        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', boxSizing: 'border-box' }}>
            {/* Шапка */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#333', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        👤
                    </div>
                    <div>
                        <div style={{ fontSize: '14px', color: '#aaa' }}>Привет,</div>
                        <div style={{ fontWeight: 'bold' }}>{user ? user.username || 'Игрок' : 'Загрузка...'}</div>
                    </div>
                </div>
                <div style={{ background: '#1c1c24', padding: '10px 15px', borderRadius: '20px', border: '1px solid #8a2be2' }}>
                    <span style={{ color: '#8a2be2', fontWeight: 'bold' }}>₽ {balance}</span>
                </div>
            </div>

            {/* Кейс */}
            <div style={{ 
                width: '280px', height: '350px', 
                background: 'linear-gradient(145deg, #1c1c24, #0a0a0f)', 
                borderRadius: '20px', border: '2px solid #8a2be2',
                boxShadow: '0 0 30px rgba(138,43,226,0.3)',
                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                position: 'relative', overflow: 'hidden'
            }}>
                <div style={{ fontSize: '80px', marginBottom: '20px', animation: isSpinning ? 'spin 1s linear infinite' : 'none' }}>
                    🎁
                </div>
                <h2 style={{ margin: 0, fontSize: '24px' }}>BR Кейс</h2>
                <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Стоимость: 100 ₽</p>
            </div>

            {/* Кнопка */}
            <button 
                onClick={handleSpin}
                disabled={isSpinning}
                style={{
                    marginTop: 'auto', marginBottom: '20px', width: '100%', padding: '18px',
                    background: isSpinning ? '#333' : 'linear-gradient(90deg, #8a2be2, #4b0082)',
                    color: 'white', border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold',
                    boxShadow: '0 4px 15px rgba(138,43,226,0.4)', transition: '0.3s'
                }}
            >
                {isSpinning ? 'Крутим...' : 'Крутить за 100 ₽'}
            </button>
            
            <style>{`
                @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
