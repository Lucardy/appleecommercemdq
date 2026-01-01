import React, { useState, useRef, useEffect } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import './WhatsAppButton.css';

const WhatsAppButton = () => {
    const [isHovered, setIsHovered] = useState(false);
    const [isChatVisible, setIsChatVisible] = useState(false);
    const chatRef = useRef(null);
    const buttonRef = useRef(null);
    const containerRef = useRef(null);
    const phoneNumber = '5491124685515';
    
    const handleClick = () => {
        const url = `https://api.whatsapp.com/send/?phone=${phoneNumber}`;
        window.open(url, '_blank');
    };

    useEffect(() => {
        const handleMouseEnter = () => {
            setIsHovered(true);
            setIsChatVisible(true);
        };

        const handleMouseLeave = (e) => {
            if (buttonRef.current && chatRef.current) {
                const buttonRect = buttonRef.current.getBoundingClientRect();
                const chatRect = chatRef.current.getBoundingClientRect();
                
                const combinedArea = {
                    top: Math.min(buttonRect.top, chatRect.top) - 10,
                    right: Math.max(buttonRect.right, chatRect.right) + 10,
                    bottom: Math.max(buttonRect.bottom, chatRect.bottom) + 10,
                    left: Math.min(buttonRect.left, chatRect.left) - 10
                };
                
                if (
                    e.clientX >= combinedArea.left &&
                    e.clientX <= combinedArea.right &&
                    e.clientY >= combinedArea.top &&
                    e.clientY <= combinedArea.bottom
                ) {
                    return;
                }
            }
            
            setIsHovered(false);
            setTimeout(() => {
                if (!isHovered) {
                    setIsChatVisible(false);
                }
            }, 300);
        };

        const handleGlobalMouseLeave = () => {
            setIsHovered(false);
            setIsChatVisible(false);
        };

        const button = buttonRef.current;
        if (button) {
            button.addEventListener('mouseenter', handleMouseEnter);
            button.addEventListener('mouseleave', handleMouseLeave);
        }

        document.addEventListener('click', (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsHovered(false);
                setIsChatVisible(false);
            }
        });

        document.addEventListener('mouseleave', handleGlobalMouseLeave);

        return () => {
            if (button) {
                button.removeEventListener('mouseenter', handleMouseEnter);
                button.removeEventListener('mouseleave', handleMouseLeave);
            }
            document.removeEventListener('click', handleGlobalMouseLeave);
            document.removeEventListener('mouseleave', handleGlobalMouseLeave);
        };
    }, [isHovered]);

    return (
        <div className="whatsapp-container" ref={containerRef}>
            {isChatVisible && (
                <div 
                    className="chat-bubble"
                    ref={chatRef}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => {
                        setIsHovered(false);
                        setTimeout(() => {
                            if (!isHovered) {
                                setIsChatVisible(false);
                            }
                        }, 300);
                    }}
                >
                    <div className="chat-header">
                        <div className="chat-avatar">
                            <FaWhatsapp className="icon" />
                        </div>
                        <div className="chat-info">
                            <h4>Apple MDQ</h4>
                            <span className="chat-status">En línea</span>
                        </div>
                    </div>
                    <div className="chat-message">
                        <p>¡Muy buenos días! Somos el equipo de Apple MDQ, ¿cómo podemos ayudarte hoy?</p>
                    </div>
                    <div className="chat-action">
                        <button onClick={handleClick}>
                            <FaWhatsapp className="icon" />
                            <span>Iniciar chat</span>
                        </button>
                    </div>
                </div>
            )}
            <button 
                className="whatsapp-button"
                onClick={handleClick}
                aria-label="Contactar por WhatsApp"
                ref={buttonRef}
            >
                <div className="button-content">
                    <FaWhatsapp className="icon" />
                    <span className="button-text">Chatear</span>
                </div>
            </button>
        </div>
    );
};

export default WhatsAppButton; 