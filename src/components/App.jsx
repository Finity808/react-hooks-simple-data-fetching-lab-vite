import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [dogImage, setDogImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paws, setPaws] = useState([]);
  const lastPos = useRef({ x: null, y: null });
  const stepCount = useRef(0);

  const fetchDog = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://dog.ceo/api/breeds/image/random');
      const data = await response.json();
      setDogImage(data.message);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDog();
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { x: lastX, y: lastY } = lastPos.current;

      if (lastX === null || Math.hypot(e.clientX - lastX, e.clientY - lastY) > 30) {
        let angle = 0;
        if (lastX !== null && lastY !== null) {
          angle =
            (Math.atan2(e.clientY - lastY, e.clientX - lastX) * 180) / Math.PI;
        }

        const offset = 12;
        const perpendicularAngle = angle + 90 * (stepCount.current % 2 === 0 ? 1 : -1);
        const rad = (perpendicularAngle * Math.PI) / 180;
        const x = e.clientX + offset * Math.cos(rad);
        const y = e.clientY + offset * Math.sin(rad);

        setPaws((prev) => [
          ...prev,
          { x, y, angle, id: Date.now() + Math.random() },
        ]);

        stepCount.current += 1;
        if (paws.length > 50) setPaws((prev) => prev.slice(prev.length - 50));

        lastPos.current = { x: e.clientX, y: e.clientY };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [paws]);

  return (
    <div className="app-container">
      <h1 className="title">🐾 Regal Dog Gallery 🐾</h1>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <div className="image-wrapper">
          <img src={dogImage} alt="A Random Dog" className="dog-image" />
          <div className="glare"></div>
        </div>
      )}

      <button onClick={fetchDog} className="glossy-button">
        Fetch New Royal Pup
      </button>

      {paws.map((paw) => (
        <span
          key={paw.id}
          className="paw-wrapper"
          style={{
            left: paw.x,
            top: paw.y,
            transform: `translate(-50%, -50%) rotate(${paw.angle}deg)`,
          }}
        >
          <span className="paw-emoji">🐾</span>
        </span>
      ))}
    </div>
  );
}

export default App;
