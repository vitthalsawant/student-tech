import { useEffect, useRef } from 'react';

export default function MouseFollowAnimation() {
  const canvasRef = useRef(null);
  const squaresRef = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create squares
    const createSquares = () => {
      const squares = [];
      const numSquares = 15;
      
      for (let i = 0; i < numSquares; i++) {
        squares.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 40 + 20,
          speedX: 0,
          speedY: 0,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.02,
          opacity: Math.random() * 0.3 + 0.1,
          color: i % 2 === 0 ? 'rgba(59, 130, 246, ' : 'rgba(139, 92, 246, '
        });
      }
      squaresRef.current = squares;
    };
    createSquares();

    // Mouse move handler
    const handleMouseMove = (e) => {
      mouseRef.current = {
        x: e.clientX,
        y: e.clientY
      };
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      squaresRef.current.forEach((square) => {
        // Calculate distance to mouse
        const dx = mouseRef.current.x - square.x;
        const dy = mouseRef.current.y - square.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Move towards mouse if within range
        if (distance < 300) {
          const force = (300 - distance) / 300;
          square.speedX += (dx / distance) * force * 0.5;
          square.speedY += (dy / distance) * force * 0.5;
        }

        // Apply friction
        square.speedX *= 0.95;
        square.speedY *= 0.95;

        // Update position
        square.x += square.speedX;
        square.y += square.speedY;

        // Bounce off edges
        if (square.x < 0 || square.x > canvas.width) {
          square.speedX *= -0.5;
          square.x = Math.max(0, Math.min(canvas.width, square.x));
        }
        if (square.y < 0 || square.y > canvas.height) {
          square.speedY *= -0.5;
          square.y = Math.max(0, Math.min(canvas.height, square.y));
        }

        // Update rotation
        square.rotation += square.rotationSpeed;

        // Draw square
        ctx.save();
        ctx.translate(square.x, square.y);
        ctx.rotate(square.rotation);
        ctx.fillStyle = square.color + square.opacity + ')';
        ctx.fillRect(-square.size / 2, -square.size / 2, square.size, square.size);
        
        // Draw border
        ctx.strokeStyle = square.color + (square.opacity + 0.2) + ')';
        ctx.lineWidth = 2;
        ctx.strokeRect(-square.size / 2, -square.size / 2, square.size, square.size);
        
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}