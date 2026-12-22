import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedin, 
  FaYoutube,
  FaPinterest
} from 'react-icons/fa';
import './ConnectModal.css';

const ConnectModal = ({ onClose }) => {
  const navigate = useNavigate();

  const socialMedia = [
    { name: 'Facebook', icon: <FaFacebook size={40} />, color: '#1877F2' },
    { name: 'Twitter', icon: <FaTwitter size={40} />, color: '#1DA1F2' },
    { name: 'Instagram', icon: <FaInstagram size={40} />, color: '#E4405F' },
    { name: 'LinkedIn', icon: <FaLinkedin size={40} />, color: '#0A66C2' },
    { name: 'YouTube', icon: <FaYoutube size={40} />, color: '#FF0000' },
    { name: 'Pinterest', icon: <FaPinterest size={40} />, color: '#BD081C' }
  ];

  const handleSocialMediaClick = (platform) => {
    navigate(`/connect/${platform.toLowerCase()}`);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Connect Your Social Media</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <div className="social-media-grid">
          {socialMedia.map((platform) => (
            <div
              key={platform.name}
              className="social-media-item"
              onClick={() => handleSocialMediaClick(platform.name)}
              style={{ '--hover-color': platform.color }}
            >
              <div className="icon-wrapper" style={{ color: platform.color }}>
                {platform.icon}
              </div>
              <span className="platform-name">{platform.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConnectModal;