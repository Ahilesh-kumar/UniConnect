import React from 'react';
import './AnimatedBackground.css';

const AnimatedBackground = () => {
    return (
        <div className="animated-background">
            {/* Gradient Mesh */}
            <div className="gradient-mesh"></div>

            {/* Floating Orbs */}
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>
            <div className="orb orb-4"></div>

            {/* Aurora Effect */}
            <div className="aurora"></div>

            {/* Grid Pattern */}
            <div className="grid-pattern"></div>

            {/* Particles */}
            <div className="particles">
                {[...Array(15)].map((_, i) => (
                    <div key={i} className="particle"></div>
                ))}
            </div>

            {/* Shooting Stars */}
            <div className="shooting-stars">
                <div className="shooting-star"></div>
                <div className="shooting-star"></div>
                <div className="shooting-star"></div>
            </div>

            {/* Glowing Lines */}
            <div className="glow-lines">
                <div className="glow-line"></div>
                <div className="glow-line"></div>
                <div className="glow-line"></div>
            </div>
        </div>
    );
};

export default AnimatedBackground;
